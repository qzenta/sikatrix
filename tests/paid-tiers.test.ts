import { afterEach, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { signAccessKey, verifyAccessKey, todaySA, type AccessClaims } from "../lib/paid/access-key";
import { buildPracticeFeed, decodeClients, encodeClients, parseClientCsv } from "../lib/paid/practice-feeds";
import { BULK_TEMPLATE_HEADER, checkBulk, parseBulkCsv, resultsToCsv, splitCsvLine } from "../lib/paid/vat201-bulk";
import { issueFromForm, issueResultHtml } from "../lib/paid/issue";
import { serviceFromQuery, PRACTICE_FEEDS_SERVICE, BULK_VAT201_SERVICE } from "../lib/contact-prefill";
import { GET as feedGET } from "../app/(site)/api/feeds/[key]/route";
import { POST as verifyPOST } from "../app/(site)/api/access/verify/route";

const SECRET = "test-secret-that-is-long-enough-1234567890";
const bulkClaims: AccessClaims = { v: 1, p: "bulk-vat201", f: "Test Bookkeepers", t: "firm", exp: "2027-01-31" };
const CSV = "code,entity,fye_month,vat_category,vat_method,employer,provisional,registration_date\nC001,pty,2,B,efiling,yes,no,2015-03-14\nC002,individual,2,none,efiling,no,yes,\nCC-7,cc,6,A,manual,no,no,2010-05-20";

afterEach(() => {
  delete process.env.SIKATRIX_ACCESS_KEY_SECRET;
});

describe("access keys", () => {
  it("signs and verifies a key, and rejects tampering", () => {
    const key = signAccessKey(bulkClaims, SECRET);
    expect(verifyAccessKey(key, SECRET, "2026-12-20")).toEqual({ ok: true, claims: bulkClaims });
    const [part, sig] = key.split(".");
    const forged = Buffer.from(JSON.stringify({ ...bulkClaims, exp: "2099-12-31" })).toString("base64url");
    expect(verifyAccessKey(`${forged}.${sig}`, SECRET, "2026-12-20")).toEqual({ ok: false, reason: "bad-signature" });
    expect(verifyAccessKey(`${part}.${sig}`, "another-secret-that-is-long-enough-xyz", "2026-12-20").ok).toBe(false);
    expect(verifyAccessKey("not-a-key", SECRET).ok).toBe(false);
  });

  it("works through the last day and stops the day after", () => {
    const key = signAccessKey(bulkClaims, SECRET);
    expect(verifyAccessKey(key, SECRET, "2027-01-31").ok).toBe(true);
    expect(verifyAccessKey(key, SECRET, "2027-02-01")).toEqual({ ok: false, reason: "expired" });
  });

  it("refuses without a secret and never signs bad details", () => {
    expect(verifyAccessKey("a.b", null)).toEqual({ ok: false, reason: "no-secret" });
    expect(() => signAccessKey({ ...bulkClaims, f: "<script>" }, SECRET)).toThrow();
    expect(() => signAccessKey({ ...bulkClaims, t: "25" }, SECRET)).toThrow();
    expect(() => signAccessKey(bulkClaims, "short")).toThrow();
  });

  it("uses South African dates", () => {
    expect(todaySA(new Date("2026-12-20T22:30:00Z"))).toBe("2026-12-21");
  });
});

describe("practice feeds", () => {
  it("parses the staff CSV and round-trips the compact list", () => {
    const { clients, errors } = parseClientCsv(CSV, "25");
    expect(errors).toEqual([]);
    expect(clients.map((c) => c.label)).toEqual(["C001", "C002", "CC-7"]);
    expect(decodeClients(encodeClients(clients))).toEqual(clients);
  });

  it("rejects names, duplicates, bad values and too many clients", () => {
    expect(parseClientCsv("Smith Holdings,pty,2,B,efiling,no,no,", "25").errors[0]).toMatch(/code/);
    expect(parseClientCsv("C1,pty,2,B,efiling,no,no,\nc1,pty,2,B,efiling,no,no,", "25").errors[0]).toMatch(/twice/);
    expect(parseClientCsv("C1,company,2,B,efiling,no,no,", "25").errors[0]).toMatch(/entity/);
    expect(parseClientCsv("C1,individual,2,none,efiling,no,yes,2015-01-01", "25").errors[0]).toMatch(/registration/);
    const many = Array.from({ length: 26 }, (_, i) => `C${i},pty,2,none,efiling,no,no,`).join("\n");
    expect(parseClientCsv(many, "25").errors.pop()).toMatch(/allows 25/);
    expect(parseClientCsv(many, "100").errors).toEqual([]);
  });

  it("builds one calendar with every client's dates, coded and with reminders", () => {
    const { clients } = parseClientCsv(CSV, "25");
    const ics = buildPracticeFeed("Test Practice", clients, "2026-12-20", new Date("2026-12-20T00:00:00Z"));
    expect(ics).toContain("X-WR-CALNAME:Test Practice: client SARS and CIPC deadlines (Sikatrix)");
    expect(ics).toMatch(/SUMMARY:\[C001\] /);
    expect(ics).toMatch(/SUMMARY:\[C002\] /);
    expect(ics).toMatch(/SUMMARY:\[CC-7\] /);
    expect(ics).toContain("TRIGGER:-P7D");
    const dates = [...ics.matchAll(/DTSTART;VALUE=DATE:(\d{8})/g)].map((m) => m[1]);
    expect(dates.length).toBeGreaterThan(20);
    expect(dates.every((d) => d >= "20261220")).toBe(true);
    expect([...dates].sort()).toEqual(dates);
  });
});

describe("feed endpoint", () => {
  const feedKey = () => {
    const { clients } = parseClientCsv(CSV, "25");
    return signAccessKey({ v: 1, p: "feeds", f: "Test Practice", t: "25", exp: "2099-12-31", c: encodeClients(clients) }, SECRET);
  };
  const call = (key: string) => feedGET(new Request("http://localhost/api/feeds/x"), { params: Promise.resolve({ key }) });

  it("serves a valid feed as text/calendar, with or without .ics", async () => {
    process.env.SIKATRIX_ACCESS_KEY_SECRET = SECRET;
    for (const k of [feedKey(), `${feedKey()}.ics`]) {
      const res = await call(k);
      expect(res.status).toBe(200);
      expect(res.headers.get("content-type")).toMatch(/text\/calendar/);
      expect(res.headers.get("x-robots-tag")).toMatch(/noindex/);
      expect(await res.text()).toContain("BEGIN:VCALENDAR");
    }
  });

  it("refuses forged, expired and wrong-product keys", async () => {
    process.env.SIKATRIX_ACCESS_KEY_SECRET = SECRET;
    expect((await call("abc.def")).status).toBe(403);
    expect((await call(signAccessKey(bulkClaims, SECRET))).status).toBe(403);
    const { clients } = parseClientCsv(CSV, "25");
    const old = signAccessKey({ v: 1, p: "feeds", f: "Old", t: "25", exp: "2020-01-31", c: encodeClients(clients) }, SECRET);
    expect((await call(old)).status).toBe(410);
  });

  it("is unavailable, not open, when the secret is missing", async () => {
    expect((await call(feedKey())).status).toBe(503);
  });
});

describe("bulk VAT201", () => {
  const good = "Client A,115000,0,0,0,0,15000,0,0,0,0,0,0,3000,0,0,0,0,15000,3000,12000";
  const bad = "Client B,115000,0,0,0,0,15000,0,0,0,0,0,0,3000,0,0,0,0,15000,3000,13000";
  const csv = [BULK_TEMPLATE_HEADER, good, bad, '"Client, C",abc'].join("\n");

  it("reads the template layout, quoted names and bad cells", () => {
    expect(splitCsvLine('"Smith, J",1,"2"')).toEqual(["Smith, J", "1", "2"]);
    const { rows, errors } = parseBulkCsv(csv);
    expect(errors).toEqual([]);
    expect(rows.map((r) => r.client)).toEqual(["Client A", "Client B", "Client, C"]);
    expect(rows[2].problems[0]).toMatch(/Field 1 is not a number/);
  });

  it("checks each return and marks its status", () => {
    const results = checkBulk(parseBulkCsv(csv).rows);
    expect(results.map((r) => r.status)).toEqual(["ok", "errors", "unreadable"]);
    expect(results[1].result?.errors[0]).toMatch(/Field 20/);
    const out = resultsToCsv(results);
    expect(out.split("\r\n")[0]).toBe("row,client,status,expected_13,expected_19,expected_20,findings");
    expect(out).toContain('"Client, C"');
  });

  it("needs a client column first", () => {
    expect(parseBulkCsv("1,4\n100,13").errors[0]).toMatch(/client/);
  });
});

describe("bulk key check endpoint", () => {
  const post = (body: unknown) =>
    verifyPOST(new Request("http://localhost/api/access/verify", { method: "POST", body: JSON.stringify(body), headers: { "content-type": "application/json" } }));

  it("accepts a bulk key and returns only the firm and end date", async () => {
    process.env.SIKATRIX_ACCESS_KEY_SECRET = SECRET;
    const res = await post({ key: signAccessKey({ ...bulkClaims, exp: "2099-12-31" }, SECRET) });
    expect(await res.json()).toEqual({ ok: true, firm: "Test Bookkeepers", exp: "2099-12-31" });
  });

  it("rejects feed keys and junk", async () => {
    process.env.SIKATRIX_ACCESS_KEY_SECRET = SECRET;
    const { clients } = parseClientCsv(CSV, "25");
    const feed = signAccessKey({ v: 1, p: "feeds", f: "X", t: "25", exp: "2099-12-31", c: encodeClients(clients) }, SECRET);
    expect((await (await post({ key: feed })).json()).ok).toBe(false);
    expect((await (await post({ key: 42 })).json()).ok).toBe(false);
  });
});

describe("staff key issuing", () => {
  it("issues a feed link from the form and escapes the result page", () => {
    const r = issueFromForm({ product: "feeds", firm: "Test Practice", exp: "2027-01-31", tier: "25", clients: CSV }, SECRET, "2026-12-20");
    expect(r.ok).toBe(true);
    expect(r.feedUrl).toMatch(/^https:\/\/www\.sikatrix\.com\/api\/feeds\/[\w-]+\.[\w-]+\.ics$/);
    expect(r.summary).toBe("Feed for Test Practice: 3 clients, 25-client tier, works until 2027-01-31.");
    expect(issueResultHtml({ ok: false, errors: ["<b>x</b>"] })).toContain("&lt;b&gt;x&lt;/b&gt;");
  });

  it("refuses past dates, bad names and a missing secret", () => {
    expect(issueFromForm({ product: "bulk-vat201", firm: "A", exp: "2026-12-19" }, SECRET, "2026-12-20").errors[0]).toMatch(/today/);
    expect(issueFromForm({ product: "bulk-vat201", firm: "<x>", exp: "2027-01-01" }, SECRET, "2026-12-20").ok).toBe(false);
    expect(issueFromForm({ product: "bulk-vat201", firm: "A", exp: "2027-01-01" }, null).errors[0]).toMatch(/secret/);
  });
});

describe("site wiring", () => {
  it("prefills the contact form for both paid tiers", () => {
    expect(serviceFromQuery("?service=practice-deadline-feeds")).toBe(PRACTICE_FEEDS_SERVICE);
    expect(serviceFromQuery("?service=bulk-vat201-checker")).toBe(BULK_VAT201_SERVICE);
  });

  it("keeps client figures in the browser: the bulk tool only sends the key", () => {
    const s = readFileSync("components/tools/Vat201BulkChecker.tsx", "utf8");
    expect([...s.matchAll(/fetch\(/g)].length).toBe(1);
    expect(s).toContain('fetch("/api/access/verify"');
    expect(s).toContain("JSON.stringify({ key: value.trim() })");
    expect(s).toContain('data-clarity-mask="True"');
  });

  it("lists both tiers in llms.txt with the proposed prices", () => {
    const s = readFileSync("public/llms.txt", "utf8");
    expect(s).toContain("R299 per month up to 25 clients, R599 per month up to 100");
    expect(s).toContain("firm access R249 per month");
  });
});
