/**
 * Dev-only: seal an access key for testing on a Preview deployment (SIK-GOV-2026-12-20-02).
 * Never imported by site code. The secret is read only from SIKATRIX_ACCESS_KEY_SECRET in the
 * local shell and is never printed, logged or written.
 *
 *   npx vite-node scripts/mint-access-key.ts -- --product feeds --firm "Test Practice" \
 *     --exp 2027-01-31 --tier 25 --clients clients.csv --base https://<preview>.vercel.app
 *
 * Flags: --product feeds|bulk-vat201, --firm, --exp yyyy-mm-dd, --tier 25|100 (feeds),
 * --clients <csv path> (feeds), --base <site URL>, --expired (iat and exp both yesterday).
 */
import { readFileSync } from "node:fs";
import { ACCESS_SECRET_ENV, MIN_SECRET_LENGTH, readSecret, sealAccessKey, todaySA, type AccessClaims } from "../lib/paid/access-key";
import { encodeClients, parseClientCsv } from "../lib/paid/practice-feeds";

const FIRM_RE = /^[A-Za-z0-9 &.,'()-]{1,60}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

function parseArgs(argv: string[]): Record<string, string | true> {
  const out: Record<string, string | true> = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--") continue;
    if (!a.startsWith("--")) fail(`Unexpected argument: ${a}`);
    const name = a.slice(2);
    if (name === "expired") out[name] = true;
    else {
      const value = argv[++i];
      if (value === undefined || value.startsWith("--")) fail(`Missing value for --${name}`);
      out[name] = value;
    }
  }
  return out;
}

function yesterdaySA(): string {
  const d = new Date(`${todaySA()}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

const secret = readSecret(process.env as Record<string, string | undefined>);
if (!secret) fail(`${ACCESS_SECRET_ENV} must be set in this shell and be at least ${MIN_SECRET_LENGTH} characters.`);

const args = parseArgs(process.argv.slice(2));
const product = args.product;
if (product !== "feeds" && product !== "bulk-vat201") fail("--product must be feeds or bulk-vat201.");
const firm = typeof args.firm === "string" ? args.firm.trim() : "";
if (!FIRM_RE.test(firm)) fail("--firm: 1 to 60 letters, digits, spaces and & . , ' ( ) - only.");
const expired = args.expired === true;
const today = todaySA();
const exp = expired ? yesterdaySA() : typeof args.exp === "string" ? args.exp : "";
if (!DATE_RE.test(exp) || (!expired && exp < today)) fail("--exp must be yyyy-mm-dd, today or later.");
const iat = expired ? exp : today;
const base = (typeof args.base === "string" ? args.base : "https://www.sikatrix.com").replace(/\/+$/, "");
if (!/^https?:\/\/[^\s/]+$/.test(base)) fail("--base must be a site URL such as https://www.sikatrix.com.");

let claims: AccessClaims;
if (product === "feeds") {
  const tier = typeof args.tier === "string" ? args.tier : "25";
  if (typeof args.clients !== "string") fail("--clients <csv path> is required for feeds.");
  let text: string;
  try {
    text = readFileSync(args.clients, "utf8");
  } catch {
    fail("Could not read the --clients file.");
  }
  const { clients, errors } = parseClientCsv(text, tier);
  if (errors.length) fail(errors.join("\n"));
  claims = { v: 2, p: "feeds", f: firm, t: tier, iat, exp, n: clients.length, c: encodeClients(clients) };
} else {
  claims = { v: 2, p: "bulk-vat201", f: firm, t: "firm", iat, exp };
}

let key: string;
try {
  key = sealAccessKey(claims, secret);
} catch {
  fail("The key could not be created. Check the arguments.");
}
console.log(key);
if (product === "feeds") console.log(`${base}/api/feeds/${key}.ics`);
