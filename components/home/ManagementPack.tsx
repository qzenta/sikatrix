import Reveal from "@/components/Reveal";

const KEY_FIGURES = [
  { value: "35.0%", label: "Gross margin", note: "Up from 34.1% in October" },
  { value: "18 days", label: "Debtor days", note: "Time customers take to pay" },
  { value: "1.9 months", label: "Cash cover", note: "Overheads covered by the bank balance" },
];

type Row = { label: string; value: string; bold?: boolean };

// Bar length: each figure as a share of sales, drawn as the pack scrolls into view.
function shareOf(value: string, base: string) {
  const n = (v: string) => Number(v.replace(/[^0-9]/g, ""));
  return `${((n(value) / n(base)) * 100).toFixed(1)}%`;
}

const PROFIT_AND_LOSS: Row[] = [
  { label: "Sales", value: "R1 240 000" },
  { label: "Cost of sales", value: "R806 000" },
  { label: "Gross profit", value: "R434 000" },
  { label: "Overheads", value: "R281 000" },
  { label: "Net profit before tax", value: "R153 000", bold: true },
];

const CASH: Row[] = [
  { label: "Bank, 1 November", value: "R412 000" },
  { label: "Money in", value: "R1 185 000" },
  { label: "Money out", value: "R1 062 000" },
  { label: "Bank, 30 November", value: "R535 000", bold: true },
];

const OWED: Row[] = [
  { label: "Customers owe you", value: "R744 000" },
  { label: "You owe suppliers", value: "R298 000" },
];

const SAYS = [
  "Sales were up 10.7% on October at R1.24 million, and your gross margin improved to 35.0%, so the extra sales came through as profit.",
  "Three customers owe R54 000 that is more than 60 days old. We have sent reminders and suggest no further credit to them until they pay.",
  "Your bank balance of R535 000 covers 1.9 months of overheads, enough to pay December wages without an overdraft.",
];

function Rows({ rows, barBase }: { rows: Row[]; barBase?: string }) {
  return (
    <dl className="text-sm">
      {rows.map((r) => (
        <div
          key={r.label}
          className={`relative flex justify-between gap-4 py-1 border-b border-neutral-100 last:border-0 ${
            r.bold ? "font-bold text-neutral-900" : "text-neutral-600"
          }`}
        >
          <dt>{r.label}</dt>
          <dd className="whitespace-nowrap">
            {r.value}
            {barBase && (
              <span
                className={`pack-bar absolute bottom-0 left-0 h-0.5 ${r.bold ? "bg-accent" : "bg-brand/30"}`}
                style={{ width: shareOf(r.value, barBase) }}
                aria-hidden="true"
              />
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export default function ManagementPack() {
  return (
    <section className="py-10 md:py-14 bg-brand-dark text-white">
      <div className="container-page">
        <div className="text-center mb-6">
          <span className="section-label text-accent-light">What you get every month</span>
          <h2 className="section-title mt-2 text-white">Your month on one page</h2>
          <p className="section-subtitle mt-3 mx-auto text-white/80">
            Every month you get a short management pack: your profit, your cash, who owes you money and what needs your attention, explained in plain English.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 bg-white text-neutral-800 rounded-2xl p-5 md:p-6 shadow-lg">
            <div className="mb-4">
              <h3 className="text-lg font-bold text-neutral-900">Management pack, November 2026</h3>
              <p className="text-xs text-neutral-600">A Gauteng building supplies trader</p>
            </div>

            <div className="grid sm:grid-cols-3 gap-4 mb-5">
              {KEY_FIGURES.map((k) => (
                <div key={k.label} className="rounded-xl bg-neutral-50 border border-neutral-200 p-3">
                  <div className="text-2xl font-bold text-brand">{k.value}</div>
                  <div className="text-sm font-semibold text-neutral-900">{k.label}</div>
                  <div className="text-xs text-neutral-600 mt-0.5">{k.note}</div>
                </div>
              ))}
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-4">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-widest text-neutral-600 mb-2">Profit and loss</h4>
                <Reveal>
                  <Rows rows={PROFIT_AND_LOSS} barBase={PROFIT_AND_LOSS[0].value} />
                </Reveal>
              </div>
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-widest text-neutral-600 mb-2">Cash position</h4>
                <Rows rows={CASH} />
                <div className="mt-3">
                  <Rows rows={OWED} />
                </div>
              </div>
            </div>

            <p className="text-xs text-neutral-600">Bank and credit card reconciled to 30 November. EMP201 for November submitted on 5 December.</p>
          </div>

          <div>
            <h3 className="text-lg font-bold mb-4 text-white">What your accountant says</h3>
            <ol className="space-y-3">
              {SAYS.map((t, i) => (
                <li key={i} className="flex gap-3 text-sm text-white/90 leading-relaxed">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-accent text-brand-dark text-xs font-bold flex items-center justify-center">
                    {i + 1}
                  </span>
                  <span>{t}</span>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-xs text-white/60">Illustrative example with made-up figures. Not a real client.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
