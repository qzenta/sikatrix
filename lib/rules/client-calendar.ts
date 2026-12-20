/**
 * Client deadline calendar.
 *
 * Builds one client's SARS and CIPC deadlines from a short profile, reusing the
 * compliance calendar rules engine (EMP201, VAT201, published SARS dates) and adding
 * the dates that depend on the client's own year-end:
 *  - Provisional tax for companies and close corporations: first period ends six months
 *    into the year of assessment, second period at year-end (SARS calendar rule: a
 *    weekend or public holiday moves the date to the last business day before it).
 *  - ITR14: within 12 months after the financial year-end.
 *  - Annual financial statements: within six months after year-end (companies, NPCs
 *    and close corporations; owner's rule approved 13 Dec 2026, Client Workspace).
 *  - CIPC annual return: companies within 30 business days after the registration
 *    anniversary (Companies Regulations r30); close corporations by the end of the month
 *    after the anniversary month (Close Corporations Act s15A).
 *
 * Runs in the browser only. Nothing about the client is sent or stored.
 */

import {
  CALENDAR_WINDOW,
  FIXED_RULES,
  generateEmp201,
  generateFixed,
  generateVat,
  type Deadline,
  type RuleSource,
  type VatCategory,
  type VatMethod,
  type WindowRange,
} from "./compliance-calendar";
import { addDays, adjustDueDate, isBusinessDay } from "./public-holidays";

export type ClientEntity = "pty" | "npc" | "cc" | "trust" | "individual";

export const CLIENT_ENTITIES: { id: ClientEntity; name: string }[] = [
  { id: "pty", name: "Private company (Pty) Ltd" },
  { id: "npc", name: "Non-profit company (NPC)" },
  { id: "cc", name: "Close corporation (CC)" },
  { id: "trust", name: "Trust" },
  { id: "individual", name: "Individual or sole proprietor" },
];

export interface ClientProfile {
  entity: ClientEntity;
  /** Financial year-end month, 1 to 12. Trusts and individuals use February. */
  fyeMonth: number;
  vatCategory: VatCategory | "none";
  vatMethod: VatMethod;
  employer: boolean;
  /** Individuals only: registered as a provisional taxpayer. */
  provisional: boolean;
  /** Companies and CCs: registration date (yyyy-mm-dd), for the CIPC annual return. */
  registrationDate?: string;
}

const SARS_CALENDAR: RuleSource = {
  title: "SARS: Calendar",
  url: "https://www.sars.gov.za/individuals/i-need-help-with-my-tax/calendar/",
};
const SARS_ITR14: RuleSource = {
  title: "SARS FAQ: When must the ITR14 return be submitted to SARS?",
  url: "https://www.sars.gov.za/faq/faq-when-must-the-itr14-return-be-submitted-to-sars",
};
const COMPANIES_ACT: RuleSource = {
  title: "Companies Act 71 of 2008, section 30 (annual financial statements)",
  url: "https://www.acts.co.za/Companies_Act_2008/30_annual_financial_statements",
};
const COMPANY_ANNUAL_RETURN: RuleSource = {
  title: "Companies Regulations, 2011, regulation 30 (company annual returns)",
  url: "https://www.acts.co.za/companies-act-2008/r351_30__company_annual_returns",
};
const CC_ANNUAL_RETURN: RuleSource = {
  title: "Close Corporations Act 69 of 1984, section 15A (annual return)",
  url: "https://www.acts.co.za/close-corporations-act-1984/15a__annual_return",
};

export const COMPANY_ENTITIES: ClientEntity[] = ["pty", "npc", "cc"];
export const isCompany = (e: ClientEntity) => COMPANY_ENTITIES.includes(e);

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function lastDayOfMonth(year: number, month: number): string {
  const d = new Date(Date.UTC(year, month, 0));
  return d.toISOString().slice(0, 10);
}

function longDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

/** Add whole months to a month-end date, keeping it on the month's last day. */
function monthEndPlus(iso: string, months: number): string {
  const [y, m] = iso.split("-").map(Number);
  const t = y * 12 + (m - 1) + months;
  return lastDayOfMonth(Math.floor(t / 12), (t % 12) + 1);
}

/** The n-th business day after `iso` (the start day itself is not counted). */
export function addBusinessDays(iso: string, n: number): string {
  let d = iso;
  let count = 0;
  while (count < n) {
    d = addDays(d, 1);
    if (isBusinessDay(d)) count++;
  }
  return d;
}

function inWindow(date: string, w: WindowRange): boolean {
  return date >= w.from && date <= w.to;
}

/** Year-ends whose deadlines can fall inside the window. */
export function yearEnds(fyeMonth: number, w: WindowRange): string[] {
  const fromY = Number(w.from.slice(0, 4)) - 2;
  const toY = Number(w.to.slice(0, 4)) + 1;
  const out: string[] = [];
  for (let y = fromY; y <= toY; y++) out.push(lastDayOfMonth(y, fyeMonth));
  return out;
}

function make(
  id: string,
  nominal: string,
  title: string,
  category: Deadline["category"],
  description: string,
  source: RuleSource,
  rule: string
): Deadline {
  const adj = adjustDueDate(nominal, "preceding");
  return {
    id,
    ruleId: id.split(":")[0],
    date: adj.date,
    nominal: adj.nominal,
    adjusted: adj.adjusted,
    adjustmentReason: adj.reason,
    title,
    category,
    description,
    indicative: false,
    source,
    rule,
  };
}

