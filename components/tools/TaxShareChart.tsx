import { TAX_YEARS, calculateIncomeTax } from "@/lib/rules/income-tax";

const YEAR = TAX_YEARS["2026/27"];
const SALARIES = [15000, 25000, 40000, 60000, 90000];

/** Yearly income tax as a share of pay, from the same rules as the calculator. */
const ROWS = SALARIES.map((monthly) => {
  const yearly = monthly * 12;
  const { netTax } = calculateIncomeTax(yearly, "under65", 0, 0, YEAR);
  return { monthly, share: (netTax / yearly) * 100 };
});

export default function TaxShareChart() {
  const widest = Math.max(...ROWS.map((r) => r.share));
  return (
    <figure className="rounded-xl border border-white/10 bg-white/5 p-5">
      <figcaption className="mb-4 text-sm font-semibold text-white">
        How much of a monthly salary goes to income tax
      </figcaption>
      <dl className="space-y-2.5">
        {ROWS.map((r) => (
          <div key={r.monthly} className="grid grid-cols-[4.5rem_1fr_3.5rem] items-center gap-3">
            <dt className="text-sm text-brand-100">R{r.monthly.toLocaleString("en-US")}</dt>
            <dd aria-hidden="true" className="h-4 rounded bg-white/10">
              <span className="block h-full rounded bg-accent" style={{ width: `${((r.share / widest) * 100).toFixed(1)}%` }} />
            </dd>
            <dd className="text-right text-sm font-semibold tabular-nums text-white">{r.share.toFixed(1)}%</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-xs leading-relaxed text-brand-100">
        {YEAR.label} SARS tables, under 65, before medical credits and retirement contributions.
      </p>
    </figure>
  );
}
