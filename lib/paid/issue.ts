import { sealAccessKey, todaySA, type AccessClaims } from "@/lib/paid/access-key";
import { encodeClients, parseClientCsv } from "@/lib/paid/practice-feeds";

export interface IssueResult {
  ok: boolean;
  errors: string[];
  key?: string;
  feedUrl?: string;
  summary?: string;
}

const SITE = "https://www.sikatrix.com";
const FIRM_RE = /^[A-Za-z0-9 &.,'()-]{1,60}$/;

/** Build and seal a key from the staff form's fields. Pure apart from the clock and the IV. */
export function issueFromForm(fields: Record<string, string>, secret: string | null, today: string = todaySA()): IssueResult {
  if (!secret) return { ok: false, errors: ["The signing secret SIKATRIX_ACCESS_KEY_SECRET is not set for this environment."] };
  const product = fields.product ?? "";
  const firm = (fields.firm ?? "").trim();
  const exp = fields.exp ?? "";
  const errors: string[] = [];
  if (!FIRM_RE.test(firm)) errors.push("Firm name: 1 to 60 letters, digits, spaces and & . , ' ( ) - only.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(exp) || exp < today) errors.push("Last day must be today or later.");

  let claims: AccessClaims | null = null;
  if (product === "feeds") {
    const tier = fields.tier ?? "";
    const { clients, errors: csvErrors } = parseClientCsv(fields.clients ?? "", tier);
    errors.push(...csvErrors);
    if (!errors.length) claims = { v: 2, p: "feeds", f: firm, t: tier, iat: today, exp, n: clients.length, c: encodeClients(clients) };
  } else if (product === "bulk-vat201") {
    if (!errors.length) claims = { v: 2, p: "bulk-vat201", f: firm, t: "firm", iat: today, exp };
  } else {
    errors.push("Choose a product.");
  }
  if (errors.length || !claims) return { ok: false, errors };

  let key: string;
  try {
    key = sealAccessKey(claims, secret);
  } catch {
    return { ok: false, errors: ["The key could not be created. Check the details and try again."] };
  }
  if (claims.p === "feeds") {
    const n = claims.n ?? 0;
    return {
      ok: true,
      errors: [],
      key,
      feedUrl: `${SITE}/api/feeds/${key}.ics`,
      summary: `Feed for ${firm}: ${n} client${n === 1 ? "" : "s"}, ${claims.t}-client tier, works until ${exp}.`,
    };
  }
  return { ok: true, errors: [], key, summary: `Bulk VAT201 key for ${firm}, works until ${exp}.` };
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Plain HTML result page for the staff form. */
export function issueResultHtml(r: IssueResult): string {
  const body = r.ok
    ? `<p>${esc(r.summary ?? "")}</p><p><strong>${r.feedUrl ? "Calendar link to send the firm:" : "Access key to send the firm:"}</strong></p><textarea readonly rows="6" cols="90">${esc(r.feedUrl ?? r.key ?? "")}</textarea><p>Treat this like a password. Anyone who has it can use it until the end date. Send it only to the firm, and do not paste it into chat tools, tickets or email subject lines.</p>`
    : `<p><strong>Not created:</strong></p><ul>${r.errors.map((e) => `<li>${esc(e)}</li>`).join("")}</ul>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><title>Access key</title></head><body style="font-family:system-ui,sans-serif;max-width:760px;margin:40px auto;padding:0 16px">${body}<p><a href="/workspace/access-keys">Back</a></p></body></html>`;
}
