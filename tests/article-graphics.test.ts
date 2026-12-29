import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import figures from "../graphics/figures.json";
import { TAX_YEARS } from "../lib/rules/income-tax";

const root = path.resolve(__dirname, "..");
const POSTS = path.join(root, "content/posts");
const posts = fs.readdirSync(POSTS).filter((f) => f.endsWith(".md")).map((f) => ({ name: f, text: fs.readFileSync(path.join(POSTS, f), "utf8") }));

const HEROES = [
  "payroll-checklist-hero", "tax-season-dates-hero", "monthly-books-hero", "gifts-and-tax-hero", "employment-equity-hero",
  "company-registration-hero", "annual-financial-statements-hero", "cloud-vs-desktop-hero", "profit-vs-cash-hero",
].map((n) => `/photos/blog/${n}.jpg`);
const DIAGRAMS = [
  "roe-year-to-figure", "roe-assessment-sum", "efiling-tax-types", "itr14-tax-computation", "payroll-journal", "paye-2026-changes", "valid-tax-invoice",
].map((n) => `/photos/blog/${n}.png`);

describe("article graphics", () => {
  it("has replaced the two repeated stock photos in every article", () => {
    for (const { name, text } of posts) expect([name, /tax-computation-documents|payroll-reconciliation-dual-screens/.test(text)]).toEqual([name, false]);
  });

  it("uses each graphic in exactly one article, and ships a small file for it", () => {
    for (const src of [...HEROES, ...DIAGRAMS]) {
      expect([src, posts.filter((p) => p.text.includes(src)).length]).toEqual([src, 1]);
      expect(fs.statSync(path.join(root, "public", src)).size).toBeLessThan(160_000);
    }
  });

  it("states each diagram's real size, so the page does not jump", () => {
    for (const src of DIAGRAMS) {
      const png = fs.readFileSync(path.join(root, "public", src));
      const line = posts.flatMap((p) => p.text.split(/\r?\n/)).find((l) => l.startsWith(`[graphic]${src}|`))!;
      expect(line.split("|")).toHaveLength(4);
      expect(line.split("|")[3]).toBe(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`);
    }
  });
});

describe("figures in the graphics", () => {
  const year = TAX_YEARS["2026/27"];

  it("shows the medical credits the site's own tax rules hold", () => {
    expect(figures.medicalCredits.new).toEqual(year.medCredits);
    expect(figures.medicalCredits.old).toEqual(TAX_YEARS["2025/26"].medCredits);
  });

  it("shows a payroll journal that follows the 2026/27 rules and balances", () => {
    const { employees, monthlySalaryEach: pay, debits, credits } = figures.payrollJournal;
    expect(pay * 12).toBeLessThan(year.brackets[0].max);
    expect(pay).toBeLessThan(year.uifMonthCap);
    expect(debits.salaries).toBe(employees * pay);
    expect(credits.paye).toBeCloseTo((employees * (pay * 12 * year.brackets[0].rate - year.rebates.primary)) / 12, 2);
    expect(debits.employerUif).toBe(debits.salaries * year.uifRate);
    expect(credits.uif).toBe(2 * debits.employerUif);
    // The skills levy starts above R500,000 of salaries a year.
    expect(debits.salaries * 12).toBeGreaterThan(500_000);
    expect(debits.sdl).toBe(debits.salaries * 0.01);
    expect(credits.sdl).toBe(debits.sdl);
    const sum = (o: Record<string, number>) => Object.values(o).reduce((a, b) => a + b, 0);
    expect(sum(debits)).toBe(sum(credits));
  });

  it("adds up in the other examples", () => {
    const t = figures.taxComputation;
    expect(t.accountingProfit + t.addDepreciation + t.addFinesAndProvisions - t.lessWearAndTear).toBe(t.taxableIncome);
    expect(t.taxableIncome * t.rate).toBeCloseTo(t.tax, 2);
    const r = figures.roeAssessment;
    expect((r.earnings * r.ratePercent) / 100).toBeCloseTo(r.assessment, 2);
    const v = figures.taxInvoice;
    expect(v.excl * v.vatRate).toBe(v.vat);
    expect(v.excl + v.vat).toBe(v.incl);
  });
});
