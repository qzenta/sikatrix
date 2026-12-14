// Server-only SANITISED data layer for the staff workspace (PR B3), on top of lib/workspace/notion.ts.
// Nothing imports this module yet (B4 will).
//
// Rules enforced here and covered by tests/workspace-data.test.ts:
//  - Reads only through queryDataSource on the Client Register and Engagements Log data sources.
//  - Output objects are built field by field from an allowlist. Notion objects are never spread,
//    and no property outside the allowlist is ever read, except the VAT No property, which is read
//    only to compute the boolean vatRegistered (the number itself is never returned).
//  - Missing or wrong-typed properties become null (or [] for lists, false for booleans); never throw.
//  - No caching of any kind, no browser storage, and no logging of row content.

import { CLIENT_REGISTER, ENGAGEMENTS_LOG, createNotionClient, type NotionClient } from "./notion";

if (typeof window !== "undefined") {
  throw new Error("lib/workspace/data is server-only and must not be imported into client code");
}

export type WorkspaceClient = {
  id: string | null;
  name: string | null;
  entityType: string | null;
  status: string | null;
  onboardingStage: string | null;
  fye: string | null;
  services: string[];
  platform: string | null;
  industry: string | null;
  onboardingDate: string | null;
  welcomeSent: boolean;
  engagementSent: boolean;
  clientReminders: boolean;
  shareCertIssued: boolean;
  regNo: string | null;
  contactName: string | null;
  email: string | null;
  phone: string | null;
  vatRegistered: boolean;
  engagementIds: string[];
};

export type WorkspaceEngagement = {
  id: string | null;
  taskName: string | null;
  clientIds: string[];
  status: string | null;
  serviceType: string | null;
  periodCovered: string | null;
  dateCompleted: string | null;
  invoiceStatus: string | null;
};

export type Rows<T> = { rows: T[]; truncated: boolean };

/** Exact output keys, exported so tests and B4 can assert the contract. */
export const CLIENT_FIELDS = [
  "id", "name", "entityType", "status", "onboardingStage", "fye", "services", "platform", "industry",
  "onboardingDate", "welcomeSent", "engagementSent", "clientReminders", "shareCertIssued", "regNo",
  "contactName", "email", "phone", "vatRegistered", "engagementIds",
] as const;

export const ENGAGEMENT_FIELDS = [
  "id", "taskName", "clientIds", "status", "serviceType", "periodCovered", "dateCompleted", "invoiceStatus",
] as const;

// ---- tolerant property readers (never throw) ----
type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);

function prop(row: Obj, ...names: string[]): Obj | null {
  const props = row.properties;
  if (!isObj(props)) return null;
  for (const n of names) {
    const p = props[n];
    if (isObj(p)) return p;
  }
  return null;
}

function richText(v: unknown): string | null {
  if (!Array.isArray(v)) return null;
  const s = v.map((t) => (isObj(t) && typeof t.plain_text === "string" ? t.plain_text : "")).join("").trim();
  return s ? s : null;
}

function clean(s: unknown): string | null {
  return typeof s === "string" && s.trim() ? s.trim() : null;
}

function text(p: Obj | null): string | null {
  if (!p) return null;
  switch (p.type) {
    case "title": return richText(p.title);
    case "rich_text": return richText(p.rich_text);
    case "select": return isObj(p.select) ? clean(p.select.name) : null;
    case "status": return isObj(p.status) ? clean(p.status.name) : null;
    case "email": return clean(p.email);
    case "phone_number": return clean(p.phone_number);
    case "url": return clean(p.url);
    case "number": return typeof p.number === "number" && Number.isFinite(p.number) ? String(p.number) : null;
    case "people":
      return Array.isArray(p.people)
        ? clean(p.people.map((u) => (isObj(u) && typeof u.name === "string" ? u.name : "")).filter(Boolean).join(", "))
        : null;
    case "formula": {
      const f = p.formula;
      return isObj(f) && f.type === "string" ? clean(f.string) : null;
    }
    default: return null;
  }
}

function list(p: Obj | null): string[] {
  if (!p) return [];
  if (p.type === "multi_select" && Array.isArray(p.multi_select)) {
    return p.multi_select.flatMap((o) => (isObj(o) ? [clean(o.name)] : [])).filter((s): s is string => s !== null);
  }
  const single = text(p);
  return single ? [single] : [];
}

function relationIds(p: Obj | null): string[] {
  if (!p || p.type !== "relation" || !Array.isArray(p.relation)) return [];
  return p.relation.flatMap((r) => (isObj(r) && typeof r.id === "string" ? [r.id] : []));
}

function isoDate(p: Obj | null): string | null {
  if (!p) return null;
  let d: unknown = null;
  if (p.type === "date" && isObj(p.date)) d = p.date.start;
  else if (p.type === "formula" && isObj(p.formula) && isObj(p.formula.date)) d = p.formula.date.start;
  return typeof d === "string" && /^\d{4}-\d{2}-\d{2}/.test(d) ? d.slice(0, 10) : null;
}

function checkbox(p: Obj | null): boolean {
  return !!p && p.type === "checkbox" && p.checkbox === true;
}

// ---- mappers: explicit, field by field ----
function mapClient(row: Obj): WorkspaceClient {
  return {
    id: typeof row.id === "string" ? row.id : null,
    name: text(prop(row, "Client Name")),
    entityType: text(prop(row, "Entity Type")),
    status: text(prop(row, "Status")),
    onboardingStage: text(prop(row, "Onboarding Stage")),
    fye: text(prop(row, "FYE")),
    services: list(prop(row, "Services")),
    platform: text(prop(row, "Platform")),
    industry: text(prop(row, "Industry")),
    onboardingDate: isoDate(prop(row, "Onboarding Date")),
    welcomeSent: checkbox(prop(row, "Welcome Sent")),
    engagementSent: checkbox(prop(row, "Engagement Sent")),
    clientReminders: checkbox(prop(row, "Client Reminders")),
    shareCertIssued: checkbox(prop(row, "Share Cert Issued")),
    regNo: text(prop(row, "Reg No.", "Reg No")),
    contactName: text(prop(row, "Contact")),
    email: text(prop(row, "Email")),
    phone: text(prop(row, "Phone")),
    // The VAT number is read only to decide this boolean and is never returned.
    vatRegistered: text(prop(row, "VAT No")) !== null,
    engagementIds: relationIds(prop(row, "Engagements Log", "Engagements")),
  };
}

function mapEngagement(row: Obj): WorkspaceEngagement {
  return {
    id: typeof row.id === "string" ? row.id : null,
    taskName: text(prop(row, "Task Name")),
    clientIds: relationIds(prop(row, "Client")),
    status: text(prop(row, "Status")),
    serviceType: text(prop(row, "Service Type")),
    periodCovered: text(prop(row, "Period Covered")),
    dateCompleted: isoDate(prop(row, "Date Completed")),
    invoiceStatus: text(prop(row, "Invoice Status")),
  };
}

type Reader = Pick<NotionClient, "queryDataSource">;

export async function getClients(client: Reader = createNotionClient()): Promise<Rows<WorkspaceClient>> {
  const { results, truncated } = await client.queryDataSource(CLIENT_REGISTER.dataSourceId);
  return { rows: results.filter(isObj).map(mapClient), truncated };
}

export async function getEngagements(client: Reader = createNotionClient()): Promise<Rows<WorkspaceEngagement>> {
  const { results, truncated } = await client.queryDataSource(ENGAGEMENTS_LOG.dataSourceId);
  return { rows: results.filter(isObj).map(mapEngagement), truncated };
}
