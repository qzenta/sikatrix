// Pure business rules for the staff workspace (PR B4): deadlines, missing info, onboarding, summary.
// No I/O, no clock access (callers pass `today` as an ISO date), no Notion access.
// Dates are ISO yyyy-mm-dd, handled in UTC. Weekend and public-holiday shifts reuse the
// reviewed holiday table in lib/rules/public-holidays.ts (2026 to 2028, incl. Sunday-to-Monday rules).

import { adjustDueDate } from "../rules/public-holidays";
import type { WorkspaceClient, WorkspaceEngagement } from "./data";

// ---------- small helpers ----------
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`;

/** Last day of month `month` (1-12) in `year`; month may overflow (13 = Jan next year). */
export function lastDayOfMonth(year: number, month: number): string {
  return new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10);
}

/** Month number 1-12 from "February", "Feb", "feb." etc; null if not recognised. */
export function parseFye(fye: string | null | undefined): number | null {
  if (!fye) return null;
  const idx = MONTHS.indexOf(fye.trim().slice(0, 3).toLowerCase());
  return idx === -1 ? null : idx + 1;
}

export function daysBetween(fromIso: string, toIso: string): number {
  return Math.round((Date.parse(toIso + "T00:00:00Z") - Date.parse(fromIso + "T00:00:00Z")) / 86_400_000);
}

const has = (s: string | null | undefined) => typeof s === "string" && s.trim() !== "";
const eq = (a: string | null | undefined, b: string) => (a ?? "").trim().toLowerCase() === b.toLowerCase();

// ---------- entity types and services ----------
export type EntityKind = "pty" | "cc" | "npc" | "trust" | "individual" | "sole" | "other" | "unset";

export function entityKind(entityType: string | null): EntityKind {
  if (!has(entityType)) return "unset";
  const t = entityType!.toLowerCase();
  if (/trust/.test(t)) return "trust";
  if (/individual/.test(t)) return "individual";
  if (/sole/.test(t)) return "sole";
  if (/ngo|npc|non.?profit/.test(t)) return "npc";
  if (/pty|proprietary/.test(t)) return "pty";
  if (/^cc$|close corp/.test(t.trim())) return "cc";
  return "other";
}

const isPersonal = (c: Pick<WorkspaceClient, "entityType">) => ["individual", "sole"].includes(entityKind(c.entityType));

export type ServiceKey = "AFS" | "Tax" | "Payroll";
const SERVICE_PATTERNS: Record<ServiceKey, RegExp> = {
  AFS: /\bafs\b|annual financial/i,
  Tax: /^tax\b|\btax\b|itr\s?14|itr\s?12/i,
  Payroll: /payroll|emp\s?201/i,
};

export function hasService(c: Pick<WorkspaceClient, "services">, key: ServiceKey): boolean {
  return c.services.some((s) => SERVICE_PATTERNS[key].test(s));
}

export const isActive = (c: Pick<WorkspaceClient, "status">) => eq(c.status, "Active");
export const isProspect = (c: Pick<WorkspaceClient, "status">) => eq(c.status, "Prospect");
export const isStatusNotSet = (c: Pick<WorkspaceClient, "status">) => !has(c.status);
export const isOpenEngagement = (e: Pick<WorkspaceEngagement, "status">) => !eq(e.status, "Completed");

// ---------- deadlines ----------
export type DeadlineKind = "AFS" | "ITR14" | "EMP201";
export type DeadlineStatus = "overdue" | "due-soon" | "upcoming";

export type Deadline = {
  kind: DeadlineKind;
  clientId: string | null;
  clientName: string | null;
  /** Business-day-adjusted due date. */
  due: string;
  /** Date before any weekend / holiday shift. */
  nominal: string;
  shifted: boolean;
  shiftReason: string;
  /** Year end for AFS/ITR14, payroll month (yyyy-mm) for EMP201. */
  period: string;
  periodLabel: string;
  daysUntil: number;
  status: DeadlineStatus;
};

export const DUE_SOON_DAYS = 30;

function classify(due: string, today: string): { daysUntil: number; status: DeadlineStatus } {
  const daysUntil = daysBetween(today, due);
  return { daysUntil, status: daysUntil < 0 ? "overdue" : daysUntil <= DUE_SOON_DAYS ? "due-soon" : "upcoming" };
}

function build(
  kind: DeadlineKind, c: WorkspaceClient, nominal: string, period: string, periodLabel: string, today: string
): Deadline {
  const adj = adjustDueDate(nominal, "preceding"); // weekend / public holiday: business day BEFORE
  return {
    kind, clientId: c.id, clientName: c.name, due: adj.date, nominal, shifted: adj.adjusted, shiftReason: adj.reason,
    period, periodLabel, ...classify(adj.date, today),
  };
}

/** Does a Completed engagement for this client cover this service and year end? */
export function isCompleted(
  engagements: WorkspaceEngagement[], clientId: string | null, kind: "AFS" | "ITR14", yearEnd: string
): boolean {
  if (!clientId) return false;
  const typeRe = kind === "AFS" ? SERVICE_PATTERNS.AFS : /itr\s?14|income tax|tax return|\btax\b/i;
  const year = yearEnd.slice(0, 4);
  const monthIdx = Number(yearEnd.slice(5, 7)) - 1;
  return engagements.some((e) => {
    if (!eq(e.status, "Completed") || !e.clientIds.includes(clientId)) return false;
    if (!has(e.serviceType) || !typeRe.test(e.serviceType!)) return false;
    const p = e.periodCovered ?? "";
    if (!p.includes(year)) return false;
    const named = MONTHS.filter((m) => new RegExp(`\\b${m}`, "i").test(p));
    return named.length === 0 || named.includes(MONTHS[monthIdx]);
  });
}

/**
 * Year ends considered per client: the most recent one on or before `today` and the next one after it.
 * Older year ends are not resurfaced, so unlogged history does not stay "overdue" forever.
 */
export function relevantYearEnds(fyeMonth: number, today: string): string[] {
  const y = Number(today.slice(0, 4));
  const candidates = [y - 1, y, y + 1].map((yy) => lastDayOfMonth(yy, fyeMonth));
  const past = candidates.filter((d) => d <= today).sort().at(-1)!;
  const next = candidates.filter((d) => d > today).sort()[0];
  return [past, next];
}

/** EMP201: 7th of the month after each payroll month. Returns the first two due on or after today. */
export function emp201Deadlines(c: WorkspaceClient, today: string): Deadline[] {
  const out: Deadline[] = [];
  const y = Number(today.slice(0, 4));
  const m = Number(today.slice(5, 7));
  for (let i = -1; i <= 3 && out.length < 2; i++) {
    // payroll month = month index (m - 1 + i); due on the 7th of the following month
    const payroll = new Date(Date.UTC(y, m - 1 + i, 1));
    const due = new Date(Date.UTC(y, m + i, 7));
    const pm = `${payroll.getUTCFullYear()}-${pad(payroll.getUTCMonth() + 1)}`;
    const d = build("EMP201", c, iso(due.getUTCFullYear(), due.getUTCMonth() + 1, 7), pm,
      `${MONTH_NAMES[payroll.getUTCMonth()]} ${payroll.getUTCFullYear()} payroll`, today);
    if (d.due >= today) out.push(d);
  }
  return out;
}

export function clientDeadlines(c: WorkspaceClient, engagements: WorkspaceEngagement[], today: string): Deadline[] {
  if (!isActive(c)) return [];
  const out: Deadline[] = [];
  const kind = entityKind(c.entityType);
  const fye = parseFye(c.fye);

  if (fye !== null) {
    for (const ye of relevantYearEnds(fye, today)) {
      const yeY = Number(ye.slice(0, 4));
      const label = `Year end ${ye}`;
      if (["pty", "cc", "npc"].includes(kind) && hasService(c, "AFS") && !isCompleted(engagements, c.id, "AFS", ye)) {
        out.push(build("AFS", c, lastDayOfMonth(yeY, fye + 6), ye, label, today));
      }
      if (["pty", "cc"].includes(kind) && hasService(c, "Tax") && !isCompleted(engagements, c.id, "ITR14", ye)) {
        out.push(build("ITR14", c, lastDayOfMonth(yeY, fye + 12), ye, label, today));
      }
    }
  }
  if (hasService(c, "Payroll")) out.push(...emp201Deadlines(c, today));
  return out;
}

const KIND_ORDER: Record<DeadlineKind, number> = { AFS: 0, ITR14: 1, EMP201: 2 };

/** All computed deadlines for Active clients. Overdue first, then by due date. */
export function computeDeadlines(clients: WorkspaceClient[], engagements: WorkspaceEngagement[], today: string): Deadline[] {
  return clients
    .flatMap((c) => clientDeadlines(c, engagements, today))
    .sort((a, b) => {
      const ao = a.status === "overdue" ? 0 : 1;
      const bo = b.status === "overdue" ? 0 : 1;
      return ao - bo || a.due.localeCompare(b.due) || KIND_ORDER[a.kind] - KIND_ORDER[b.kind] || (a.clientName ?? "").localeCompare(b.clientName ?? "");
    });
}

export const VAT_NOTE = "VAT category not recorded; dates not calculated";

/** VAT201: no category in the register, so no dates; just the VAT-registered Active clients. */
export function vatClients(clients: WorkspaceClient[]): WorkspaceClient[] {
  return clients.filter((c) => isActive(c) && c.vatRegistered).sort((a, b) => (a.name ?? "").localeCompare(b.name ?? ""));
}

// ---------- missing info ----------
export const MISSING_ITEMS = ["Reg No", "Contact", "Email", "Phone", "FYE", "Entity Type", "Services"] as const;
export type MissingItem = (typeof MISSING_ITEMS)[number];

export function missingItems(c: WorkspaceClient): MissingItem[] {
  const out: MissingItem[] = [];
  const personal = isPersonal(c);
  if (!personal && !has(c.regNo)) out.push("Reg No");
  if (!has(c.contactName)) out.push("Contact");
  if (!has(c.email)) out.push("Email");
  if (!has(c.phone)) out.push("Phone");
  if (!personal && (hasService(c, "AFS") || hasService(c, "Tax")) && parseFye(c.fye) === null) out.push("FYE");
  if (!has(c.entityType)) out.push("Entity Type");
  if (c.services.length === 0) out.push("Services");
  return out;
}

export type MissingRow = { client: WorkspaceClient; missing: MissingItem[] };

/** Active or Prospect clients with at least one missing item, optionally filtered by one item. */
export function missingInfoRows(clients: WorkspaceClient[], item?: MissingItem | null): MissingRow[] {
  return clients
    .filter((c) => isActive(c) || isProspect(c))
    .map((client) => ({ client, missing: missingItems(client) }))
    .filter((r) => r.missing.length > 0 && (!item || r.missing.includes(item)))
    .sort((a, b) => (a.client.name ?? "").localeCompare(b.client.name ?? ""));
}

// ---------- onboarding ----------
export const ONBOARDING_STAGES = [
  "Enquiry", "Information Collection", "Welcome Communication", "Engagement Preparation", "Engagement Sent", "Onboarding Complete",
] as const;
export const NOT_SET = "Not set";

export type OnboardingGroup = { stage: string; clients: WorkspaceClient[] };

/** Group by stored Onboarding Stage only. Status is never derived or altered. */
export function onboardingGroups(clients: WorkspaceClient[]): OnboardingGroup[] {
  const sorted = [...clients].sort((a, b) => (a.name ?? "").localeCompare(b.name ?? ""));
  const known = ONBOARDING_STAGES.map((stage) => ({ stage: stage as string, clients: sorted.filter((c) => eq(c.onboardingStage, stage)) }));
  const unknownLabels = [...new Set(sorted.filter((c) => has(c.onboardingStage) && !ONBOARDING_STAGES.some((s) => eq(c.onboardingStage, s))).map((c) => c.onboardingStage!.trim()))];
  const other = unknownLabels.map((stage) => ({ stage, clients: sorted.filter((c) => c.onboardingStage?.trim() === stage) }));
  const unset = { stage: NOT_SET, clients: sorted.filter((c) => !has(c.onboardingStage)) };
  return [...known, ...other, unset];
}

// ---------- clients view ----------
export type ClientFilter = "all" | "active" | "not-set" | "service" | "missing-reg";
export const CLIENT_FILTERS: { key: ClientFilter; label: string }[] = [
  { key: "all", label: "All Clients" },
  { key: "active", label: "Active Clients" },
  { key: "not-set", label: "Status not set" },
  { key: "service", label: "By Service Type" },
  { key: "missing-reg", label: "Missing Reg No" },
];

export function filterClients(
  clients: WorkspaceClient[], opts: { filter?: ClientFilter; service?: string | null; q?: string | null }
): WorkspaceClient[] {
  const q = (opts.q ?? "").trim().toLowerCase();
  return clients
    .filter((c) => {
      switch (opts.filter ?? "all") {
        case "active": return isActive(c);
        case "not-set": return isStatusNotSet(c);
        case "service": return !has(opts.service) || c.services.some((s) => eq(s, opts.service!));
        case "missing-reg": return !isPersonal(c) && !has(c.regNo);
        default: return true;
      }
    })
    .filter((c) => !q || (c.name ?? "").toLowerCase().includes(q))
    .sort((a, b) => (a.name ?? "").localeCompare(b.name ?? ""));
}

export function allServices(clients: WorkspaceClient[]): string[] {
  return [...new Set(clients.flatMap((c) => c.services))].sort((a, b) => a.localeCompare(b));
}

// ---------- engagements view ----------
export type OpenEngagementRow = { engagement: WorkspaceEngagement; clientName: string | null };

/** Every engagement whose status is not Completed (In Progress, On Hold, blank). */
export function openEngagements(engagements: WorkspaceEngagement[], clients: WorkspaceClient[]): OpenEngagementRow[] {
  const names = new Map(clients.map((c) => [c.id, c.name]));
  return engagements
    .filter(isOpenEngagement)
    .map((engagement) => ({ engagement, clientName: engagement.clientIds.map((id) => names.get(id)).find(has) ?? null }))
    .sort((a, b) => (a.clientName ?? "~").localeCompare(b.clientName ?? "~") || (a.engagement.taskName ?? "").localeCompare(b.engagement.taskName ?? ""));
}

// ---------- summary (counts only, no money) ----------
export type Summary = {
  activeClients: number;
  prospects: number;
  statusNotSet: number;
  openEngagements: number;
  deadlinesOverdueOrSoon: number;
  clientsMissingInfo: number;
};

export function summarize(clients: WorkspaceClient[], engagements: WorkspaceEngagement[], today: string): Summary {
  const deadlines = computeDeadlines(clients, engagements, today);
  return {
    activeClients: clients.filter(isActive).length,
    prospects: clients.filter(isProspect).length,
    statusNotSet: clients.filter(isStatusNotSet).length,
    openEngagements: engagements.filter(isOpenEngagement).length,
    deadlinesOverdueOrSoon: deadlines.filter((d) => d.status !== "upcoming").length,
    clientsMissingInfo: missingInfoRows(clients).length,
  };
}

/** Today's date in South Africa (Africa/Johannesburg) as yyyy-mm-dd. */
export function todayInSA(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Johannesburg", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}
