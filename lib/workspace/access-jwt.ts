// Cloudflare Access JWT verification for the staff-only /workspace area.
// Web Crypto only (runs in the Edge middleware runtime); no dependencies.
// Fails closed: any missing config, malformed token or failed check is a denial.

export type AccessJwk = JsonWebKey & { kid?: string };

export type AccessConfig = {
  teamDomain: string; // e.g. "myteam.cloudflareaccess.com"
  aud: string; // Access application AUD tag
};

/** The only host the staff workspace is served on. */
export const WORKSPACE_HOST = "staff.sikatrix.com";

/** Named staff identities allowed into the workspace (defence in depth; Access also enforces this). */
export const WORKSPACE_ALLOWED_EMAILS = ["daniel@sikatrix.com", "bernice@sikatrix.com"] as const;

export type VerifyOptions = {
  config: AccessConfig;
  getKeys: (forceRefresh: boolean) => Promise<AccessJwk[]>;
  now?: number; // seconds since epoch, injectable for tests
  clockSkewSeconds?: number;
};

export type VerifyResult = { ok: true; claims: Record<string, unknown> } | { ok: false; reason: string };

const WORKSPACE_PATH = /^\/(?:api\/)?workspace(?:\/|$)/i;

/** True for /workspace, /api/workspace and anything beneath them (case-insensitive, slash-tolerant). */
export function isWorkspacePath(pathname: string): boolean {
  const p = pathname.replace(/\/{2,}/g, "/");
  return WORKSPACE_PATH.test(p);
}

