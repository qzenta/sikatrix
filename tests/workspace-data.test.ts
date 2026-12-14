import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";
import { getClients, getEngagements, CLIENT_FIELDS, ENGAGEMENT_FIELDS } from "../lib/workspace/data";
import { CLIENT_REGISTER, ENGAGEMENTS_LOG } from "../lib/workspace/notion";

// ---- synthetic data only ----
const SECRET = {
  taxNo: "9999888877",
  vatNo: "4123456789",
  practitionerRef: "PR-SECRET-0042",
  notes: "SECRET-NOTES internal remark about the client",
  cipc: "SECRET-CIPC-DOC-LINK",
  regOffice: "SECRET-REG-OFFICE 1 Fake Street",
  regOfficeText: "SECRET-REG-OFFICE-TEXT",
  fee: 12345.67,
  hours: 7.25,
  invoiceNo: "INV-SECRET-0001",
  engNotes: "SECRET-ENG-NOTES",
  person: "SECRET-CLIENT-PERSON",
  related: "SECRET-RELATED-TASK-ID",
};

const rt = (s: string) => [{ plain_text: s }];
const title = (s: string) => ({ type: "title", title: rt(s) });
const text = (s: string) => ({ type: "rich_text", rich_text: rt(s) });
const sel = (s: string) => ({ type: "select", select: { name: s } });
const stat = (s: string) => ({ type: "status", status: { name: s } });
const multi = (...s: string[]) => ({ type: "multi_select", multi_select: s.map((name) => ({ name })) });
const date = (s: string) => ({ type: "date", date: { start: s } });
const check = (b: boolean) => ({ type: "checkbox", checkbox: b });
const rel = (...ids: string[]) => ({ type: "relation", relation: ids.map((id) => ({ id })) });

const clientRow = (over: Record<string, unknown> = {}) => ({
  object: "page",
  id: "client-1",
  url: "https://notion.so/SECRET-URL",
  created_by: { id: "SECRET-USER" },
  properties: {
    "Client Name": title("Acme Test (Pty) Ltd"),
    "Entity Type": sel("Pty Ltd"),
    Status: stat("Active"),
    "Onboarding Stage": sel("Complete"),
    FYE: sel("February"),
    Services: multi("Bookkeeping", "Payroll"),
    Platform: sel("Xero"),
    Industry: sel("Retail"),
    "Onboarding Date": date("2026-03-01T08:00:00.000+02:00"),
    "Welcome Sent": check(true),
    "Engagement Sent": check(false),
    "Client Reminders": check(true),
    "Share Cert Issued": check(false),
    "Reg No.": text("2020/123456/07"),
    Contact: text("Jane Tester"),
    Email: { type: "email", email: "jane@acme.test" },
    Phone: { type: "phone_number", phone_number: "+27 11 000 0000" },
    "VAT No": text(SECRET.vatNo),
    "Tax No": text(SECRET.taxNo),
    "Tax Practitioner Ref": text(SECRET.practitionerRef),
    Notes: text(SECRET.notes),
    "CIPC Documents": { type: "files", files: [{ name: SECRET.cipc }] },
    "Registered Office": rel(SECRET.regOffice),
    "Registered Office (Text)": text(SECRET.regOfficeText),
    "Engagements Log": rel("eng-1", "eng-2"),
    ...over,
  },
});

const engRow = (over: Record<string, unknown> = {}) => ({
  object: "page",
  id: "eng-1",
  properties: {
    "Task Name": title("FY2026 AFS"),
    Client: rel("client-1"),
    Status: stat("Done"),
    "Service Type": sel("AFS"),
    "Period Covered": text("FY Feb 2026"),
    "Date Completed": date("2026-05-10"),
    "Invoice Status": sel("Paid"),
    "Fee Charged (ZAR)": { type: "number", number: SECRET.fee },
    "Hours Spent": { type: "number", number: SECRET.hours },
    "Invoice No": text(SECRET.invoiceNo),
    Notes: text(SECRET.engNotes),
    "Client (Person)": text(SECRET.person),
    "Related Tasks": rel(SECRET.related),
    "Related & Tasks": rel(SECRET.related),
    ...over,
  },
});

