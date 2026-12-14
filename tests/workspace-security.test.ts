import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createNotionClient, CLIENT_REGISTER, ENGAGEMENTS_LOG } from "../lib/workspace/notion";
import { getClients, getEngagements } from "../lib/workspace/data";

// Sensitive values that exist only on the raw Notion rows. None of these may
// reach the sanitised data layer or any rendered workspace HTML.
const SECRET = {
  taxNo: "9999888877",
  vatNo: "4123456789",
  practitionerRef: "PR-SECRET-0042",
  notes: "SECRET-NOTES internal remark",
  cipc: "SECRET-CIPC-DOC-LINK",
  regOffice: "SECRET-REG-OFFICE 1 Fake Street",
  fee: "12345.67",
  hours: "7.25",
  invoiceNo: "INV-SECRET-0001",
  engNotes: "SECRET-ENG-NOTES",
  person: "SECRET-CLIENT-PERSON",
  related: "SECRET-RELATED-TASK-ID",
};
const SECRETS = Object.values(SECRET);

const rt = (s: string) => [{ plain_text: s }];
const title = (s: string) => ({ type: "title", title: rt(s) });
const rich = (s: string) => ({ type: "rich_text", rich_text: rt(s) });
const sel = (s: string) => ({ type: "select", select: { name: s } });
const stat = (s: string) => ({ type: "status", status: { name: s } });
const multi = (...s: string[]) => ({ type: "multi_select", multi_select: s.map((name) => ({ name })) });
const date = (s: string) => ({ type: "date", date: { start: s } });
const check = (b: boolean) => ({ type: "checkbox", checkbox: b });
const rel = (...ids: string[]) => ({ type: "relation", relation: ids.map((id) => ({ id })) });

const clientRow = {
  object: "page",
  id: "client-sec-1",
  url: "https://notion.so/SECRET-URL",
  created_by: { id: "SECRET-USER" },
  properties: {
    "Client Name": title("Security Test (Pty) Ltd"),
    "Entity Type": sel("Pty Ltd"),
    Status: stat("Active"),
    "Onboarding Stage": sel("Enquiry"),
    FYE: sel("February"),
    Services: multi("AFS", "Payroll"),
    Platform: sel("Xero"),
    Industry: sel("Retail"),
    "Onboarding Date": date("2026-03-01"),
    "Welcome Sent": check(true),
    "Engagement Sent": check(false),
    "Client Reminders": check(false),
    "Share Cert Issued": check(false),
    "Reg No.": rich("2020/123456/07"),
    Contact: rich("Jane Tester"),
    Email: { type: "email", email: "jane@acme.test" },
    Phone: { type: "phone_number", phone_number: "+27 11 000 0000" },
    "VAT No": rich(SECRET.vatNo),
    "Tax No": rich(SECRET.taxNo),
    "Tax Practitioner Ref": rich(SECRET.practitionerRef),
    Notes: rich(SECRET.notes),
    "CIPC Documents": { type: "files", files: [{ name: SECRET.cipc }] },
    "Registered Office": rel(SECRET.regOffice),
    "Engagements Log": rel("eng-sec-1"),
  },
};

const engRow = {
  object: "page",
  id: "eng-sec-1",
  properties: {
    "Task Name": title("FY2026 AFS"),
    Client: rel("client-sec-1"),
    Status: stat("In Progress"),
    "Service Type": sel("AFS"),
    "Period Covered": rich("FY Feb 2026"),
    "Date Completed": date("2026-05-10"),
    "Invoice Status": sel("Unpaid"),
    "Fee Charged (ZAR)": { type: "number", number: Number(SECRET.fee) },
    "Hours Spent": { type: "number", number: Number(SECRET.hours) },
    "Invoice No": rich(SECRET.invoiceNo),
    Notes: rich(SECRET.engNotes),
    "Client (Person)": rich(SECRET.person),
    "Related Tasks": rel(SECRET.related),
  },
};

