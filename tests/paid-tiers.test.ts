import { afterEach, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { openAccessKey, sealAccessKey, todaySA, type AccessClaims } from "../lib/paid/access-key";
import { buildPracticeFeed, decodeClients, encodeClients, feedWindow, firmTag, parseClientCsv, RULES_COVERED_UNTIL } from "../lib/paid/practice-feeds";
import { BULK_TEMPLATE_HEADER, checkBulk, parseBulkCsv, resultsToCsv, splitCsvLine } from "../lib/paid/vat201-bulk";
import { issueFromForm, issueResultHtml } from "../lib/paid/issue";
import { serviceFromQuery, PRACTICE_FEEDS_SERVICE, BULK_VAT201_SERVICE } from "../lib/contact-prefill";
import { GET as feedGET } from "../app/(site)/api/feeds/[key]/route";
import { POST as verifyPOST } from "../app/(site)/api/access/verify/route";
import { POST as issuePOST } from "../app/workspace/access-keys/issue/route";

const SECRET = "test-secret-that-is-long-enough-1234567890";
const bulkClaims: AccessClaims = { v: 2, p: "bulk-vat201", f: "Test Bookkeepers", t: "firm", iat: "2026-12-20", exp: "2027-01-31" };
const CSV = "code,entity,fye_month,vat_category,vat_method,employer,provisional,registration_date\nC001,pty,2,B,efiling,yes,no,2015-03-14\nC002,individual,2,none,efiling,no,yes,\nCC-7,cc,6,A,manual,no,no,2010-05-20";

function feedClaims(over: Partial<AccessClaims> = {}): AccessClaims {
  const { clients } = parseClientCsv(CSV, "25");
  return { v: 2, p: "feeds", f: "Test Practice", t: "25", iat: "2026-12-20", exp: "2099-12-31", n: clients.length, c: encodeClients(clients), ...over };
}

/** UIDs in a feed, after undoing RFC 5545 line folding. */
function uidsOf(ics: string): string[] {
  return [...ics.replace(/\r\n[ \t]/g, "").matchAll(/^UID:(.+?)\r?$/gm)].map((m) => m[1]);
}

afterEach(() => {
  delete process.env.SIKATRIX_ACCESS_KEY_SECRET;
});

describe("access keys", () => {
  it("seals and opens a key, and the payload is not readable from the token", () => {
    const key = sealAccessKey(bulkClaims, SECRET);
    expect(openAccessKey(key, SECRET, "bulk-vat201", "2026-12-20")).toEqual({ ok: true, claims: bulkClaims });
    const decoded = Buffer.from(key.slice(4), "base64url").toString("latin1");
    expect(key.startsWith("sk2_")).toBe(true);
    expect(key).not.toContain("Test");
    expect(decoded).not.toContain("Test Bookkeepers");
    expect(decoded).not.toContain("2027-01-31");
    const feed = sealAccessKey(feedClaims(), SECRET);
    expect(Buffer.from(feed.slice(4), "base64url").toString("latin1")).not.toContain("C001");
  });

  it("produces a different token each time for the same details", () => {
    expect(sealAccessKey(bulkClaims, SECRET)).not.toBe(sealAccessKey(bulkClaims, SECRET));
  });

  it("rejects tampered, truncated, malformed and wrong-secret keys", () => {
    const key = sealAccessKey(bulkClaims, SECRET);
    const flip = (i: number) => key.slice(0, i) + (key[i] === "A" ? "B" : "A") + key.slice(i + 1);
    for (const bad of [flip(10), flip(key.length - 3), key.slice(0, -4), "not-a-key", "sk2_", "sk2_!!!", "", `${key}${key}`]) {
      expect(openAccessKey(bad, SECRET, "bulk-vat201", "2026-12-20").ok).toBe(false);
    }
    expect(openAccessKey(key, "another-secret-that-is-long-enough-xyz", "bulk-vat201", "2026-12-20").ok).toBe(false);
    expect(openAccessKey("x".repeat(9000), SECRET, "bulk-vat201")).toEqual({ ok: false, reason: "malformed" });
  });

  it("does not let a key for one product open as the other", () => {
    expect(openAccessKey(sealAccessKey(bulkClaims, SECRET), SECRET, "feeds", "2026-12-20")).toEqual({ ok: false, reason: "invalid" });
    expect(openAccessKey(sealAccessKey(feedClaims(), SECRET), SECRET, "bulk-vat201", "2026-12-20")).toEqual({ ok: false, reason: "invalid" });
  });

  it("works through the last day and stops the day after", () => {
    const key = sealAccessKey(bulkClaims, SECRET);
    expect(openAccessKey(key, SECRET, "bulk-vat201", "2027-01-31").ok).toBe(true);
    expect(openAccessKey(key, SECRET, "bulk-vat201", "2027-02-01")).toEqual({ ok: false, reason: "expired" });
  });

  it("refuses without a secret and never seals bad details", () => {
    expect(openAccessKey("sk2_a", null, "feeds")).toEqual({ ok: false, reason: "no-secret" });
    expect(() => sealAccessKey({ ...bulkClaims, f: "<script>" }, SECRET)).toThrow();
    expect(() => sealAccessKey({ ...bulkClaims, t: "25" }, SECRET)).toThrow();
    expect(() => sealAccessKey({ ...bulkClaims, iat: "2027-02-01" }, SECRET)).toThrow();
    expect(() => sealAccessKey({ ...bulkClaims, exp: "2027-02-30" }, SECRET)).toThrow();
    expect(() => sealAccessKey({ ...bulkClaims, v: 1 as unknown as 2 }, SECRET)).toThrow();
    expect(() => sealAccessKey(feedClaims({ n: 26 }), SECRET)).toThrow();
    expect(() => sealAccessKey(feedClaims({ t: "50" }), SECRET)).toThrow();
    expect(() => sealAccessKey(bulkClaims, "short")).toThrow();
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

  it("uses a rolling horizon capped at the reviewed rule data", () => {
    expect(feedWindow("2026-12-20")).toEqual({ from: "2026-12-20", to: "2028-02-29" });
    expect(feedWindow("2026-03-31")).toEqual({ from: "2026-03-31", to: "2027-09-30" });
    expect(feedWindow("2025-08-31").to).toBe("2027-02-28");
    const { clients } = parseClientCsv(CSV, "25");
    const early = buildPracticeFeed("P", clients, "2026-03-31", new Date("2026-03-31T00:00:00Z"));
    const dates = [...early.matchAll(/DTSTART;VALUE=DATE:(\d{8})/g)].map((m) => m[1]);
    expect(dates.every((d) => d <= "20270930")).toBe(true);
    // Past the reviewed data the feed is empty rather than guessing.
    const late = buildPracticeFeed("P", clients, "2028-03-15", new Date("2028-03-15T00:00:00Z"));
    expect(late).not.toContain("BEGIN:VEVENT");
    expect(RULES_COVERED_UNTIL).toBe("2028-02-29");
  });

  it("keeps event UIDs stable across refreshes and unique within a feed", () => {
    const { clients } = parseClientCsv(CSV, "25");
    const uids = (today: string) =>
      uidsOf(buildPracticeFeed("P", clients, today, new Date(`${today}T00:00:00Z`)));
    const a = uids("2026-12-20");
    const b = uids("2027-01-10");
    expect(new Set(a).size).toBe(a.length);
    expect(b.filter((u) => a.includes(u)).length).toBeGreaterThan(10);
    // An event that is in both refreshes has the same UID in both.
    const common = a.filter((u) => b.includes(u));
    expect(common.every((u) => /^[0-9a-f]{10}-(C001|C002|CC-7)-[\w-]+-\d{4}-\d{2}-\d{2}@practice-feeds\.sikatrix\.com$/.test(u))).toBe(true);
    expect(common.every((u) => u.startsWith(`${firmTag("P")}-`))).toBe(true);
    // The tag ignores case and surrounding spaces, so a retyped firm name keeps the same UIDs.
    expect(firmTag("  test practice ")).toBe(firmTag("TEST PRACTICE"));
  });

  it("gives two firms with the same client codes different UIDs", () => {
    const { clients } = parseClientCsv(CSV, "25");
    const uids = (firm: string) => uidsOf(buildPracticeFeed(firm, clients, "2026-12-20"));
    const a = uids("Firm One");
    const b = uids("Firm Two");
    expect(a.length).toBe(b.length);
    expect(a.filter((u) => b.includes(u))).toEqual([]);
    expect(firmTag("Firm One")).toMatch(/^[0-9a-f]{10}$/);
    expect(firmTag("Firm One")).not.toBe(firmTag("Firm Two"));
  });

  it("changing one client changes only that client's events, and a removed client's events leave the feed", () => {
    const { clients } = parseClientCsv(CSV, "25");
    const base = buildPracticeFeed("P", clients, "2026-12-20");
    const edited = clients.map((c) => (c.label === "C002" ? { ...c, profile: { ...c.profile, fyeMonth: 6 } } : c));
    const ics2 = buildPracticeFeed("P", edited, "2026-12-20");
    const ids = (s: string, code: string) => uidsOf(s).filter((u) => u.startsWith(`${firmTag("P")}-${code}-`));
    expect(ids(ics2, "C001")).toEqual(ids(base, "C001"));
    const removed = buildPracticeFeed("P", clients.filter((c) => c.label !== "C002"), "2026-12-20");
    expect(ids(removed, "C002")).toEqual([]);
    expect(ids(base, "C002").length).toBeGreaterThan(0);
  });

  it("keeps a 100-client feed key short enough to paste as a subscription link", () => {
    const rows = Array.from({ length: 100 }, (_, i) => `C${String(i).padStart(3, "0")},pty,${(i % 12) + 1},B,efiling,yes,no,2015-03-14`).join("\n");
    const { clients, errors } = parseClientCsv(rows, "100");
    expect(errors).toEqual([]);
    const key = sealAccessKey({ v: 2, p: "feeds", f: "Big Practice", t: "100", iat: "2026-12-20", exp: "2027-12-31", n: clients.length, c: encodeClients(clients) }, SECRET);
    // Measured, not assumed: the full link must stay within common URL limits.
    expect(`https://www.sikatrix.com/api/feeds/${key}.ics`.length).toBeLessThan(2000);
  });
});

describe("feed endpoint", () => {
  const feedKey = (over: Partial<AccessClaims> = {}) => sealAccessKey(feedClaims(over), SECRET);
  const call = (key: string) => feedGET(new Request("http://localhost/api/feeds/x"), { params: Promise.resolve({ key }) });

  it("serves a valid feed as text/calendar with bearer-credential headers, with or without .ics", async () => {
    process.env.SIKATRIX_ACCESS_KEY_SECRET = SECRET;
    for (const k of [feedKey(), `${feedKey()}.ics`]) {
      const res = await call(k);
      expect(res.status).toBe(200);
      expect(res.headers.get("content-type")).toMatch(/text\/calendar/);
      expect(res.headers.get("x-robots-tag")).toMatch(/noindex/);
      expect(res.headers.get("referrer-policy")).toBe("no-referrer");
      expect(res.headers.get("cache-control")).toMatch(/private/);
      expect(await res.text()).toContain("BEGIN:VCALENDAR");
    }
  });

  it("refuses forged, expired and wrong-product keys without echoing them", async () => {
    process.env.SIKATRIX_ACCESS_KEY_SECRET = SECRET;
    const forged = "sk2_" + "A".repeat(80);
    const res = await call(forged);
    expect(res.status).toBe(403);
    expect(await res.text()).not.toContain(forged);
    expect((await call("%E0%A4%A")).status).toBe(403);
    expect((await call(sealAccessKey(bulkClaims, SECRET))).status).toBe(403);
    expect((await call(feedKey({ iat: "2020-01-01", exp: "2020-01-31" }))).status).toBe(410);
  });

  it("refuses a key whose client count does not match its list", async () => {
    process.env.SIKATRIX_ACCESS_KEY_SECRET = SECRET;
    expect((await call(feedKey({ n: 2 }))).status).toBe(403);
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

  it("accepts a bulk key and returns only the firm and end date, uncached", async () => {
    process.env.SIKATRIX_ACCESS_KEY_SECRET = SECRET;
    const key = sealAccessKey({ ...bulkClaims, exp: "2099-12-31" }, SECRET);
    const res = await post({ key });
    expect(res.headers.get("cache-control")).toBe("no-store");
    const text = await res.text();
    expect(JSON.parse(text)).toEqual({ ok: true, firm: "Test Bookkeepers", exp: "2099-12-31" });
    expect(text).not.toContain(key);
  });

  it("rejects feed keys and junk", async () => {
    process.env.SIKATRIX_ACCESS_KEY_SECRET = SECRET;
    const feed = sealAccessKey(feedClaims(), SECRET);
    expect((await (await post({ key: feed })).json()).ok).toBe(false);
    expect((await (await post({ key: 42 })).json()).ok).toBe(false);
  });
});

describe("staff key issuing", () => {
  it("issues a feed link from the form and escapes the result page", () => {
    const r = issueFromForm({ product: "feeds", firm: "Test Practice", exp: "2027-01-31", tier: "25", clients: CSV }, SECRET, "2026-12-20");
    expect(r.ok).toBe(true);
    expect(r.feedUrl).toMatch(/^https:\/\/www\.sikatrix\.com\/api\/feeds\/sk2_[\w-]+\.ics$/);
    expect(r.summary).toBe("Feed for Test Practice: 3 clients, 25-client tier, works until 2027-01-31.");
    expect(issueResultHtml({ ok: false, errors: ["<b>x</b>"] })).toContain("&lt;b&gt;x&lt;/b&gt;");
    expect(issueResultHtml(r)).toContain("Treat this like a password");
  });

  it("refuses past dates, bad names and a missing secret", () => {
    expect(issueFromForm({ product: "bulk-vat201", firm: "A", exp: "2026-12-19" }, SECRET, "2026-12-20").errors[0]).toMatch(/today/);
    expect(issueFromForm({ product: "bulk-vat201", firm: "<x>", exp: "2027-01-01" }, SECRET, "2026-12-20").ok).toBe(false);
    expect(issueFromForm({ product: "bulk-vat201", firm: "A", exp: "2027-01-01" }, null).errors[0]).toMatch(/secret/);
  });

  it("refuses to issue without the staff identity, on its own and not only through middleware", async () => {
    process.env.SIKATRIX_ACCESS_KEY_SECRET = SECRET;
    const body = new URLSearchParams({ product: "bulk-vat201", firm: "A", exp: "2099-01-01" });
    const cases: Record<string, string>[] = [
      { host: "www.sikatrix.com", origin: "https://www.sikatrix.com" },
      { host: "staff.sikatrix.com", origin: "https://staff.sikatrix.com" },
      { host: "staff.sikatrix.com", origin: "https://staff.sikatrix.com", "cf-access-jwt-assertion": "forged.token.value" },
    ];
    for (const headers of cases) {
      const res = await issuePOST(new Request("http://localhost/workspace/access-keys/issue", { method: "POST", body, headers }));
      expect(res.status).toBe(403);
      expect(await res.text()).toBe("Forbidden");
    }
  });

  it("keeps the secret out of client code and out of any response or log call", () => {
    const files = [
      "lib/paid/access-key.ts",
      "lib/paid/issue.ts",
      "app/workspace/access-keys/issue/route.ts",
      "app/(site)/api/feeds/[key]/route.ts",
      "app/(site)/api/access/verify/route.ts",
    ];
    for (const f of files) expect(readFileSync(f, "utf8")).not.toMatch(/console\.(log|error|warn|info|debug)/);
    for (const f of ["components/tools/Vat201BulkChecker.tsx", "app/workspace/access-keys/page.tsx"]) {
      expect(readFileSync(f, "utf8")).not.toMatch(/SIKATRIX_ACCESS_KEY_SECRET|process\.env/);
    }
    expect(readFileSync("components/tools/Vat201BulkChecker.tsx", "utf8")).not.toContain("lib/paid/access-key");
  });
});

describe("site wiring", () => {
  it("prefills the contact form for both paid tiers", () => {
    expect(serviceFromQuery("?service=practice-deadline-feeds")).toBe(PRACTICE_FEEDS_SERVICE);
    expect(serviceFromQuery("?service=bulk-vat201-checker")).toBe(BULK_VAT201_SERVICE);
  });

  it("keeps client figures in the browser: the bulk tool only sends the key and its events carry no data", () => {
    const s = readFileSync("components/tools/Vat201BulkChecker.tsx", "utf8");
    expect([...s.matchAll(/fetch\(/g)].length).toBe(1);
    expect(s).toContain('fetch("/api/access/verify"');
    expect(s).toContain("JSON.stringify({ key: value.trim() })");
    expect(s).toContain('data-clarity-mask="True"');
    const events = [...s.matchAll(/track\("([a-z_]+)"\)/g)].map((m) => m[1]);
    expect([...new Set(events)].sort()).toEqual(["bulk_results_download", "bulk_unlocked", "tool_used"]);
    expect(s).toContain('sendGAEvent("event", event, { tool: "vat201_bulk_checker" })');
    // Only the access key is kept on the device, never the CSV or the results.
    expect([...s.matchAll(/localStorage\.setItem\(([^,]+),/g)].map((m) => m[1])).toEqual(["KEY_STORE"]);
    expect(s).not.toMatch(/sessionStorage/);
  });

  it("lists both tiers in llms.txt with the approved prices", () => {
    const s = readFileSync("public/llms.txt", "utf8");
    expect(s).toContain("R299 per month up to 25 clients, R599 per month up to 100");
    expect(s).toContain("firm access R249 per month");
  });

  it("uses no em dashes in the new paid-tier copy", () => {
    for (const f of [
      "app/(site)/tools/vat201-bulk-checker/page.tsx",
      "app/(site)/tools/client-deadline-calendar/page.tsx",
      "components/tools/Vat201BulkChecker.tsx",
      "app/workspace/access-keys/page.tsx",
      "lib/paid/issue.ts",
    ]) {
      expect(readFileSync(f, "utf8")).not.toContain("—");
    }
  });
});