const mockReader = (byId: Record<string, { results: unknown[]; truncated: boolean }>) => {
  const queryDataSource = vi.fn(async (id: string) => byId[id] as never);
  return { queryDataSource } as unknown as Parameters<typeof getClients>[0] & { queryDataSource: typeof queryDataSource };
};

afterEach(() => vi.restoreAllMocks());

describe("getClients", () => {
  it("returns exactly the allowlisted keys with mapped values", async () => {
    const reader = mockReader({ [CLIENT_REGISTER.dataSourceId]: { results: [clientRow()], truncated: false } });
    const { rows, truncated } = await getClients(reader);
    expect(truncated).toBe(false);
    expect(Object.keys(rows[0]).sort()).toEqual([...CLIENT_FIELDS].sort());
    expect(rows[0]).toEqual({
      id: "client-1",
      name: "Acme Test (Pty) Ltd",
      entityType: "Pty Ltd",
      status: "Active",
      onboardingStage: "Complete",
      fye: "February",
      services: ["Bookkeeping", "Payroll"],
      platform: "Xero",
      industry: "Retail",
      onboardingDate: "2026-03-01",
      welcomeSent: true,
      engagementSent: false,
      clientReminders: true,
      shareCertIssued: false,
      regNo: "2020/123456/07",
      contactName: "Jane Tester",
      email: "jane@acme.test",
      phone: "+27 11 000 0000",
      vatRegistered: true,
      engagementIds: ["eng-1", "eng-2"],
    });
  });

  it("reads only the client register data source, via queryDataSource", async () => {
    const reader = mockReader({ [CLIENT_REGISTER.dataSourceId]: { results: [], truncated: false } });
    await getClients(reader);
    expect(reader.queryDataSource).toHaveBeenCalledTimes(1);
    expect(reader.queryDataSource).toHaveBeenCalledWith(CLIENT_REGISTER.dataSourceId);
  });

  it("no excluded value appears anywhere in the serialised output", async () => {
    const reader = mockReader({ [CLIENT_REGISTER.dataSourceId]: { results: [clientRow()], truncated: false } });
    const json = JSON.stringify(await getClients(reader));
    for (const v of [SECRET.taxNo, SECRET.vatNo, SECRET.practitionerRef, SECRET.notes, SECRET.cipc, SECRET.regOffice, SECRET.regOfficeText, "SECRET-URL", "SECRET-USER"]) {
      expect(json, v).not.toContain(v);
    }
  });

  it("vatRegistered is true only for a non-empty VAT No", async () => {
    const cases: [unknown, boolean][] = [
      [text(SECRET.vatNo), true],
      [text("   "), false],
      [text(""), false],
      [{ type: "rich_text", rich_text: [] }, false],
      [undefined, false], // property missing
      [null, false],
      [{ type: "number", number: 4123456789 }, true],
      [{ type: "checkbox", checkbox: true }, false], // wrong type is not a number
    ];
    for (const [vat, expected] of cases) {
      const row = clientRow();
      if (vat === undefined) delete (row.properties as Record<string, unknown>)["VAT No"];
      else (row.properties as Record<string, unknown>)["VAT No"] = vat;
      const reader = mockReader({ [CLIENT_REGISTER.dataSourceId]: { results: [row], truncated: false } });
      const out = await getClients(reader);
      expect(out.rows[0].vatRegistered, JSON.stringify(vat)).toBe(expected);
      expect(JSON.stringify(out)).not.toContain(SECRET.vatNo);
    }
  });

  it("only reads allowlisted properties (plus VAT No for the boolean)", async () => {
    const accessed = new Set<string>();
    const row = clientRow();
    row.properties = new Proxy(row.properties, {
      get(t, k, r) {
        if (typeof k === "string") accessed.add(k);
        return Reflect.get(t, k, r);
      },
    });
    const reader = mockReader({ [CLIENT_REGISTER.dataSourceId]: { results: [row], truncated: false } });
    await getClients(reader);
    const allowed = new Set([
      "Client Name", "Entity Type", "Status", "Onboarding Stage", "FYE", "Services", "Platform", "Industry",
      "Onboarding Date", "Welcome Sent", "Engagement Sent", "Client Reminders", "Share Cert Issued", "Reg No.", "Reg No",
      "Contact", "Email", "Phone", "VAT No", "Engagements Log", "Engagements",
    ]);
    for (const k of accessed) expect(allowed.has(k), `unexpected property read: ${k}`).toBe(true);
    for (const banned of ["Tax No", "Tax Practitioner Ref", "Notes", "CIPC Documents", "Registered Office", "Registered Office (Text)"]) {
      expect(accessed.has(banned), banned).toBe(false);
    }
  });

  it("malformed rows never throw and yield null / empty / false", async () => {
    const malformed = [
      null, undefined, 42, "string", [], {},
      { id: 5, properties: null },
      { id: "x", properties: "nope" },
      { id: "x", properties: { "Client Name": "not an object", Services: 7, Email: { type: "email" }, "Onboarding Date": { type: "date", date: "bad" }, "Engagements Log": { type: "relation", relation: [null, 3, {}, { id: 9 }, { id: "ok-1" }] } } },
      { id: "y", properties: { "Client Name": { type: "title", title: "not-array" }, "Welcome Sent": { type: "checkbox", checkbox: "yes" }, Services: { type: "multi_select", multi_select: [null, { name: 4 }, { name: "Payroll" }] } } },
    ];
    const reader = mockReader({ [CLIENT_REGISTER.dataSourceId]: { results: malformed, truncated: false } });
    const { rows } = await getClients(reader);
    expect(rows).toHaveLength(malformed.filter((r) => typeof r === "object" && r !== null && !Array.isArray(r)).length);
    for (const r of rows) expect(Object.keys(r).sort()).toEqual([...CLIENT_FIELDS].sort());
    const empty = rows[0];
    expect(empty).toMatchObject({ id: null, name: null, services: [], engagementIds: [], vatRegistered: false, welcomeSent: false, onboardingDate: null, email: null });
    const rel = rows.find((r) => r.engagementIds.length)!;
    expect(rel.engagementIds).toEqual(["ok-1"]);
    expect(rows.at(-1)!.services).toEqual(["Payroll"]);
    expect(rows.at(-1)!.welcomeSent).toBe(false);
  });

  it("passes the truncated flag through", async () => {
    for (const t of [true, false]) {
      const reader = mockReader({ [CLIENT_REGISTER.dataSourceId]: { results: [clientRow()], truncated: t } });
      expect((await getClients(reader)).truncated).toBe(t);
    }
  });
});

