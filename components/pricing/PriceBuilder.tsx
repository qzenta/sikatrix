"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, Check, ChevronDown, MessageSquare, Minus, Plus } from "lucide-react";
import { sendGAEvent } from "@next/third-parties/google";
import { SITE } from "@/lib/site";
import {
  EMPTY_PLAN,
  MAX_COUNT,
  MAX_EMPLOYEES,
  PRICED_SERVICES,
  PRICES,
  QUICK_STARTS,
  RHYTHM_LABEL,
  SERVICE_IDS,
  SOFTWARE_NOTE,
  START_PLAN,
  loadPlan,
  needsSoftware,
  planMessage,
  planTotals,
  rand,
  savePlan,
  totalText,
  type Plan,
  type PlanTotal,
  type PricedService,
} from "@/lib/pricing";
import PackArt, { PaperIcon } from "@/components/pricing/PackArt";
import RhythmMark from "@/components/pricing/RhythmMark";

type Change = (next: Partial<Plan>) => void;

const FOCUS = "focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-light focus-visible:ring-offset-2";

function StepButton({ label, icon: Icon, disabled, onClick }: { label: string; icon: typeof Plus; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-lg border border-neutral-300 bg-white text-brand transition-colors hover:border-brand hover:bg-brand-50 disabled:cursor-not-allowed disabled:border-neutral-200 disabled:text-neutral-300 disabled:hover:bg-white ${FOCUS}`}
    >
      <Icon size={18} aria-hidden="true" />
    </button>
  );
}

/** A count with a minus and a plus, for sets of statements and tax returns. */
function Counter({ label, price, value, min, onChange }: { label: string; price: string; value: number; min: number; onChange: (value: number) => void }) {
  return (
    <div role="group" aria-label={label} className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-sm font-medium text-neutral-800">{label}</p>
        <p className="text-sm text-neutral-600">{price}</p>
      </div>
      <div className="flex items-center gap-1">
        <StepButton label={`Fewer: ${label}, now ${value}`} icon={Minus} disabled={value <= min} onClick={() => onChange(value - 1)} />
        <span className="w-8 text-center text-base font-semibold tabular-nums text-neutral-900">{value}</span>
        <StepButton label={`More: ${label}, now ${value}`} icon={Plus} disabled={value >= MAX_COUNT} onClick={() => onChange(value + 1)} />
      </div>
    </div>
  );
}

function Quoted({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-neutral-800">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className={`h-5 w-5 flex-shrink-0 rounded accent-brand ${FOCUS}`} />
      <span className="flex-1 font-medium">{label}</span>
      <span className="text-neutral-600">quoted</span>
    </label>
  );
}

/** What a visitor can set once a service is on. Services with one plain price have nothing here. */
function Options({ id, plan, change }: { id: PricedService["id"]; plan: Plan; change: Change }) {
  if (id === "bookkeeping") {
    const choices = [
      { label: "Up to 100", price: `from ${rand(PRICES.bookkeeping)}`, high: false },
      { label: "More than 100", price: "quoted", high: true },
    ];
    return (
      <fieldset>
        <legend className="mb-2 text-sm font-medium text-neutral-800">Transactions a month</legend>
        <div className="grid grid-cols-2 gap-2">
          {choices.map(({ label, price, high }) => (
            <label
              key={label}
              className={`flex min-h-11 cursor-pointer flex-col justify-center rounded-lg border px-3 py-2 transition-colors focus-within:ring-2 focus-within:ring-brand-light focus-within:ring-offset-2 ${
                plan.highVolume === high ? "border-brand bg-brand text-white" : "border-neutral-300 bg-white text-neutral-800 hover:border-brand"
              }`}
            >
              <input type="radio" name="price-volume" checked={plan.highVolume === high} onChange={() => change({ highVolume: high })} className="sr-only" />
              <span className="text-sm font-semibold">{label}</span>
              <span className={`text-sm ${plan.highVolume === high ? "text-brand-100" : "text-neutral-600"}`}>{price}</span>
            </label>
          ))}
        </div>
      </fieldset>
    );
  }

  if (id === "payroll") {
    const set = (headcount: number) => change({ headcount });
    return (
      <div>
        <div className="flex items-end justify-between gap-3">
          <label htmlFor="price-employees" className="text-sm font-medium text-neutral-800">
            How many employees?
          </label>
          <p className="text-3xl font-bold leading-none tabular-nums text-brand">{plan.headcount}</p>
        </div>
        <div className="mt-2 flex items-center gap-3">
          <StepButton label="One employee fewer" icon={Minus} disabled={plan.headcount <= 1} onClick={() => set(plan.headcount - 1)} />
          <input
            id="price-employees"
            type="range"
            min={1}
            max={MAX_EMPLOYEES}
            value={plan.headcount}
            onChange={(e) => set(Number(e.target.value))}
            aria-valuetext={`${plan.headcount} ${plan.headcount === 1 ? "employee" : "employees"}, from ${rand(plan.headcount * PRICES.payrollPerEmployee)} a month`}
            className="price-range min-w-0 flex-1"
            style={{ "--fill": `${((plan.headcount - 1) / (MAX_EMPLOYEES - 1)) * 100}%` } as CSSProperties}
          />
          <StepButton label="One employee more" icon={Plus} disabled={plan.headcount >= MAX_EMPLOYEES} onClick={() => set(plan.headcount + 1)} />
        </div>
        <p className="mt-2 text-sm text-neutral-600">
          {plan.headcount} x {rand(PRICES.payrollPerEmployee)} a month. A minimum monthly fee applies, and your quote confirms it.
          {plan.headcount === MAX_EMPLOYEES && " More than 100 employees? Tell us when you ask for your quote."}
        </p>
      </div>
    );
  }

  if (id === "statements") {
    return <Counter label="Sets, one for each entity" price={`from ${rand(PRICES.statements)} per set`} value={plan.sets} min={1} onChange={(sets) => change({ sets })} />;
  }

  if (id === "tax") {
    return (
      <div className="space-y-3">
        <Counter label="Standard ITR12" price={`from ${rand(PRICES.itr12)} per return`} value={plan.itr12} min={0} onChange={(itr12) => change({ itr12 })} />
        <Counter label="ITR12 with crypto review" price={`from ${rand(PRICES.itr12Crypto)} per return`} value={plan.itr12Crypto} min={0} onChange={(itr12Crypto) => change({ itr12Crypto })} />
        <Counter label="Trust ITR12T" price={`from ${rand(PRICES.trustItr12t)} per return`} value={plan.trustItr12t} min={0} onChange={(trustItr12t) => change({ trustItr12t })} />
        <div className="border-t border-neutral-200 pt-1">
          <Quoted label="Company return (ITR14)" checked={plan.companyReturn} onChange={(companyReturn) => change({ companyReturn })} />
          <Quoted label="Provisional tax (IRP6)" checked={plan.provisional} onChange={(provisional) => change({ provisional })} />
        </div>
      </div>
    );
  }

  return null;
}

function ServiceRow({ service, plan, change }: { service: PricedService; plan: Plan; change: Change }) {
  const on = plan.on.includes(service.id);
  const hasOptions = service.id !== "secretarial" && service.id !== "cloud";
  const toggle = () => change({ on: SERVICE_IDS.filter((id) => (id === service.id ? !on : plan.on.includes(id))) });

  return (
    <li className={`overflow-hidden rounded-xl border bg-white shadow-card transition-colors ${on ? "border-brand" : "border-neutral-200"}`}>
      <h3 className="tracking-normal">
        <button
          type="button"
          role="switch"
          aria-checked={on}
          onClick={toggle}
          className="flex w-full items-center gap-3 px-3.5 py-3.5 text-left hover:bg-brand-50/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-light sm:gap-4 sm:px-5"
        >
          <PaperIcon id={service.id} className="w-9 flex-shrink-0 sm:w-11" />
          <span className="min-w-0 flex-1 sm:flex sm:items-center sm:justify-between sm:gap-4">
            <span className="block text-base font-semibold leading-snug text-neutral-900">{service.name}</span>
            <span className="block text-sm font-normal leading-snug text-neutral-600 sm:text-right">
              from <span className="text-base font-bold text-brand">{rand(service.from)}</span> <span className="sm:block">{service.period}</span>
            </span>
          </span>
          <span aria-hidden="true" className={`relative h-7 w-12 flex-shrink-0 rounded-full transition-colors ${on ? "bg-brand" : "bg-neutral-400"}`}>
            <span className={`absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${on ? "translate-x-5" : ""}`} />
          </span>
        </button>
      </h3>

      {on && hasOptions && (
        <div className="border-t border-neutral-200 bg-brand-50/50 px-3.5 py-4 sm:px-5">
          <Options id={service.id} plan={plan} change={change} />
        </div>
      )}

      <details className="group border-t border-neutral-200">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between px-3.5 text-sm font-medium text-brand hover:bg-brand-50/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-light sm:px-5 [&::-webkit-details-marker]:hidden">
          <span>
            What this covers<span className="sr-only">: {service.name}</span>
          </span>
          <ChevronDown size={16} aria-hidden="true" className="transition-transform group-open:rotate-180" />
        </summary>
        <div className="px-3.5 pb-4 pt-1 sm:px-5">
          <p className="text-sm leading-relaxed text-neutral-600">{service.desc}</p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {service.includes.map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm text-neutral-700">
                <Check size={16} aria-hidden="true" className="mt-0.5 flex-shrink-0 text-accent-dark" />
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm leading-relaxed text-neutral-600">{service.note}</p>
        </div>
      </details>
    </li>
  );
}

function Amount({ total, className }: { total: PlanTotal; className: string }) {
  if (total.amount === 0) return <span className="text-lg font-semibold text-neutral-700">Quoted</span>;
  return (
    <span className="whitespace-nowrap text-right text-neutral-600">
      <span className="text-sm">from </span>
      <span className={`font-bold tabular-nums text-brand ${className}`}>{rand(total.amount)}</span>
      {total.quoted > 0 && <span className="block text-sm">plus quoted work</span>}
    </span>
  );
}

export default function PriceBuilder() {
  const [plan, setPlan] = useState<Plan>(START_PLAN);
  const totals = useMemo(() => planTotals(plan), [plan]);
  const services = new Set(totals.flatMap((t) => t.lines.map((line) => line.service))).size;

  // Coming back from the contact form keeps what the visitor built.
  useEffect(() => {
    const saved = loadPlan();
    if (saved) setPlan(saved);
  }, []);

  const change: Change = (next) => setPlan((prev) => ({ ...prev, ...next }));
  const message = planMessage(plan);
  const spoken = totals.length
    ? `Your starting price: ${totals.map((t) => `${RHYTHM_LABEL[t.rhythm].toLowerCase()} ${totalText(t)}`).join(", ")}.`
    : "No services are switched on.";

  return (
    <div data-clarity-mask="True" className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
      <div className="lg:col-span-7">
        <div role="group" aria-label="Quick start" className="mb-4 flex flex-wrap items-center gap-2">
          <span className="w-full text-sm text-neutral-700 sm:mr-1 sm:w-auto">Quick start:</span>
          {QUICK_STARTS.map(({ label, plan: start }) => {
            const chosen = JSON.stringify(plan) === JSON.stringify(start);
            return (
              <button
                key={label}
                type="button"
                aria-pressed={chosen}
                onClick={() => setPlan(start)}
                className={`min-h-11 rounded-full border px-4 text-sm font-medium transition-colors ${
                  chosen ? "border-brand bg-brand text-white" : "border-brand/30 bg-white text-brand hover:border-brand"
                } ${FOCUS}`}
              >
                {label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setPlan(EMPTY_PLAN)}
            disabled={plan.on.length === 0}
            className={`min-h-11 rounded-full px-3 text-sm font-medium text-neutral-600 underline underline-offset-4 hover:text-brand disabled:text-neutral-400 disabled:no-underline ${FOCUS}`}
          >
            Clear all
          </button>
        </div>

        <ul className="space-y-3">
          {PRICED_SERVICES.map((service) => (
            <ServiceRow key={service.id} service={service} plan={plan} change={change} />
          ))}
        </ul>

        {/* Phones: the running total stays in view while the list scrolls. Room on the right for the WhatsApp button. */}
        <div className="sticky bottom-0 z-30 -mx-4 mt-3 border-t-2 border-accent bg-brand-dark py-2.5 pl-4 pr-20 text-white sm:-mx-6 sm:pl-6 sm:pr-36 lg:hidden">
          <a href="#your-price" className="flex min-h-11 items-center justify-between gap-3 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-light">
            {totals.length === 0 ? (
              <span className="text-sm text-brand-100">Switch on a service to see its price</span>
            ) : (
              <span className="flex min-w-0 flex-wrap gap-x-4 gap-y-0.5">
                {totals.map((total) => (
                  <span key={total.rhythm} className="text-sm leading-tight">
                    <span className="block text-xs text-brand-100">{RHYTHM_LABEL[total.rhythm]}</span>
                    <span className="font-bold tabular-nums">{total.amount === 0 ? "Quoted" : `${rand(total.amount)}${total.quoted ? " +" : ""}`}</span>
                  </span>
                ))}
              </span>
            )}
            <ChevronDown size={20} aria-hidden="true" className="flex-shrink-0 text-accent-light" />
            <span className="sr-only">See your price</span>
          </a>
        </div>
      </div>

      <section id="your-price" aria-labelledby="your-price-title" className="scroll-mt-20 lg:col-span-5">
        <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-card-hover lg:sticky lg:top-20">
          <div className="bg-gradient-to-br from-[#FFF6E1] via-[#FBFAF6] to-[#E6EFFB] px-6 pt-5 lg:pt-4">
            <div className="mx-auto max-w-md lg:max-w-xs">
              <PackArt on={plan.on} headcount={plan.headcount} />
            </div>
          </div>

          <div className="p-5 sm:p-6 lg:py-5">
            <h2 id="your-price-title" className="text-lg font-bold text-neutral-900">
              Your starting price
            </h2>
            <p role="status" className="sr-only">
              {spoken}
            </p>

            {totals.length === 0 ? (
              <p className="mt-3 text-base leading-relaxed text-neutral-600">
                Switch on the services you need and your starting price shows here.
              </p>
            ) : (
              <>
                <ul className="mt-2 divide-y divide-neutral-200">
                  {totals.map((total) => (
                    <li key={total.rhythm} className="py-3">
                      <div className="flex items-center gap-3">
                        <RhythmMark rhythm={total.rhythm} className="w-9 flex-shrink-0" />
                        <span className="flex-1 whitespace-nowrap text-sm font-semibold text-neutral-800">{RHYTHM_LABEL[total.rhythm]}</span>
                        <Amount total={total} className="text-2xl sm:text-3xl" />
                      </div>
                      <ul className="mt-1.5 space-y-1">
                        {total.lines.map((line) => (
                          <li key={line.label} className="flex items-baseline justify-between gap-3 text-sm text-neutral-600">
                            <span>{line.label}</span>
                            <span className="flex-shrink-0 tabular-nums">{line.amount === null ? "quoted" : rand(line.amount)}</span>
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ul>
                {services > 1 && (
                  <p className="rounded-lg bg-[#FFF6E1] px-4 py-3 text-sm leading-relaxed text-neutral-800">
                    Bundled packages are always cheaper than individual service rates. We work yours out in your quote.
                  </p>
                )}
              </>
            )}

            <div className="mt-4 grid gap-2.5 xl:grid-cols-2">
              <Link href="/contact" onClick={() => savePlan(message ? plan : null)} className="btn-primary min-h-12 text-base xl:px-3 xl:text-sm">
                {message ? "Get my written quote" : "Book a free consultation"}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <a
                href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(message || "Hi, I'd like to book a consultation")}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  try {
                    sendGAEvent("event", "whatsapp_click", { location: "PriceBuilder" });
                  } catch {
                    // Analytics must never break the link.
                  }
                }}
                className="btn-outline min-h-12 text-base xl:px-3 xl:text-sm"
              >
                <MessageSquare size={16} aria-hidden="true" />
                {message ? "Send it on WhatsApp" : "Chat on WhatsApp"}
              </a>
            </div>

            {needsSoftware(plan) && <p className="mt-4 text-sm leading-relaxed text-neutral-800">{SOFTWARE_NOTE}</p>}
            <p className={`${needsSoftware(plan) ? "mt-2" : "mt-4"} text-sm leading-relaxed text-neutral-600`}>
              This is a starting price, not a quote. Your choices stay in your browser until you send them.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