export function normaliseTeamDomain(raw: string | undefined): string | null {
  if (!raw) return null;
  const host = raw.trim().replace(/^https?:\/\//i, "").replace(/\/+$/, "");
  return /^[a-z0-9.-]+$/i.test(host) && host.includes(".") ? host.toLowerCase() : null;
}

/** Lowercase host without port or trailing dot; null when absent. */
export function normaliseHost(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const host = raw.trim().toLowerCase().replace(/\.$/, "").replace(/:\d+$/, "");
  return host || null;
}

/** True only for the exact staff host on which the workspace is published. */
export function isWorkspaceHost(raw: string | null | undefined): boolean {
  return normaliseHost(raw) === WORKSPACE_HOST;
}

/** True only for the named staff accounts, compared case-insensitively. */
export function isAllowedWorkspaceEmail(email: unknown): boolean {
  return typeof email === "string" && (WORKSPACE_ALLOWED_EMAILS as readonly string[]).includes(email.trim().toLowerCase());
}

export function readAccessConfig(env: Record<string, string | undefined>): AccessConfig | null {
  const teamDomain = normaliseTeamDomain(env.CF_ACCESS_TEAM_DOMAIN);
  const aud = env.CF_ACCESS_AUD?.trim();
  if (!teamDomain || !aud) return null;
  return { teamDomain, aud };
}

function b64urlToBytes(s: string): Uint8Array {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function parseJson(bytes: Uint8Array): Record<string, unknown> | null {
  try {
    const v = JSON.parse(new TextDecoder().decode(bytes));
    return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

async function checkSignature(
  keys: AccessJwk[],
  kid: string | undefined,
  signed: Uint8Array,
  signature: Uint8Array
): Promise<boolean> {
  const candidates = keys.filter((k) => k.kty === "RSA" && (!kid || k.kid === kid));
  for (const jwk of candidates) {
    try {
      const key = await crypto.subtle.importKey(
        "jwk",
        { ...jwk, alg: "RS256", ext: true },
        { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
        false,
        ["verify"]
      );
      if (await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, signature as BufferSource, signed as BufferSource)) {
        return true;
      }
    } catch {
      // try next key
    }
  }
  return false;
}

export async function verifyAccessJwt(token: string | null | undefined, opts: VerifyOptions): Promise<VerifyResult> {
  if (!token) return { ok: false, reason: "missing token" };
  const parts = token.split(".");
  if (parts.length !== 3 || parts.some((p) => !p)) return { ok: false, reason: "malformed token" };

  let header: Record<string, unknown> | null;
  let claims: Record<string, unknown> | null;
  let signature: Uint8Array;
  try {
    header = parseJson(b64urlToBytes(parts[0]));
    claims = parseJson(b64urlToBytes(parts[1]));
    signature = b64urlToBytes(parts[2]);
  } catch {
    return { ok: false, reason: "malformed token" };
  }
  if (!header || !claims) return { ok: false, reason: "malformed token" };
  if (header.alg !== "RS256") return { ok: false, reason: "unsupported alg" };

  const kid = typeof header.kid === "string" ? header.kid : undefined;
  const signed = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);

  let valid = false;
  try {
    valid = await checkSignature(await opts.getKeys(false), kid, signed, signature);
    if (!valid) valid = await checkSignature(await opts.getKeys(true), kid, signed, signature);
  } catch {
    return { ok: false, reason: "keys unavailable" };
  }
  if (!valid) return { ok: false, reason: "bad signature" };

  const now = opts.now ?? Math.floor(Date.now() / 1000);
  const skew = opts.clockSkewSeconds ?? 60;
  if (typeof claims.exp !== "number" || claims.exp + skew < now) return { ok: false, reason: "expired" };
  if (typeof claims.nbf === "number" && claims.nbf - skew > now) return { ok: false, reason: "not yet valid" };
  if (claims.iss !== `https://${opts.config.teamDomain}`) return { ok: false, reason: "wrong issuer" };
  const aud = claims.aud;
  const audOk = Array.isArray(aud) ? aud.includes(opts.config.aud) : aud === opts.config.aud;
  if (!audOk) return { ok: false, reason: "wrong audience" };

  return { ok: true, claims };
}

// ---- JWKS fetching with a small in-memory cache (per Edge isolate) ----
let cache: { domain: string; keys: AccessJwk[]; at: number } | null = null;
const CACHE_MS = 10 * 60 * 1000;
const MIN_REFRESH_MS = 30 * 1000;

export function certsGetter(teamDomain: string, fetchImpl: typeof fetch = fetch) {
  return async (forceRefresh: boolean): Promise<AccessJwk[]> => {
    const now = Date.now();
    if (cache && cache.domain === teamDomain) {
      const age = now - cache.at;
      if (!forceRefresh && age < CACHE_MS) return cache.keys;
      if (forceRefresh && age < MIN_REFRESH_MS) return cache.keys;
    }
    const res = await fetchImpl(`https://${teamDomain}/cdn-cgi/access/certs`, { cache: "no-store" });
    if (!res.ok) throw new Error(`certs ${res.status}`);
    const body = (await res.json()) as { keys?: AccessJwk[] };
    const keys = Array.isArray(body.keys) ? body.keys : [];
    cache = { domain: teamDomain, keys, at: now };
    return keys;
  };
}

export function resetCertsCache() {
  cache = null;
}

export const WORKSPACE_HEADERS: Record<string, string> = {
  "X-Robots-Tag": "noindex, nofollow, noarchive, nosnippet",
  "Cache-Control": "private, no-store, no-cache, must-revalidate, max-age=0",
  Pragma: "no-cache",
  Expires: "0",
};

export async function gateWorkspaceRequest(
  headerToken: string | null,
  host: string | null,
  env: Record<string, string | undefined>,
  getKeysFor: (teamDomain: string) => AccessVerifyKeys = (d) => certsGetter(d)
): Promise<VerifyResult> {
  // The workspace is only served on the Access-protected staff host. Every other
  // host (including *.vercel.app and the public apex/www) is denied here as well
  // as at the edge, so a copied token cannot open the workspace elsewhere.
  if (!isWorkspaceHost(host)) return { ok: false, reason: "wrong host" };
  const config = readAccessConfig(env);
  if (!config) return { ok: false, reason: "access not configured" };
  const result = await verifyAccessJwt(headerToken, { config, getKeys: getKeysFor(config.teamDomain) });
  if (!result.ok) return result;
  if (!isAllowedWorkspaceEmail(result.claims.email)) return { ok: false, reason: "email not allowed" };
  return result;
}
type AccessVerifyKeys = (forceRefresh: boolean) => Promise<AccessJwk[]>;
