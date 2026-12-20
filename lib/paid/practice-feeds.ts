import { VAT_CATEGORIES, type VatCategory, type VatMethod, CALENDAR_WINDOW } from "@/lib/rules/compliance-calendar";
import { CLIENT_ENTITIES, generateClientDeadlines, isCompany, type ClientEntity, type ClientProfile } from "@/lib/rules/client-calendar";
import { buildIcs } from "@/lib/ics";

/**
 * Practice Deadline Feeds: one subscribed calendar per firm covering its client list.
 * Data rule (SIK-GOV-2026-12-20-01 R3): only a firm-chosen code per client plus entity
 * type, year-end month, VAT category and method, employer and provisional flags and the
 * registration date. No client names, tax numbers or contact details.
 */

export const FEED_TIERS: Record<string, number> = { "25": 25, "100": 100 };
export const LABEL_RE = /^[A-Za-z0-9-]{1,12}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export interface FeedClient {
  label: string;
  profile: ClientProfile;
}

const ENTITY_IDS = CLIENT_ENTITIES.map((e) => e.id);
const VAT_IDS = VAT_CATEGORIES.map((c) => c.id);

function compactDate(iso?: string): string {
  return iso ? iso.replace(/-/g, "") : "";
}
function expandDate(s: string): string | undefined {
  return s ? `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}` : undefined;
}

export function validateClient(c: FeedClient): string | null {
  const p = c.profile;
  if (!LABEL_RE.test(c.label)) return `Client code "${c.label}" must be 1 to 12 letters, digits or hyphens. Use a code, not the client's name.`;
  if (!ENTITY_IDS.includes(p.entity)) return `Client ${c.label}: unknown entity type.`;
  if (!Number.isInteger(p.fyeMonth) || p.fyeMonth < 1 || p.fyeMonth > 12) return `Client ${c.label}: year-end month must be 1 to 12.`;
  if (p.vatCategory !== "none" && !VAT_IDS.includes(p.vatCategory)) return `Client ${c.label}: unknown VAT category.`;
  if (p.vatMethod !== "efiling" && p.vatMethod !== "manual") return `Client ${c.label}: VAT method must be efiling or manual.`;
  if (p.registrationDate && (!DATE_RE.test(p.registrationDate) || !isCompany(p.entity))) {
    return `Client ${c.label}: registration date must be yyyy-mm-dd and only for a company or CC.`;
  }
  return null;
}

/** Encode a client list for the access key: code~entity~fye~vat~method~emp~prov~reg, joined by ";". */
export function encodeClients(clients: FeedClient[]): string {
  return clients
    .map(({ label, profile: p }) =>
      [label, p.entity, p.fyeMonth, p.vatCategory, p.vatMethod === "manual" ? "m" : "e", p.employer ? 1 : 0, p.provisional ? 1 : 0, compactDate(p.registrationDate)].join("~")
    )
    .join(";");
}

export function decodeClients(s: string): FeedClient[] {
  if (!s) return [];
  return s.split(";").map((row) => {
    const [label, entity, fye, vat, method, emp, prov, reg] = row.split("~");
    const client: FeedClient = {
      label,
      profile: {
        entity: entity as ClientEntity,
        fyeMonth: Number(fye),
        vatCategory: vat as VatCategory | "none",
        vatMethod: (method === "m" ? "manual" : "efiling") as VatMethod,
        employer: emp === "1",
        provisional: prov === "1",
        registrationDate: expandDate(reg ?? ""),
      },
    };
    const err = validateClient(client);
    if (err) throw new Error(err);
    return client;
  });
}

const yes = (v: string) => /^(y|yes|1|true)$/i.test(v.trim());

/**
 * Parse the staff CSV. Header: code,entity,fye_month,vat_category,vat_method,employer,provisional,registration_date
 * entity: pty, npc, cc, trust or individual. vat_category: A, B, C, D, micro4 or none.
 */
export function parseClientCsv(text: string, tier: string): { clients: FeedClient[]; errors: string[] } {
  const errors: string[] = [];
  const clients: FeedClient[] = [];
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (!lines.length) return { clients, errors: ["Paste at least one client row."] };
  const start = /^code\s*,/i.test(lines[0]) ? 1 : 0;
  const seen = new Set<string>();
  for (let i = start; i < lines.length; i++) {
    const cells = lines[i].split(",").map((c) => c.trim());
    const [label = "", entity = "", fye = "", vat = "none", method = "efiling", emp = "no", prov = "no", reg = ""] = cells;
    const client: FeedClient = {
      label,
      profile: {
        entity: entity.toLowerCase() as ClientEntity,
        fyeMonth: Number(fye),
        vatCategory: (vat.toLowerCase() === "none" || !vat ? "none" : vat === "micro4" ? "micro4" : vat.toUpperCase()) as VatCategory | "none",
        vatMethod: (method.toLowerCase() === "manual" ? "manual" : "efiling") as VatMethod,
        employer: yes(emp),
        provisional: yes(prov),
        registrationDate: reg || undefined,
      },
    };
    const err = validateClient(client);
    if (err) errors.push(`Row ${i + 1}: ${err}`);
    else if (seen.has(label.toUpperCase())) errors.push(`Row ${i + 1}: client code ${label} is used twice.`);
    else {
      seen.add(label.toUpperCase());
      clients.push(client);
    }
  }
  const max = FEED_TIERS[tier];
  if (!max) errors.push("Tier must be 25 or 100 clients.");
  else if (clients.length > max) errors.push(`The ${tier}-client tier allows ${max} clients; the list has ${clients.length}.`);
  return { clients, errors };
}

/** Build the firm's calendar from today to the end of the rules window. */
export function buildPracticeFeed(firm: string, clients: FeedClient[], today: string, stamp: Date = new Date()): string {
  const window = { from: today, to: CALENDAR_WINDOW.to };
  const events = clients.flatMap(({ label, profile }) =>
    generateClientDeadlines(profile, window)
      .filter((d) => d.date >= today)
      .map((d) => ({
        uid: `${label}-${d.id}@practice-feeds.sikatrix.com`,
        date: d.date,
        summary: `[${label}] ${d.title}`,
        description: `${d.description} Rule: ${d.rule}.${d.adjusted ? ` Moved from ${d.nominal} because it falls on ${d.adjustmentReason}.` : ""} Source: ${d.source.title} ${d.source.url}. Check every date against SARS or CIPC before you rely on it.`,
        url: d.source.url,
        alarmDaysBefore: 7,
      }))
  );
  events.sort((a, b) => (a.date === b.date ? a.summary.localeCompare(b.summary) : a.date.localeCompare(b.date)));
  return buildIcs(`${firm}: client SARS and CIPC deadlines (Sikatrix)`, events, stamp);
}
