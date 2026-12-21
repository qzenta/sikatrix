import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from "node:crypto";
import { deflateRawSync, inflateRawSync } from "node:zlib";

/**
 * Encrypted access keys for Sikatrix's paid tools (SIK-GOV-2026-12-20-02 R1).
 *
 * A key is issued by staff after a firm pays. The claims (firm name, tier, issue
 * and end dates and, for feeds, the client list) are compressed and sealed with
 * AES-256-GCM, so the token is confidential and tamper-evident and nothing is
 * stored on the server. The sealing key is derived from the secret with HKDF-SHA256
 * and is separate for each product, so a key for one product cannot be opened as
 * another.
 *
 * Format: "sk2_" + base64url(iv[12] | ciphertext | tag[16]).
 * The secret lives only in the SIKATRIX_ACCESS_KEY_SECRET environment variable.
 *
 * Revocation: there is no per-firm revocation. A key works until its end date.
 * Replacing SIKATRIX_ACCESS_KEY_SECRET ends every key at once.
 */

export type AccessProduct = "feeds" | "bulk-vat201";

export interface AccessClaims {
  v: 2;
  /** Product the key unlocks. */
  p: AccessProduct;
  /** Firm name as staff typed it, shown back to the firm. */
  f: string;
  /** Tier: "25" or "100" clients for feeds, "firm" for the bulk checker. */
  t: string;
  /** Issue date, yyyy-mm-dd, South African time. */
  iat: string;
  /** Last day the key works, yyyy-mm-dd, South African time. */
  exp: string;
  /** Feeds only: number of clients in the list. */
  n?: number;
  /** Feeds only: the encoded client list. */
  c?: string;
}

export type VerifyResult =
  | { ok: true; claims: AccessClaims }
  | { ok: false; reason: "no-secret" | "malformed" | "invalid" | "expired" };

export const ACCESS_SECRET_ENV = "SIKATRIX_ACCESS_KEY_SECRET";
export const MIN_SECRET_LENGTH = 32;
export const KEY_PREFIX = "sk2_";
export const MAX_KEY_LENGTH = 8000;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const FIRM_RE = /^[A-Za-z0-9 &.,'()-]{1,60}$/;
const FEED_LIMITS: Record<string, number> = { "25": 25, "100": 100 };
const IV_LEN = 12;
const TAG_LEN = 16;

export function readSecret(env: Record<string, string | undefined>): string | null {
  const s = env[ACCESS_SECRET_ENV];
  return s && s.length >= MIN_SECRET_LENGTH ? s : null;
}

/** Today's date in South Africa, yyyy-mm-dd. */
export function todaySA(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Johannesburg", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

function isRealDate(s: unknown): s is string {
  if (typeof s !== "string" || !DATE_RE.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

function productKey(secret: string, product: AccessProduct): Buffer {
  return Buffer.from(hkdfSync("sha256", secret, "sikatrix-access-key/v2", `sealing-key/${product}`, 32));
}

export function validateClaims(c: unknown): c is AccessClaims {
  if (!c || typeof c !== "object") return false;
  const x = c as Record<string, unknown>;
  if (x.v !== 2) return false;
  if (x.p !== "feeds" && x.p !== "bulk-vat201") return false;
  if (typeof x.f !== "string" || !FIRM_RE.test(x.f)) return false;
  if (typeof x.t !== "string") return false;
  if (!isRealDate(x.iat) || !isRealDate(x.exp) || x.iat > x.exp) return false;
  if (x.p === "feeds") {
    if (!(x.t in FEED_LIMITS)) return false;
    if (typeof x.c !== "string" || typeof x.n !== "number" || !Number.isInteger(x.n)) return false;
    if (x.n < 1 || x.n > FEED_LIMITS[x.t]) return false;
  } else {
    if (x.t !== "firm" || x.c !== undefined || x.n !== undefined) return false;
  }
  return true;
}

export function sealAccessKey(claims: AccessClaims, secret: string): string {
  if (!validateClaims(claims)) throw new Error("Invalid access key details.");
  if (secret.length < MIN_SECRET_LENGTH) throw new Error("Signing secret is missing or too short.");
  const iv = randomBytes(IV_LEN);
  const cipher = createCipheriv("aes-256-gcm", productKey(secret, claims.p), iv);
  cipher.setAAD(Buffer.from(`sikatrix-access-key|v2|${claims.p}`));
  const body = Buffer.concat([cipher.update(deflateRawSync(Buffer.from(JSON.stringify(claims), "utf8"))), cipher.final()]);
  return KEY_PREFIX + Buffer.concat([iv, body, cipher.getAuthTag()]).toString("base64url");
}

/** Open a key for one product. A key sealed for another product fails as "invalid". */
export function openAccessKey(key: string, secret: string | null, product: AccessProduct, today: string = todaySA()): VerifyResult {
  if (!secret) return { ok: false, reason: "no-secret" };
  const k = key.trim();
  if (k.length > MAX_KEY_LENGTH || !k.startsWith(KEY_PREFIX) || !/^[A-Za-z0-9_-]+$/.test(k.slice(KEY_PREFIX.length))) return { ok: false, reason: "malformed" };
  const raw = Buffer.from(k.slice(KEY_PREFIX.length), "base64url");
  if (raw.length < IV_LEN + TAG_LEN + 1) return { ok: false, reason: "malformed" };
  let claims: unknown;
  try {
    const decipher = createDecipheriv("aes-256-gcm", productKey(secret, product), raw.subarray(0, IV_LEN));
    decipher.setAAD(Buffer.from(`sikatrix-access-key|v2|${product}`));
    decipher.setAuthTag(raw.subarray(raw.length - TAG_LEN));
    const packed = Buffer.concat([decipher.update(raw.subarray(IV_LEN, raw.length - TAG_LEN)), decipher.final()]);
    claims = JSON.parse(inflateRawSync(packed, { maxOutputLength: 64 * 1024 }).toString("utf8"));
  } catch {
    return { ok: false, reason: "invalid" };
  }
  if (!validateClaims(claims) || claims.p !== product) return { ok: false, reason: "invalid" };
  if (today > claims.exp) return { ok: false, reason: "expired" };
  return { ok: true, claims };
}
