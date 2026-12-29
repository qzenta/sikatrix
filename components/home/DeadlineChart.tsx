import type { CSSProperties } from "react";
import { Check } from "lucide-react";

type Kind = "payroll" | "vat" | "income";

/*
 * The SARS returns that one example company sends in a year: a (Pty) Ltd with staff,
 * VAT every two months (Category A) and a February year-end. The counts are not typed
 * in from memory: tests/deadline-chart.test.ts works them out from lib/rules and fails
 * if this list and the site's own deadline calculator ever disagree.
 *
 * Order in each month is bottom to top.
 */
export const YEAR: { month: string; due: Kind[] }[] = [
  { month: "Mar", due: ["payroll"] },
  { month: "Apr", due: ["payroll", "vat"] },
  { month: "May", due: ["payroll", "payroll"] },
  { month: "Jun", due: ["payroll", "vat"] },
  { month: "Jul", due: ["payroll"] },
  { month: "Aug", due: ["payroll", "vat", "income"] },
  { month: "Sep", due: ["payroll"] },
  { month: "Oct", due: ["payroll", "payroll", "vat"] },
  { month: "Nov", due: ["payroll"] },
  { month: "Dec", due: ["payroll", "vat"] },
  { month: "Jan", due: ["payroll"] },
  { month: "Feb", due: ["payroll", "vat", "income", "income"] },
];

const KINDS: Record<Kind, { label: string; fill: string; tick: string }> = {
  payroll: { label: "Payroll", fill: "bg-brand", tick: "text-white" },
  vat: { label: "VAT", fill: "bg-accent-light", tick: "text-brand-dark" },
  income: { label: "Income tax", fill: "bg-[#8FB0E3]", tick: "text-brand-dark" },
};

export const TOTAL = YEAR.reduce((sum, m) => sum + m.due.length, 0);
const TALLEST = Math.max(...YEAR.map((m) => m.due.length));

/*
 * A column chart of the year's returns. A gold line crosses the months once, in about
 * three seconds, and each return fills in as the line passes it. The movement is CSS
 * (deadline-* in globals.css): it stops by itself, and under reduced motion the finished
 * chart is simply there.
 */
export default function DeadlineChart({ note }: { note: string }) {
  return (
    <div
      role="img"
      aria-label={`${note}. Column chart of the ${TOTAL} tax returns an example company sends in a year, month by month from March to February: payroll, VAT and income tax. February is the busiest month, with ${TALLEST}.`}
      className="absolute inset-0 flex flex-col bg-gradient-to-br from-[#FFF6E1] via-[#FBFAF6] to-[#E6EFFB] px-3 pb-2.5 pt-2.5 text-brand-dark sm:px-5 sm:pb-3.5 sm:pt-4 lg:px-6 lg:pb-5 lg:pt-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <p className="text-sm font-bold leading-tight sm:text-base lg:text-xl">{TOTAL} tax returns a year</p>
        <p className="text-[11px] leading-tight text-neutral-600 sm:text-xs">
          Example company<span className="hidden sm:inline">, February year-end</span>
        </p>
      </div>
      <ul className="mt-1 flex gap-3 text-[11px] font-medium leading-tight text-neutral-700 sm:gap-4 sm:text-xs lg:mt-2">
        {Object.values(KINDS).map((kind) => (
          <li key={kind.label} className="flex items-center gap-1.5">
            <span className={`h-2 w-2 rounded-sm lg:h-2.5 lg:w-2.5 ${kind.fill}`} />
            {kind.label}
          </li>
        ))}
      </ul>

      <div className="relative mt-1.5 grid min-h-0 flex-1 grid-cols-12 gap-1 sm:mt-2 sm:gap-2 lg:mt-4">
        {YEAR.map(({ month, due }, column) => (
          <div key={month} className="flex min-h-0 min-w-0 flex-col">
            <div className="flex min-h-0 flex-1 flex-col-reverse">
              {due.map((kind, row) => (
                <div key={row} className="p-px lg:p-0.5" style={{ height: `${100 / TALLEST}%` }}>
                  <div className="relative h-full overflow-hidden rounded-[3px] bg-brand/10 lg:rounded-md">
                    <div
                      className={`deadline-fill absolute inset-0 flex items-center justify-center ${KINDS[kind].fill}`}
                      style={{ "--at": column + row * 0.35 } as CSSProperties}
                    >
                      <Check className={`hidden h-4 w-4 lg:block ${KINDS[kind].tick}`} strokeWidth={3} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <span className="mt-0.5 border-t border-brand/20 pt-0.5 text-center text-[10px] font-medium leading-none text-neutral-600 sm:text-[11px] lg:pt-1">
              <span className="sm:hidden">{month[0]}</span>
              <span className="hidden sm:inline">{month}</span>
            </span>
          </div>
        ))}
        <div className="deadline-sweep pointer-events-none absolute inset-0">
          <div className="h-full w-0.5 rounded-full bg-accent" />
        </div>
      </div>
      {/* A plain line where the panel is short, the slider's usual dark label on wide screens. */}
      <p className="mt-1.5 text-[11px] font-semibold leading-tight sm:text-xs lg:-ml-1 lg:mt-3 lg:self-start lg:rounded-xl lg:bg-brand-dark lg:px-3 lg:py-2 lg:leading-4 lg:text-white">
        {note}
      </p>
    </div>
  );
}
