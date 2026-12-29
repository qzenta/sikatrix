import Link from "next/link";
import Reveal from "@/components/Reveal";
import { PRICES, rand } from "@/lib/pricing";

const TEASERS = [
  { service: "Annual Financial Statements", from: rand(PRICES.statements), period: "per set" },
  { service: "Monthly Bookkeeping", from: rand(PRICES.bookkeeping), period: "a month" },
  { service: "Payroll Administration", from: rand(PRICES.payrollPerEmployee), period: "per employee a month" },
  { service: "Tax Returns", from: rand(PRICES.itr12), period: "per return" },
];

export default function PricingTeaser() {
  return (
    <section className="py-12 md:py-18 bg-neutral-900">
      <div className="container-page">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 md:mb-10">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-accent-light border-b-2 border-accent-light pb-0.5 block mb-2 w-fit">Pricing</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white leading-snug">Simple, fixed-fee accounting</h2>
            <p className="text-sm text-neutral-400 mt-2 max-w-lg">
              Every client receives a written fixed-fee quote before work begins.
            </p>
          </div>
          <Link href="/pricing" className="hidden sm:inline-flex text-sm font-medium text-accent-light hover:text-white transition-colors flex-shrink-0">
            Build your own price →
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {TEASERS.map((t, i) => (
            <Reveal key={t.service} delay={i} className="rounded-xl border border-white/10 bg-white/5 p-5">
              <p className="text-xs text-neutral-400 mb-3 leading-snug">{t.service}</p>
              <div className="flex items-baseline gap-1">
                <span className="text-2xs text-neutral-400">from</span>
                <span className="text-lg font-bold text-accent-light">{t.from}</span>
              </div>
              <p className="text-2xs text-neutral-400 mt-0.5">{t.period}</p>
            </Reveal>
          ))}
        </div>

        <div className="mt-6 flex flex-col sm:flex-row items-center gap-3">
          <Link href="/contact" className="btn-primary text-sm">
            Book a free consultation
          </Link>
          <Link href="/pricing" className="sm:hidden text-sm font-medium text-accent-light hover:text-white transition-colors">
            Build your own price →
          </Link>
        </div>
      </div>
    </section>
  );
}
