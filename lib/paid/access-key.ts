import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Signed access keys for Sikatrix's paid tools. A key is issued by staff after a
 * firm pays, carries everything the product needs, and is checked with an HMAC,
 * so nothing about the firm or its clients is stored on the server.
 *
 * Format: base64url(JSON claims) + "." + base64url(HMAC-SHA256(claims part)).
 * The secret lives only in the SIKATRIX_ACCESS_KEY_SECRET environment variable.
 */

export type AccessProduct = "feeds" | "bulk-vat201";

export interface AccessClaims {
  v: 1;
  /** Product the key unlocks. */
  p: AccessProduct;
  /** Firm name as staff typed it, shown back to the firm. */
  f: string;
  /** Tier: "25" or "100" clients for feeds, "firm" for the bulk checker. */
  t: string;
  /** Last day the key works, yyyy-mm-dd, South African time. */
  exp: string;
  /** Feeds only: the encoded client list. */
  c?: string;
}

export type VerifyResult =
  | { ok: true; claims: AccessClaims }
  | { ok: false; reason: "no-secret" | "malformed" | "bad-signature" | "expired" };

export const ACCESS_SECRET_ENV = "SIKATRIX_ACCESS_KEY_SECRET";
export const MIN_SECRET_LENGTH = 32;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const FIRM_RE = /^[A-Za-z0-9 &.,'()-]{1,60}$/;

const b64url = (buf: Buffer) => buf.toString("base64url");

function sign(part: string, secret: string): string {
  return b64url(createHmac("sha256", secret).update(part).digest());
}

export function readSecret(env: Record<string, string | undefined>): string | null {
  const s = env[ACCESS_SECRET_ENV];
  return s && s.length >= MIN_SECRET_LENGTH ? s : null;
}

/** Today's date in South Africa, yyyy-mm-dd. */
export function todaySA(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Johannesburg", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

export function validateClaims(c: unknown): c is AccessClaims {
  if (!c || typeof c !== "object") return false;
  const x = c as Record<string, unknown>;
  if (x.v !== 1) return false;
  if (x.p !== "feeds" && x.p !== "bulk-vat201") return false;
  if (typeof x.f !== "string" || !FIRM_RE.test(x.f)) return false;
  if (typeof x.t !== "string") return false;
  if (x.p === "feeds" && x.t !== "25" && x.t !== "100") return false;
  if (x.p === "bulk-vat201" && x.t !== "firm") return false;
  if (typeof x.exp !== "string" || !DATE_RE.test(x.exp)) return false;
  if (x.p === "feeds" && typeof x.c !== "string") return false;
  if (x.p === "bulk-vat201" && x.c !== undefined) return false;
  return true;
}

export function signAccessKey(claims: AccessClaims, secret: string): string {
  if (!validateClaims(claims)) throw new Error("Invalid access key details.");
  if (secret.length < MIN_SECRET_LENGTH) throw new Error("Signing secret is missing or too short.");
  const part = b64url(Buffer.from(JSON.stringify(claims), "utf8"));
  return `${part}.${sign(part, secret)}`;
}

export function verifyAccessKey(key: string, secret: string | null, today: string = todaySA()): VerifyResult {
  if (!secret) return { ok: false, reason: "no-secret" };
  const bits = key.trim().split(".");
  if (bits.length !== 2 || !bits[0] || !bits[1]) return { ok: false, reason: "malformed" };
  const [part, sig] = bits;
  const expected = Buffer.from(sign(part, secret));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return { ok: false, reason: "bad-signature" };
  let claims: unknown;
  try {
    claims = JSON.parse(Buffer.from(part, "base64url").toString("utf8"));
  } catch {
    return { ok: false, reason: "malformed" };
  }
  if (!validateClaims(claims)) return { ok: false, reason: "malformed" };
  if (today > claims.exp) return { ok: false, reason: "expired" };
  return { ok: true, claims };
}
