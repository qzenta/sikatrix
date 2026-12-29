import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import DeadlineChart, { TOTAL, YEAR } from "../components/home/DeadlineChart";
import { generateClientDeadlines } from "../lib/rules/client-calendar";

const html = renderToStaticMarkup(createElement(DeadlineChart, { note: "Deadlines tracked" }));
const css = fs.readFileSync(path.resolve(__dirname, "../app/globals.css"), "utf8");

describe("hero deadline chart", () => {
  it("shows the same returns as the site's own deadline calculator", () => {
    const list = generateClientDeadlines(
      { entity: "pty", fyeMonth: 2, vatCategory: "A", vatMethod: "efiling", employer: true, provisional: true },
      { from: "2026-03-01", to: "2027-02-28" }
    ).filter((d) => ["PAYE", "VAT", "Provisional Tax", "Income Tax"].includes(d.category) && d.ruleId !== "emp501-interim-open-2026");
    const kind = (category: string) => (category === "PAYE" ? "payroll" : category === "VAT" ? "vat" : "income");
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    for (const { month, due } of YEAR) {
      const expected = list.filter((d) => months[Number(d.date.slice(5, 7)) - 1] === month).map((d) => kind(d.category));
      expect([month, ...[...due].sort()]).toEqual([month, ...expected.sort()]);
    }
    expect(TOTAL).toBe(list.length);
    expect(TOTAL).toBe(23);
  });

  it("describes itself, and says it is an example", () => {
    expect(html).toContain('role="img"');
    expect(html).toContain("Column chart of the 23 tax returns an example company sends in a year");
    expect(html).toContain("Example company");
  });

  it("plays once and stops, and reduced motion shows the finished chart", () => {
    const rules = css.match(/\.deadline-(fill|sweep) \{[^}]*\}/g) || [];
    expect(rules).toHaveLength(2);
    for (const rule of rules) {
      expect(rule).toContain("both");
      expect(rule).not.toContain("infinite");
    }
    expect(css).toMatch(/prefers-reduced-motion: reduce[\s\S]*animation-duration: 0\.01ms !important/);
  });
});
