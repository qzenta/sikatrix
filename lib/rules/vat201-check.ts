/**
 * VAT201 pre-submission checks. Field numbers follow SARS GEN-ELEC-04-G01
 * "Guide to completing the Value-Added Tax (VAT201) Return", revision 11,
 * effective 12 May 2025. Runs entirely in the browser: nothing is sent or stored.
 */

export const VAT201_SOURCE = {
  title: "SARS GEN-ELEC-04-G01, Guide to completing the Value-Added Tax (VAT201) Return, revision 11 (12 May 2025)",
  url: "https://www.sars.gov.za/wp-content/uploads/Ops/Guides/GEN-ELEC-04-G01-Guide-for-completing-the-Value-Added-Tax-VAT201-Declaration-External-Guide.pdf",
};

export const VAT_RATE_PERCENT = 15;

export type Vat201FieldKey =
  | "f1" | "f1A" | "f2" | "f2A" | "f3" | "f4" | "f4A" | "f9" | "f11" | "f12" | "f13"
  | "f14" | "f14A" | "f15" | "f15A" | "f16" | "f17" | "f18" | "f19" | "f20";

export type Vat201Input = Partial<Record<Vat201FieldKey, number>>;

export interface Vat201Field {
  key: Vat201FieldKey;
  number: string;
  label: string;
  group: "output" | "input" | "total";
}

export const VAT201_FIELDS: Vat201Field[] = [
  { key: "f1", number: "1", label: "Standard rate (excluding capital goods and/or services and accommodation), VAT inclusive", group: "output" },
  { key: "f1A", number: "1A", label: "Standard rate (only capital goods and/or services), VAT inclusive", group: "output" },
  { key: "f2", number: "2", label: "Zero rate (excluding goods exported)", group: "output" },
  { key: "f2A", number: "2A", label: "Zero rate (only exported goods)", group: "output" },
  { key: "f3", number: "3", label: "Exempt and non-supplies", group: "output" },
  { key: "f4", number: "4", label: "Output tax on field 1", group: "output" },
  { key: "f4A", number: "4A", label: "Output tax on field 1A", group: "output" },
  { key: "f9", number: "9", label: "Output tax on accommodation (field 8)", group: "output" },
  { key: "f11", number: "11", label: "Output tax on change in use and second-hand goods exported (field 10)", group: "output" },
  { key: "f12", number: "12", label: "Other and imported services", group: "output" },
  { key: "f14", number: "14", label: "Capital goods and/or services supplied to you", group: "input" },
  { key: "f14A", number: "14A", label: "Capital goods imported by you", group: "input" },
  { key: "f15", number: "15", label: "Other goods and/or services supplied to you (not capital goods)", group: "input" },
  { key: "f15A", number: "15A", label: "Other goods imported by you (not capital goods)", group: "input" },
  { key: "f16", number: "16", label: "Change in use", group: "input" },
  { key: "f17", number: "17", label: "Bad debts", group: "input" },
  { key: "f18", number: "18", label: "Other", group: "input" },
  { key: "f13", number: "13", label: "Total output tax, as on your return", group: "total" },
  { key: "f19", number: "19", label: "Total input tax, as on your return", group: "total" },
  { key: "f20", number: "20", label: "VAT payable or refundable, as on your return", group: "total" },
];

export interface Vat201Result {
  expected13: number;
  expected19: number;
  expected20: number;
  errors: string[];
  reviewPoints: string[];
}

const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
const money = (n: number) =>
  `R${n.toLocaleString("en-ZA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const v = (input: Vat201Input, key: Vat201FieldKey) => input[key] ?? 0;

/** The VAT fraction SARS uses: r / (100 + r), so 15/115 at 15%. */
export function vatFraction(inclusive: number): number {
  return round2((inclusive * VAT_RATE_PERCENT) / (100 + VAT_RATE_PERCENT));
}

export function checkVat201(input: Vat201Input): Vat201Result {
  const errors: string[] = [];
  const reviewPoints: string[] = [];

  const expected13 = round2(v(input, "f4") + v(input, "f4A") + v(input, "f9") + v(input, "f11") + v(input, "f12"));
  const expected19 = round2(
    v(input, "f14") + v(input, "f14A") + v(input, "f15") + v(input, "f15A") + v(input, "f16") + v(input, "f17") + v(input, "f18")
  );
  const expected20 = round2(expected13 - expected19);

  if (input.f13 !== undefined && Math.abs(input.f13 - expected13) > 0.01) {
    errors.push(`Field 13 shows ${money(input.f13)}, but fields 4 + 4A + 9 + 11 + 12 add up to ${money(expected13)}.`);
  }
  if (input.f19 !== undefined && Math.abs(input.f19 - expected19) > 0.01) {
    errors.push(`Field 19 shows ${money(input.f19)}, but fields 14 to 18 add up to ${money(expected19)}.`);
  }
  if (input.f20 !== undefined && Math.abs(input.f20 - expected20) > 0.01) {
    errors.push(`Field 20 shows ${money(input.f20)}, but field 13 minus field 19 is ${money(expected20)}.`);
  }

  const f4Expected = vatFraction(v(input, "f1"));
  if (Math.abs(v(input, "f4") - f4Expected) > 1) {
    reviewPoints.push(
      `Field 4 is ${money(v(input, "f4"))}, but 15/115 of field 1 is ${money(f4Expected)}. Field 1 must be VAT inclusive; check for zero-rated or exempt sales captured as standard-rated.`
    );
  }
  const f4AExpected = vatFraction(v(input, "f1A"));
  if (Math.abs(v(input, "f4A") - f4AExpected) > 1) {
    reviewPoints.push(`Field 4A is ${money(v(input, "f4A"))}, but 15/115 of field 1A is ${money(f4AExpected)}.`);
  }
  if (v(input, "f2A") > 0) {
    reviewPoints.push("Field 2A (exported goods) is completed: a customs code is required and you must hold the export documents.");
  }
  if (v(input, "f14A") > 0 || v(input, "f15A") > 0) {
    reviewPoints.push("Field 14A or 15A (imports) is completed: a customs code is required and you must hold the customs release documents.");
  }
  if (v(input, "f17") > 0) {
    reviewPoints.push("Field 17 (bad debts) is completed: bad debt relief is only for vendors on the invoice basis.");
  }
  if (expected20 < 0) {
    reviewPoints.push("This return is a refund claim. SARS often verifies refunds before paying, so keep the supporting invoices ready.");
  }
  return { expected13, expected19, expected20, errors, reviewPoints };
}
