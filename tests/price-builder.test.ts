import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import PriceBuilder from "../components/pricing/PriceBuilder";
import PricingTeaser from "../components/home/PricingTeaser";
import {
  EMPTY_PLAN,
  PRICED_SERVICES,
  QUICK_STARTS,
  SERVICE_IDS,
  SOFTWARE_NOTE,
  needsSoftware,
  parsePlan,
  planContactService,
  planLines,
  planMessage,
  planTotals,
  rand,
  type Plan,
} from "../lib/pricing";

const read = (p: string) => fs.readFileSync(path.resolve(__dirname, "..", p), "utf8");
const page = read("app/(site)/pricing/page.tsx");
const builder = renderToStaticMarkup(createElement(PriceBuilder));
const plan = (next: Partial<Plan>): Plan => ({ ...EMPTY_PLAN, ...next });

describe("published prices", () => {
  // Changing any of these is the owner's decision (SIK-GOV-2026-12-14-01, section 4.3).
  it("are the approved starting prices", () => {
    const shown = PRICED_SERVICES.map((s) => `${s.name}: ${rand(s.from)} ${s.period}`);
    expect(shown).toEqual([
      "Monthly bookkeeping: R1,800 a month",
      "Payroll: R85 per employee a month",
      "Annual financial statements: R2,500 per set",
      "Tax returns: R950 per return",
      "Company secretarial: R1,200 a year",
      "Cloud accounting setup: R3,500 once-off",
    ]);
    const tiers = PRICED_SERVICES.find((s) => s.id === "tax")?.tiers ?? [];
    expect(tiers.map((t) => `${t.label} ${rand(t.price)}`)).toEqual([
      "Standard ITR12 R950",
      "ITR12 with crypto review R2,500",
      "Trust ITR12T R3,500",
    ]);
  });

  it("are all in the page's HTML before any script runs, with what each one covers", () => {
    for (const s of PRICED_SERVICES) {
      expect(builder).toContain(rand(s.from));
      expect(builder).toContain(s.note);
      for (const item of s.includes) expect(builder).toContain(item);
    }
  });

  it("are the same on the homepage", () => {
    const teaser = renderToStaticMarkup(createElement(PricingTeaser));
    for (const price of ["R2,500", "R1,800", "R85", "R950"]) expect(teaser).toContain(`>${price}<`);
  });
});

describe("the price a visitor builds", () => {
  it("multiplies payroll by the number of employees and adds it to bookkeeping", () => {
    const [month, ...rest] = planTotals(plan({ on: ["bookkeeping", "payroll"], headcount: 12 }));
    expect(month.amount).toBe(1800 + 12 * 85);
    expect(rest).toEqual([]);
  });

  it("keeps monthly, yearly and once-off amounts apart", () => {
    const totals = planTotals(plan({ on: [...SERVICE_IDS], sets: 2, trustItr12t: 1 }));
    expect(totals.map((t) => [t.rhythm, t.amount])).toEqual([
      ["month", 1800 + 5 * 85],
      ["year", 2 * 2500 + 950 + 3500 + 1200],
      ["once", 3500],
    ]);
  });

  it("quotes what has no published price, and never counts it as zero", () => {
    const quoted = planLines(plan({ on: ["bookkeeping", "tax"], highVolume: true, itr12: 0, companyReturn: true, provisional: true }));
    expect(quoted.map((line) => line.amount)).toEqual([null, null, null]);
    const text = planMessage(plan({ on: ["bookkeeping"], highVolume: true }));
    expect(text).toContain("Every month: to be quoted");
    expect(text).not.toContain("R0");
  });

  it("quick starts use known services and carry no price of their own", () => {
    for (const { plan: start } of QUICK_STARTS) {
      expect(start.on.length).toBeGreaterThan(0);
      expect(parsePlan(JSON.stringify(start))).toEqual(start);
    }
    expect(page + read("components/pricing/PriceBuilder.tsx")).not.toMatch(/discount|save \d|% off/i);
  });

  it("says it is a starting price and not a quote, and keeps the VAT, hourly and consultation wording", () => {
    expect(builder).toContain("This is a starting price, not a quote.");
    expect(builder).toContain("A minimum monthly fee applies.");
    expect(page).toContain("Sikatrix is not VAT registered");
    expect(page).toContain("applies only to advice, SARS audits, and objections");
    expect(page).toContain("free, for 30 minutes");
  });
});

describe("software subscriptions", () => {
  it("says that clients pay for their own, and never that software is included", () => {
    expect(builder).toContain(SOFTWARE_NOTE);
    expect(page).toContain("You hold your own subscription, such as Xero or SimplePay, and pay the provider directly.");
    expect(builder + page).not.toMatch(/licence setup|software (is )?included in/i);
  });

  it("shows the note only for work that runs on the client's software", () => {
    for (const id of ["bookkeeping", "payroll", "cloud"] as const) expect(needsSoftware(plan({ on: [id] }))).toBe(true);
    expect(needsSoftware(plan({ on: ["statements", "tax", "secretarial"] }))).toBe(false);
  });
});

describe("carrying the price to the contact form", () => {
  it("writes the choices out in words", () => {
    expect(planMessage(plan({ on: ["payroll"], headcount: 1 }))).toBe(
      "I built this starting price on your pricing page.\n\nEvery month: from R85\n- Payroll, 1 employee: from R85\n\nPlease send me a written quote."
    );
    expect(planMessage(EMPTY_PLAN)).toBe("");
  });

  it("accepts only known choices within their limits", () => {
    const parsed = parsePlan(JSON.stringify({ on: ["payroll", "<b>x</b>"], headcount: 99999, sets: 1.5, itr12: "7", note: "free text" }));
    expect(parsed).toEqual({ ...EMPTY_PLAN, on: ["payroll"], headcount: 5, sets: 1, itr12: 0 });
    for (const bad of [null, "", "not json", "null", "[]", "{}"]) expect(parsePlan(bad)).toBeNull();
  });

  it("chooses the form's service only when there is exactly one", () => {
    const options = read("components/contact/ContactForm.tsx");
    for (const id of SERVICE_IDS) {
      const service = planContactService(plan({ on: [id] }));
      expect(options).toContain(`"${service}"`);
    }
    expect(planContactService(plan({ on: ["payroll", "cloud"] }))).toBe("");
  });

  it("keeps the choices out of the address and masks them from session recordings", () => {
    expect(builder).toContain('data-clarity-mask="True"');
    expect(builder).toContain('href="/contact"');
    expect(read("lib/pricing.ts")).toContain("sessionStorage");
    expect(read("components/pricing/PriceBuilder.tsx")).toContain('"whatsapp_click", { location: "PriceBuilder" }');
  });
});

describe("the page itself", () => {
  it("gives every service a labelled switch and payroll a slider", () => {
    expect(builder.match(/role="switch"/g)).toHaveLength(PRICED_SERVICES.length);
    expect(builder.match(/aria-checked="true"/g)).toHaveLength(1);
    expect(read("components/pricing/PriceBuilder.tsx")).toContain('type="range"');
  });

  it("uses no em dashes", () => {
    const files = ["lib/pricing.ts", "components/pricing/PriceBuilder.tsx", "components/pricing/PackArt.tsx", "components/pricing/RhythmMark.tsx"];
    for (const text of [page, ...files.map(read)]) expect(text).not.toContain("\u2014");
  });
});
