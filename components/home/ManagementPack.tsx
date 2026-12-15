import { CheckCircle2, AlertTriangle } from "lucide-react";

const KEY_FIGURES = [
  { value: "35.0%", label: "Gross margin", note: "Up from 34.1% in October" },
  { value: "18 days", label: "Debtor days", note: "Time customers take to pay" },
  { value: "1.9 months", label: "Cash cover", note: "Overheads covered by the bank balance" },
];

const PROFIT_AND_LOSS: { label: string; value: string; bold?: boolean }[] = [
  { label: "Sales", value: "R1 240 000" },
  { label: "Cost of sales", value: "R806 000" },
  { label: "Gross profit", value: "R434 000" },
  { label: "Overheads", value: "R281 000" },
  { label: "Net profit before tax", value: "R153 000", bold: true },
];

const CASH: { label: string; value: string; bold?: boolean }[] = [
  { label: "Bank, 1 November", value: "R412 000" },
  { label: "Money in", value: "R1 185 000" },
  { label: "Money out", value: "R1 062 000" },
  { label: "Bank, 30 November", value: "R535 000", bold: true },
];

const OWED: { label: string; value: string }[] = [
  { label: "Customers owe you", value: "R744 000" },
  { label: "Of which over 60 days", value: "R54 000" },
  { label: "You owe suppliers", value: "R298 000" },
];

// Bar widths are fixed presentation values relative to the largest expense.
const EXPENSES = [
  { label: "Salaries and wages", value: "R168 000", width: "100%" },
  { label: "Rent", value: "R45 000", width: "27%" },
  { label: "Vehicles and fuel", value: "R28 500", width: "17%" },
  { label: "Electricity and water", value: "R12 400", width: "7%" },
  { label: "Bank charges", value: "R6 100", width: "4%" },
  { label: "Other", value: "R21 000", width: "12.5%" },
];

const CHECKS: { ok: boolean; text: string }[] = [
  { ok: true, text: "Bank account reconciled to 30 November, nothing unmatched" },
  { ok: true, text: "Credit card reconciled, 2 receipts still to come" },
  { ok: false, text: "3 customer accounts over 60 days, reminders sent" },
  { ok: true, text: "EMP201 for November submitted on 5 December" },
];

const SAYS = [
  "Sales were up 10.7% on October at R1.24 million, and your gross margin improved to 35.0%, so the extra sales came through as profit.",
  "Three customers owe R54 000 that is more than 60 days old. We have sent reminders and suggest no further credit to them until they pay.",
  "Your bank balance of R535 000 covers 1.9 months of overheads, enough to pay December wages without an overdraft.",
];

function Rows({ rows }: { rows: { label: string; value: string; bold?: boolean }[] }) {
  return (
    <dl className="text-sm">
      {rows.map((r) => (
        <div
          key={r.label}
          className={`flex justify-between gap-4 py-1.5 border-b border-neutral-100 last:border-0 ${
            r.bold ? "font-bold text-neutral-900" : "text-neutral-600"
          }`}
        >
          <dt>{r.label}</dt>
          <dd className="whitespace-nowrap">{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function ManagementPack() {
  return (
    <section className="py-16 md:py-20 bg-brand-dark text-white">
      <div className="container-page">
        <div className="text-center mb-10">
          <span className="section-label">What you get every month</span>
          <h2 className="section-title mt-2 text-white">Your month on one page</h2>
          <p className="section-subtitle mt-3 mx-auto text-white/80">
            Every month you get a short management pack: your profit, your cash, who owes you money and what needs your attention, explained in plain English.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 bg-white text-neutral-800 rounded-2xl p-6 md:p-8 shadow-lg">
            <div className="mb-6">
              <h3 className="text-lg font-bold text-neutral-900">Management pack, November 2026</h3>
              <p className="text-xs text-neutral-500">A Gauteng building supplies trader</p>
            </div>

            <div className="grid sm:grid-cols-3 gap-4 mb-8">
              {KEY_FIGURES.map((k) => (
                <div key={k.label} className="rounded-xl bg-neutral-50 border border-neutral-200 p-4">
                  <div className="text-2xl font-bold text-brand">{k.value}</div>
                  <div className="text-sm font-semibold text-neutral-900">{k.label}</div>
                  <div className="text-xs text-neutral-500 mt-0.5">{k.note}</div>
                </div>
              ))}
            </div>

            <div className="grid md:grid-cols-2 gap-8 mb-8">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-widest text-neutral-500 mb-2">Profit and loss</h4>
                <Rows rows={PROFIT_AND_LOSS} />
              </div>
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-widest text-neutral-500 mb-2">Cash position</h4>
                <Rows rows={CASH} />
                <div className="mt-3">
                  <Rows rows={OWED} />
                </div>
              </div>
            </div>

            <div className="mb-8">
              <h4 className="text-xs font-semibold uppercase tracking-widest text-neutral-500 mb-3">Top expenses</h4>
              <ul className="space-y-2">
                {EXPENSES.map((e) => (
                  <li key={e.label} className="text-sm">
                    <div className="flex justify-between gap-4 text-neutral-600 mb-1">
                      <span>{e.label}</span>
                      <span className="whitespace-nowrap">{e.value}</span>
                    </div>
                    <div className="h-2 rounded-full bg-neutral-100" aria-hidden="true">
                      <div className="h-2 rounded-full bg-brand" style={{ width: e.width }} />
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-widest text-neutral-500 mb-3">Reconciliations and filings</h4>
              <ul className="space-y-2">
                {CHECKS.map((c) => (
                  <li key={c.text} className="flex gap-2.5 text-sm text-neutral-700">
                    {c.ok ? (
                      <CheckCircle2 size={16} className="mt-0.5 text-green-600 flex-shrink-0" aria-hidden="true" />
                    ) : (
                      <AlertTriangle size={16} className="mt-0.5 text-accent flex-shrink-0" aria-hidden="true" />
                    )}
                    <span>{c.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-bold mb-4">What your accountant says</h3>
            <ol className="space-y-4">
              {SAYS.map((t, i) => (
                <li key={i} className="flex gap-3 text-sm text-white/90 leading-relaxed">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-accent text-brand-dark text-xs font-bold flex items-center justify-center">
                    {i + 1}
                  </span>
                  <span>{t}</span>
                </li>
              ))}
            </ol>
            <p className="mt-6 text-xs text-white/60">Illustrative example with made-up figures. Not a real client.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