describe("getEngagements", () => {
  it("returns exactly the allowlisted keys with mapped values", async () => {
    const reader = mockReader({ [ENGAGEMENTS_LOG.dataSourceId]: { results: [engRow()], truncated: false } });
    const { rows } = await getEngagements(reader);
    expect(Object.keys(rows[0]).sort()).toEqual([...ENGAGEMENT_FIELDS].sort());
    expect(rows[0]).toEqual({
      id: "eng-1",
      taskName: "FY2026 AFS",
      clientIds: ["client-1"],
      status: "Done",
      serviceType: "AFS",
      periodCovered: "FY Feb 2026",
      dateCompleted: "2026-05-10",
      invoiceStatus: "Paid",
    });
    expect(reader.queryDataSource).toHaveBeenCalledWith(ENGAGEMENTS_LOG.dataSourceId);
  });

  it("no excluded value appears anywhere in the serialised output", async () => {
    const reader = mockReader({ [ENGAGEMENTS_LOG.dataSourceId]: { results: [engRow()], truncated: false } });
    const json = JSON.stringify(await getEngagements(reader));
    for (const v of [String(SECRET.fee), "12345", String(SECRET.hours), SECRET.invoiceNo, SECRET.engNotes, SECRET.person, SECRET.related]) {
      expect(json, v).not.toContain(v);
    }
  });

  it("only reads allowlisted properties", async () => {
    const accessed = new Set<string>();
    const row = engRow();
    row.properties = new Proxy(row.properties, {
      get(t, k, r) {
        if (typeof k === "string") accessed.add(k);
        return Reflect.get(t, k, r);
      },
    });
    await getEngagements(mockReader({ [ENGAGEMENTS_LOG.dataSourceId]: { results: [row], truncated: false } }));
    const allowed = new Set(["Task Name", "Client", "Status", "Service Type", "Period Covered", "Date Completed", "Invoice Status"]);
    for (const k of accessed) expect(allowed.has(k), `unexpected property read: ${k}`).toBe(true);
  });

  it("malformed rows never throw; truncated passes through", async () => {
    const malformed = [null, 1, "x", {}, { id: "e", properties: { "Task Name": 5, Client: { type: "relation", relation: "no" }, "Date Completed": { type: "date", date: { start: "garbage" } } } }];
    const reader = mockReader({ [ENGAGEMENTS_LOG.dataSourceId]: { results: malformed, truncated: true } });
    const out = await getEngagements(reader);
    expect(out.truncated).toBe(true);
    expect(out.rows).toHaveLength(2);
    for (const r of out.rows) expect(Object.keys(r).sort()).toEqual([...ENGAGEMENT_FIELDS].sort());
    expect(out.rows[1]).toMatchObject({ id: "e", taskName: null, clientIds: [], dateCompleted: null });
  });
});

