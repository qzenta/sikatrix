/*
 * The published prices, in one place. The pricing page, the price builder, the
 * homepage teaser and the structured data all read them from here.
 *
 * Every figure is a starting price ("from"), without VAT, because Sikatrix is not
 * VAT registered. Changing one, or giving a figure to something now marked as
 * quoted, is the business owner's decision (SIK-GOV-2026-12-14-01, section 4.3).
 */
export const PRICES = {
  statements: 2500, // per set
  bookkeeping: 1800, // a month, up to 100 transactions a month
  payrollPerEmployee: 85, // per employee per month, a minimum monthly fee applies
  itr12: 950, // per return
  itr12Crypto: 2500, // per return
  trustItr12t: 3500, // per return
  secretarial: 1200, // a year
  cloudSetup: 3500, // once-off
  hourly: 950, // advice, SARS audits and objections only
} as const;

/** R2,500. Written out by hand so the server and every browser agree. */
export const rand = (amount: number) => `R${String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;

export const SERVICE_IDS = ["bookkeeping", "payroll", "statements", "tax", "secretarial", "cloud"] as const;
export type ServiceId = (typeof SERVICE_IDS)[number];
export type Rhythm = "month" | "year" | "once";

export type PricedService = {
  id: ServiceId;
  name: string;
  from: number;
  period: string;
  rhythm: Rhythm;
  desc: string;
  includes: string[];
  note: string;
  tiers?: { label: string; price: number }[];
  /** The matching choice in the contact form's service list. */
  contactService: string;
};

export const PRICED_SERVICES: PricedService[] = [
  {
    id: "bookkeeping",
    name: "Monthly bookkeeping",
    from: PRICES.bookkeeping,
    period: "a month",
    rhythm: "month",
    desc: "Cloud bookkeeping that keeps your books up to date every month, without the overhead of an in-house bookkeeper.",
    includes: [
      "Bank reconciliation and transaction coding",
      "Accounts payable and receivable tracking",
      "Monthly management report",
      "VAT return preparation and submission",
    ],
    note: "Based on up to 100 transactions a month. Multi-entity and high-volume rates available.",
    contactService: "Bookkeeping",
  },
  {
    id: "payroll",
    name: "Payroll",
    from: PRICES.payrollPerEmployee,
    period: "per employee a month",
    rhythm: "month",
    desc: "Fully managed payroll. We handle the calculations, submissions and compliance, so your team is paid accurately and on time.",
    includes: [
      "Monthly payslips (SimplePay or Sage)",
      "PAYE, UIF and SDL calculations",
      "EMP201 submission to SARS",
      "IRP5 and IT3(a) certificates at year-end",
    ],
    note: "A minimum monthly fee applies. The annual EMP501 reconciliation is billed separately.",
    contactService: "Payroll",
  },
  {
    id: "statements",
    name: "Annual financial statements",
    from: PRICES.statements,
    period: "per set",
    rhythm: "year",
    desc: "Compiled or reviewed financial statements prepared in accordance with IFRS for SMEs.",
    includes: [
      "Income statement and balance sheet",
      "Notes to the financial statements",
      "Director or member sign-off pack",
      "Submission-ready AFS for CIPC or lenders",
    ],
    note: "The price varies by entity type (sole proprietor, CC or Pty Ltd) and transaction volume.",
    contactService: "Annual Financial Statements",
  },
  {
    id: "tax",
    name: "Tax returns",
    from: PRICES.itr12,
    period: "per return",
    rhythm: "year",
    desc: "Accurate, on-time SARS submissions for individuals, trusts and companies.",
    includes: [
      "ITR12 (individual or sole proprietor)",
      "ITR14 (company)",
      "IRP6 provisional tax (twice a year)",
      "SARS correspondence handled on your behalf",
    ],
    note: "Starting prices per return. Company (ITR14) and provisional tax (IRP6) are quoted on assessment.",
    tiers: [
      { label: "Standard ITR12", price: PRICES.itr12 },
      { label: "ITR12 with crypto review", price: PRICES.itr12Crypto },
      { label: "Trust ITR12T", price: PRICES.trustItr12t },
    ],
    contactService: "Tax Services",
  },
  {
    id: "secretarial",
    name: "Company secretarial",
    from: PRICES.secretarial,
    period: "a year",
    rhythm: "year",
    desc: "Keeps your CIPC records current and your company compliant.",
    includes: [
      "Annual return submission (CIPC)",
      "Director changes and share transfer resolutions",
      "MOI amendments",
      "New company registration (CIPC)",
    ],
    note: "The annual return fee covers a standard Pty Ltd or CC. Complex structures are quoted separately.",
    contactService: "Company Secretarial",
  },
  {
    id: "cloud",
    name: "Cloud accounting setup",
    from: PRICES.cloudSetup,
    period: "once-off",
    rhythm: "once",
    desc: "Get set up on QuickBooks Online, Xero or Sage Business Cloud, properly configured from day one.",
    includes: [
      "Platform selection, and setup of your own subscription",
      "Chart of accounts configuration",
      "Bank feed integration",
      "Staff training (up to 2 users)",
    ],
    note: "Migration from spreadsheets or a legacy system is included. Opening balance import is billed at cost.",
    contactService: "Cloud Accounting",
  },
];

/* ── The price a visitor builds ─────────────────────────────────────────── */

export const MAX_EMPLOYEES = 100;
export const MAX_COUNT = 10;

export type Plan = {
  on: ServiceId[];
  /** More than 100 transactions a month has no published price, so it is quoted. */
  highVolume: boolean;
  /** How many employees the visitor chose. A number only, never who they are. */
  headcount: number;
  sets: number;
  itr12: number;
  itr12Crypto: number;
  trustItr12t: number;
  /** ITR14 and IRP6 are quoted on assessment. */
  companyReturn: boolean;
  provisional: boolean;
};

export const EMPTY_PLAN: Plan = {
  on: [],
  highVolume: false,
  headcount: 5,
  sets: 1,
  itr12: 1,
  itr12Crypto: 0,
  trustItr12t: 0,
  companyReturn: false,
  provisional: false,
};

export const START_PLAN: Plan = { ...EMPTY_PLAN, on: ["bookkeeping"] };

/** Quick starts switch services on. They are not packages and carry no price of their own. */
export const QUICK_STARTS: { label: string; plan: Plan }[] = [
  {
    label: "Business with staff",
    plan: {
      ...EMPTY_PLAN,
      on: ["bookkeeping", "payroll", "statements", "tax", "secretarial"],
      itr12: 0,
      companyReturn: true,
      provisional: true,
    },
  },
  { label: "New company", plan: { ...EMPTY_PLAN, on: ["bookkeeping", "secretarial", "cloud"] } },
  { label: "Personal tax return", plan: { ...EMPTY_PLAN, on: ["tax"] } },
];

/** Clients hold and pay for their own software subscriptions (owner's policy, December 2026). */
export const SOFTWARE_NOTE =
  "Software such as Xero or SimplePay is not in this price. You pay the provider directly, on your own account.";

const NEEDS_SOFTWARE: ServiceId[] = ["bookkeeping", "payroll", "cloud"];
export const needsSoftware = (plan: Plan) => plan.on.some((id) => NEEDS_SOFTWARE.includes(id));

/** `amount: null` means there is no published price, so it is quoted. */
export type PlanLine = { service: ServiceId; rhythm: Rhythm; label: string; amount: number | null };

const times = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

export function planLines(plan: Plan): PlanLine[] {
  const lines: PlanLine[] = [];
  const add = (service: ServiceId, rhythm: Rhythm, label: string, amount: number | null) =>
    lines.push({ service, rhythm, label, amount });

  for (const id of SERVICE_IDS) {
    if (!plan.on.includes(id)) continue;
    if (id === "bookkeeping") {
      if (plan.highVolume) add(id, "month", "Bookkeeping, more than 100 transactions", null);
      else add(id, "month", "Bookkeeping, up to 100 transactions", PRICES.bookkeeping);
    }
    if (id === "payroll") {
      add(id, "month", `Payroll, ${times(plan.headcount, "employee", "employees")}`, plan.headcount * PRICES.payrollPerEmployee);
    }
    if (id === "statements") {
      add(id, "year", `Financial statements, ${times(plan.sets, "set", "sets")}`, plan.sets * PRICES.statements);
    }
    if (id === "tax") {
      if (plan.itr12) add(id, "year", `Individual tax (ITR12), ${times(plan.itr12, "return", "returns")}`, plan.itr12 * PRICES.itr12);
      if (plan.itr12Crypto) {
        add(id, "year", `ITR12 with crypto review, ${times(plan.itr12Crypto, "return", "returns")}`, plan.itr12Crypto * PRICES.itr12Crypto);
      }
      if (plan.trustItr12t) {
        add(id, "year", `Trust tax (ITR12T), ${times(plan.trustItr12t, "return", "returns")}`, plan.trustItr12t * PRICES.trustItr12t);
      }
      if (plan.companyReturn) add(id, "year", "Company tax return (ITR14)", null);
      if (plan.provisional) add(id, "year", "Provisional tax (IRP6), twice a year", null);
    }
    if (id === "secretarial") add(id, "year", "Company secretarial", PRICES.secretarial);
    if (id === "cloud") add(id, "once", "Cloud accounting setup", PRICES.cloudSetup);
  }
  return lines;
}

export const RHYTHM_LABEL: Record<Rhythm, string> = {
  month: "Every month",
  year: "Every year",
  once: "Once-off",
};

export type PlanTotal = { rhythm: Rhythm; lines: PlanLine[]; amount: number; quoted: number };

/**
 * One total for each rhythm that has something in it. Monthly, yearly and once-off
 * amounts are never added together, because the sum would mean nothing.
 */
export function planTotals(plan: Plan): PlanTotal[] {
  const lines = planLines(plan);
  return (["month", "year", "once"] as const)
    .map((rhythm) => {
      const own = lines.filter((line) => line.rhythm === rhythm);
      return {
        rhythm,
        lines: own,
        amount: own.reduce((sum, line) => sum + (line.amount ?? 0), 0),
        quoted: own.filter((line) => line.amount === null).length,
      };
    })
    .filter((total) => total.lines.length > 0);
}

/** "from R2,225", "from R2,225 plus quoted work" or "to be quoted". */
export function totalText({ amount, quoted }: Pick<PlanTotal, "amount" | "quoted">): string {
  if (amount === 0) return "to be quoted";
  return `from ${rand(amount)}${quoted ? " plus quoted work" : ""}`;
}

/** The visitor's choices in words, for the contact form or WhatsApp. They can edit it before sending. */
export function planMessage(plan: Plan): string {
  const parts = planTotals(plan).map((total) =>
    [
      `${RHYTHM_LABEL[total.rhythm]}: ${totalText(total)}`,
      ...total.lines.map((line) => `- ${line.label}: ${line.amount === null ? "to be quoted" : `from ${rand(line.amount)}`}`),
    ].join("\n")
  );
  if (parts.length === 0) return "";
  return ["I built this starting price on your pricing page.", ...parts, "Please send me a written quote."].join("\n\n");
}

/* ── Carrying the plan to the contact form ──────────────────────────────── */

/*
 * Kept in the browser's session storage and written only when the visitor asks for
 * a quote. It is not put in the address, so it does not reach analytics, and a link
 * cannot put words into the contact form.
 */
export const PLAN_KEY = "sikatrix_price_plan";

const whole = (value: unknown, min: number, max: number, fallback: number) =>
  typeof value === "number" && Number.isInteger(value) && value >= min && value <= max ? value : fallback;

/** Reads a saved plan and keeps only known choices within their limits. */
export function parsePlan(saved: string | null): Plan | null {
  if (!saved) return null;
  try {
    const raw = JSON.parse(saved) as Record<string, unknown> | null;
    if (!raw || !Array.isArray(raw.on)) return null;
    const chosen: unknown[] = raw.on;
    return {
      on: SERVICE_IDS.filter((id) => chosen.includes(id)),
      highVolume: raw.highVolume === true,
      headcount: whole(raw.headcount, 1, MAX_EMPLOYEES, EMPTY_PLAN.headcount),
      sets: whole(raw.sets, 1, MAX_COUNT, 1),
      itr12: whole(raw.itr12, 0, MAX_COUNT, 0),
      itr12Crypto: whole(raw.itr12Crypto, 0, MAX_COUNT, 0),
      trustItr12t: whole(raw.trustItr12t, 0, MAX_COUNT, 0),
      companyReturn: raw.companyReturn === true,
      provisional: raw.provisional === true,
    };
  } catch {
    return null;
  }
}

export function loadPlan(): Plan | null {
  try {
    return parsePlan(sessionStorage.getItem(PLAN_KEY));
  } catch {
    return null;
  }
}

export function savePlan(plan: Plan | null): void {
  try {
    if (plan) sessionStorage.setItem(PLAN_KEY, JSON.stringify(plan));
    else sessionStorage.removeItem(PLAN_KEY);
  } catch {
    // Storage can be switched off. The visitor can still write to us.
  }
}

/** The contact form's service, when the plan holds exactly one. */
export function planContactService(plan: Plan): string {
  const services = [...new Set(planLines(plan).map((line) => line.service))];
  return services.length === 1 ? (PRICED_SERVICES.find((s) => s.id === services[0])?.contactService ?? "") : "";
}