const state = vi.hoisted(() => ({ value: null as unknown }));
vi.mock("@/lib/workspace/load", () => ({ loadWorkspace: async () => state.value }));

async function render(modPath: string, props: Record<string, unknown> = {}) {
  const mod = await import(modPath);
  return renderToStaticMarkup(await mod.default(props));
}

const METHODS: string[] = [];

async function loadThroughNotion() {
  const fetchImpl = vi.fn(async (url: string, init: RequestInit) => {
    const path = new URL(String(url)).pathname;
    METHODS.push(`${String(init.method).toUpperCase()} ${path}`);
    const isClientSource = path.includes(CLIENT_REGISTER.dataSourceId);
    const body = { results: [isClientSource ? clientRow : engRow], has_more: false };
    return new Response(JSON.stringify(body), { status: 200 });
  });
  const client = createNotionClient({ fetchImpl: fetchImpl as unknown as typeof fetch, sleep: async () => {}, log: () => {} });
  const clients = await getClients(client);
  const engagements = await getEngagements(client);
  return { clients: clients.rows, engagements: engagements.rows };
}

beforeEach(() => {
  process.env.NOTION_CLIENT_WORKSPACE_TOKEN = "test-token-not-real";
  METHODS.length = 0;
});
afterEach(() => {
  delete process.env.NOTION_CLIENT_WORKSPACE_TOKEN;
  vi.restoreAllMocks();
});

const PAGES: [string, Record<string, unknown>][] = [
  ["../app/workspace/page", {}],
  ["../app/workspace/clients/page", { searchParams: Promise.resolve({}) }],
  ["../app/workspace/clients/page", { searchParams: Promise.resolve({ filter: "not-set" }) }],
  ["../app/workspace/onboarding/page", {}],
  ["../app/workspace/engagements/page", {}],
  ["../app/workspace/deadlines/page", {}],
  ["../app/workspace/missing-info/page", { searchParams: Promise.resolve({}) }],
  ["../app/workspace/clients/[id]/page", { params: Promise.resolve({ id: "client-sec-1" }) }],
];

describe("read-only data path", () => {
  it("loads both sources with read-only queries only (no write requests)", async () => {
    const { clients, engagements } = await loadThroughNotion();
    expect(clients.length).toBe(1);
    expect(engagements.length).toBe(1);
    expect(METHODS).toEqual([
      `POST /v1/data_sources/${CLIENT_REGISTER.dataSourceId}/query`,
      `POST /v1/data_sources/${ENGAGEMENTS_LOG.dataSourceId}/query`,
    ]);
    for (const m of METHODS) expect(m).not.toMatch(/PATCH|PUT|DELETE|GET/);
  });

  it("drops every excluded field before rendering", async () => {
    const { clients, engagements } = await loadThroughNotion();
    const json = JSON.stringify({ clients, engagements });
    for (const v of SECRETS) expect(json, v).not.toContain(v);
  });
});

describe("no sensitive value appears in any rendered workspace view", () => {
  it("renders every route with synthetic rows containing secrets, and leaks none", async () => {
    const { clients, engagements } = await loadThroughNotion();
    state.value = { ok: true, clients, engagements, truncated: false, today: "2026-12-14" };
    for (const [p, props] of PAGES) {
      const html = await render(p, props);
      expect(html.length).toBeGreaterThan(0);
      for (const v of SECRETS) expect(html, `${p} leaked ${v}`).not.toContain(v);
      for (const label of ["Tax No", "VAT No", "Tax Practitioner Ref", "CIPC Documents", "Registered Office", "Fee Charged", "Hours Spent", "Invoice No"]) {
        expect(html, `${p} exposed property ${label}`).not.toContain(label);
      }
      // Workspace pages never carry public analytics or the WhatsApp float.
      for (const token of ["clarity.ms", "googletagmanager", "gtag", "va.vercel-scripts", "speed-insights", "wa.me"]) {
        expect(html, `${p} leaked ${token}`).not.toContain(token);
      }
    }
  });
});
