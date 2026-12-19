import { describe, expect, it } from "vitest";
import { VAT201_FIELDS, VAT201_SOURCE, checkVat201, vatFraction } from "@/lib/rules/vat201-check";

describe("VAT201 pre-submission checks", () => {
  it("uses the SARS field numbers and cites the SARS guide", () => {
    expect(VAT201_FIELDS.map((f) => f.number)).toEqual([
      "1", "1A", "2", "2A", "3", "4", "4A", "9", "11", "12",
      "14", "14A", "15", "15A", "16", "17", "18", "13", "19", "20",
    ]);
    expect(VAT201_SOURCE.url).toContain("sars.gov.za");
  });

  it("works out 15/115 of a VAT-inclusive amount", () => {
    expect(vatFraction(115000)).toBe(15000);
    expect(vatFraction(500000)).toBe(65217.39);
  });

  it("passes a clean return with no errors or review points", () => {
    const r = checkVat201({ f1: 115000, f4: 15000, f15: 6000, f13: 15000, f19: 6000, f20: 9000 });
    expect(r.errors).toEqual([]);
    expect(r.reviewPoints).toEqual([]);
    expect(r.expected20).toBe(9000);
  });

  it("matches a real filed return (output 65,217.39, input 62,108.48, payable 3,108.91)", () => {
    const r = checkVat201({ f1: 500000, f4: 65217.39, f15: 20625, f15A: 41483.48, f13: 65217.39, f19: 62108.48, f20: 3108.91 });
    expect(r.errors).toEqual([]);
    expect(r.expected19).toBe(62108.48);
    expect(r.reviewPoints.some((p) => p.includes("customs code"))).toBe(true);
  });

  it("flags totals that do not add up", () => {
    const r = checkVat201({ f4: 1500, f15: 700, f13: 1600, f19: 750, f20: 900 });
    expect(r.errors).toHaveLength(3);
  });

  it("flags field 4 that is not 15/115 of field 1", () => {
    const r = checkVat201({ f1: 100000, f4: 15000 });
    expect(r.reviewPoints[0]).toContain("Field 4");
  });

  it("flags refunds and bad debts for review", () => {
    const r = checkVat201({ f15: 3000, f17: 200 });
    expect(r.reviewPoints.some((p) => p.includes("invoice basis"))).toBe(true);
    expect(r.reviewPoints.some((p) => p.includes("refund"))).toBe(true);
  });

  it("writes no em dashes into its messages", () => {
    const r = checkVat201({ f1: 1, f4: 100, f2A: 1, f15A: 1, f17: 1, f13: 5, f19: 5, f20: 5 });
    for (const line of [...r.errors, ...r.reviewPoints, ...VAT201_FIELDS.map((f) => f.label)]) {
      expect(line).not.toContain("\u2014");
    }
  });
});