describe("source constraints", () => {
  const src = fs.readFileSync("lib/workspace/data.ts", "utf8");
  it("has no caching, browser storage, logging or spreading of Notion objects", () => {
    expect(src).not.toMatch(/unstable_cache|from ["']react["']|\bcache\(|new (Map|WeakMap)|localStorage|sessionStorage|indexedDB|document\.cookie/);
    expect(src).not.toMatch(/console\./);
    expect(src).not.toMatch(/\.\.\.(row|props|properties|p)\b/);
    expect(src).not.toMatch(/queryDatabase|getPage/);
    expect(src).not.toMatch(/\bNOTION_(CLIENT_WORKSPACE_)?TOKEN\b/);
  });
  it("does not name excluded properties as property lookups", () => {
    for (const banned of ["Tax No", "Tax Practitioner Ref", "Notes", "CIPC Documents", "Registered Office", "Fee Charged", "Hours Spent", "Invoice No", "Client (Person)", "Related Tasks", "Related &"]) {
      expect(src.includes(`"${banned}`), banned).toBe(false);
    }
  });
  it("issues a fresh read on every call (no memoisation)", async () => {
    const reader = mockReader({ [CLIENT_REGISTER.dataSourceId]: { results: [clientRow()], truncated: false } });
    await getClients(reader);
    await getClients(reader);
    expect(reader.queryDataSource).toHaveBeenCalledTimes(2);
  });
  it("is not imported by any app, component or middleware file yet", () => {
    const walk = (d: string): string[] =>
      fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
        e.isDirectory() ? walk(`${d}/${e.name}`) : /\.(ts|tsx)$/.test(e.name) ? [`${d}/${e.name}`] : []
      );
    for (const f of [...walk("app"), ...walk("components"), "middleware.ts"]) {
      expect(fs.readFileSync(f, "utf8"), f).not.toMatch(/workspace\/data/);
    }
  });
});