function yearEndDeadlines(p: ClientProfile, w: WindowRange): Deadline[] {
  const out: Deadline[] = [];
  for (const fye of yearEnds(p.fyeMonth, w)) {
    const label = longDate(fye);
    out.push(
      make(
        `provisional-p1:${fye}`,
        monthEndPlus(fye, -6),
        "Provisional tax: first period (IRP6)",
        "Provisional Tax",
        `First provisional payment for the year ending ${label}.`,
        SARS_CALENDAR,
        "Six months into the year of assessment, or the last business day before it"
      ),
      make(
        `provisional-p2:${fye}`,
        fye,
        "Provisional tax: second period (IRP6)",
        "Provisional Tax",
        `Second provisional payment for the year ending ${label}.`,
        SARS_CALENDAR,
        "Last day of the year of assessment, or the last business day before it"
      ),
      make(
        `afs:${fye}`,
        monthEndPlus(fye, 6),
        "Annual financial statements",
        "CIPC",
        `Financial statements for the year ending ${label}, within six months after year-end.`,
        COMPANIES_ACT,
        "Within six months after the financial year-end"
      ),
      make(
        `itr14:${fye}`,
        monthEndPlus(fye, 12),
        "ITR14 company income tax return",
        "Income Tax",
        `Return for the year ending ${label}.${p.entity === "npc" ? " An NPC approved as a public benefit organisation files an IT12EI instead." : ""}`,
        SARS_ITR14,
        "Within 12 months after the financial year-end, or the last business day before it"
      )
    );
  }
  return out;
}

function cipcAnnualReturns(registration: string, isCc: boolean, w: WindowRange): Deadline[] {
  const out: Deadline[] = [];
  const md = registration.slice(4);
  const regYear = Number(registration.slice(0, 4));
  const fromY = Number(w.from.slice(0, 4));
  const toY = Number(w.to.slice(0, 4));
  for (let y = fromY - 1; y <= toY; y++) {
    if (y <= regYear) continue;
    const anniversary = md === "-02-29" && !isLeap(y) ? `${y}-02-28` : `${y}${md}`;
    if (isCc) {
      const nominal = monthEndPlus(lastDayOfMonth(y, Number(anniversary.slice(5, 7))), 1);
      const adj = adjustDueDate(nominal, "preceding");
      out.push({
        id: `cipc-annual-return:${y}`,
        ruleId: "cipc-annual-return",
        date: adj.date,
        nominal,
        adjusted: adj.adjusted,
        adjustmentReason: adj.reason,
        title: "CIPC annual return (close corporation)",
        category: "CIPC",
        description: `Registration anniversary ${longDate(anniversary)}. A close corporation files by the end of the month after its anniversary month.`,
        indicative: false,
        source: CC_ANNUAL_RETURN,
        rule: "By the end of the month after the anniversary month",
      });
      continue;
    }
    const due = addBusinessDays(anniversary, 30);
    out.push({
      id: `cipc-annual-return:${y}`,
      ruleId: "cipc-annual-return",
      date: due,
      nominal: due,
      adjusted: false,
      adjustmentReason: "",
      title: "CIPC annual return",
      category: "CIPC",
      description: `Registration anniversary ${longDate(anniversary)}. File within 30 business days after it.`,
      indicative: false,
      source: COMPANY_ANNUAL_RETURN,
      rule: "Within 30 business days after the registration anniversary",
    });
  }
  return out;
}

function isLeap(y: number): boolean {
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
}

/** Published SARS and Compensation Fund dates that apply to this client. */
function fixedFor(p: ClientProfile, w: WindowRange): Deadline[] {
  const wanted = new Set<string>();
  for (const r of FIXED_RULES) {
    const id = r.id;
    if (p.employer && (id.startsWith("emp501") || id.startsWith("coida"))) wanted.add(id);
    if (p.entity === "trust" && (id.startsWith("trusts-open") || id.startsWith("itr12-provisional") || id.startsWith("provisional-p"))) wanted.add(id);
    if (p.entity === "individual") {
      if (p.provisional && (id.startsWith("itr12-provisional") || id.startsWith("provisional-p"))) wanted.add(id);
      if (!p.provisional && id.startsWith("itr12-nonprov")) wanted.add(id);
    }
  }
  return generateFixed(w).filter((d) => wanted.has(d.ruleId));
}

export function generateClientDeadlines(p: ClientProfile, w: WindowRange = CALENDAR_WINDOW): Deadline[] {
  const list: Deadline[] = [];
  if (p.employer) list.push(...generateEmp201(w));
  if (p.vatCategory !== "none") list.push(...generateVat(p.vatCategory, p.vatMethod, w));
  list.push(...fixedFor(p, w));
  if (isCompany(p.entity)) {
    list.push(...yearEndDeadlines(p, w));
    if (p.registrationDate && /^\d{4}-\d{2}-\d{2}$/.test(p.registrationDate)) {
      list.push(...cipcAnnualReturns(p.registrationDate, p.entity === "cc", w));
    }
  }
  return list
    .filter((d) => inWindow(d.date, w))
    .sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title));
}
