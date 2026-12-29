import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import CTABlock from "@/components/shared/CTABlock";
import PriceBuilder from "@/components/pricing/PriceBuilder";
import RhythmMark from "@/components/pricing/RhythmMark";
import { SITE } from "@/lib/site";
import { buildBreadcrumbSchema } from "@/lib/metadata";
import { PRICED_SERVICES, PRICES, RHYTHM_LABEL, rand, type Rhythm } from "@/lib/pricing";

export const metadata: Metadata = {
  title: { absolute: "Transparent Accounting & Tax Pricing | Sikatrix Business Accountants" },
  description:
    "Build your own starting price for bookkeeping, payroll, annual financial statements and tax returns. Fixed fees, and a written quote before any work begins.",
  alternates: { canonical: "https://www.sikatrix.com/pricing" },
};

const RHYTHMS: { rhythm: Rhythm; what: string }[] = [
  { rhythm: "month", what: "Bookkeeping and payroll" },
  { rhythm: "year", what: "Statements, tax and CIPC" },
  { rhythm: "once", what: "Cloud accounting setup" },
];

const QUOTED = [
  "Company tax returns (ITR14)",
  "Provisional tax (IRP6)",
  "Bookkeeping above 100 transactions a month",
  "Several entities, or a complex structure",
];

const STEPS = [
  { title: "Send us what you built", text: "Use the form or WhatsApp. Add anything we should know." },
  { title: "Talk to us, free, for 30 minutes", text: "We assess your needs. There is no obligation." },
  { title: "Get a written, fixed-fee quote", text: "You have it within one business day, before any work begins." },
];

const FAQS = [
  {
    q: "Is the price I build a quote?",
    a: "No. It adds up our published starting prices, so you know where your fee begins. The final fee depends on complexity, documentation and the work required, and you get it in writing before any work begins.",
  },
  {
    q: "Do you charge by the hour?",
    a: `Fixed fees are our default for ongoing and once-off work. Hourly billing at ${rand(PRICES.hourly)} per hour applies only to advice, SARS audits, and objections, so you still know the cost of routine work before we start.`,
  },
  {
    q: "Can I bundle services for a better rate?",
    a: "Yes. Most clients combine bookkeeping, payroll, and tax under a single monthly retainer. Bundled packages are always cheaper than individual service rates, so ask us for a tailored quote.",
  },
  {
    q: "What if my transaction volume is higher than your base tier?",
    a: "We tier pricing by transaction volume and entity complexity. The prices above are starting points. Book a free consultation and we'll quote accurately for your specific business.",
  },
  {
    q: "Is the accounting software included?",
    a: "No. You hold your own subscription, such as Xero or SimplePay, and pay the provider directly. Our fees cover our work.",
  },
  {
    q: "Do you add VAT?",
    a: "No. Sikatrix is not VAT registered, so all fees are quoted without VAT.",
  },
];

/** One schema.org offer. The prices are starting prices, so each is a minimum. */
function offer(price: number, period: string, name?: string) {
  return {
    "@type": "Offer",
    ...(name ? { name } : {}),
    priceCurrency: "ZAR",
    priceSpecification: {
      "@type": "PriceSpecification",
      minPrice: price,
      priceCurrency: "ZAR",
      description: `${name ? `${name}: from` : "From"} ${rand(price)} ${period}`,
    },
    url: "https://www.sikatrix.com/pricing",
    availability: "https://schema.org/InStock",
    areaServed: { "@type": "State", name: "Gauteng" },
  };
}

export default function PricingPage() {
  const offersSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Accounting and Tax Service Pricing, Sikatrix Business Accountants",
    itemListElement: PRICED_SERVICES.map((svc, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      item: {
        "@type": "Service",
        name: svc.name,
        description: svc.desc,
        provider: { "@type": "AccountingService", name: "Sikatrix Business Accountants", url: "https://www.sikatrix.com" },
        offers: svc.tiers ? svc.tiers.map((tier) => offer(tier.price, svc.period, tier.label)) : offer(svc.from, svc.period),
      },
    })),
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  };

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", url: SITE.url },
    { name: "Pricing", url: `${SITE.url}/pricing` },
  ]);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(offersSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      {/* Header: what the page does, and how often each kind of price is charged */}
      <section className="relative overflow-hidden bg-brand-dark text-white">
        <div className="absolute inset-0 opacity-[0.045] [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:28px_28px]" />
        <div className="container-page relative py-8 md:py-12">
          <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-xs text-brand-100">
            <Link href="/" className="transition-colors hover:text-white">
              Home
            </Link>
            <ChevronRight size={11} aria-hidden="true" className="opacity-60" />
            <span className="text-white">Pricing</span>
          </nav>
          <div className="grid items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h1 className="text-balance text-3xl font-bold leading-tight text-white sm:text-4xl md:text-5xl">
                Build your own accounting price
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-brand-100">
                Switch on what you need and see where your fee starts. Our fees are fixed, and you get a written quote
                before any work begins.
              </p>
            </div>
            <ul className="grid grid-cols-3 gap-3 border-t border-white/15 pt-5 sm:gap-6 lg:col-span-5 lg:border-t-0 lg:pt-0">
              {RHYTHMS.map(({ rhythm, what }) => (
                <li key={rhythm}>
                  <RhythmMark rhythm={rhythm} dark className="h-9 sm:h-12" />
                  <p className="mt-2.5 text-sm font-semibold text-white">{RHYTHM_LABEL[rhythm]}</p>
                  <p className="text-xs leading-snug text-brand-100 sm:text-sm">{what}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section aria-label="Price builder" className="border-t-[3px] border-accent bg-brand-tint py-6 md:py-10">
        <div className="container-page">
          <PriceBuilder />
        </div>
      </section>

      {/* What the total leaves out, and what happens next */}
      <section className="bg-brand py-12 text-white md:py-16">
        <div className="container-page grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <h2 className="text-2xl font-bold text-white md:text-3xl">Not in the total</h2>
            <p className="mt-3 text-base leading-relaxed text-brand-100">
              We quote these once we have assessed your needs.
            </p>
            <ul className="mt-5 divide-y divide-white/15 border-y border-white/15">
              {QUOTED.map((item) => (
                <li key={item} className="flex items-baseline justify-between gap-4 py-3 text-base">
                  <span>{item}</span>
                  <span className="flex-shrink-0 text-sm text-brand-100">quoted</span>
                </li>
              ))}
              <li className="flex items-baseline justify-between gap-4 py-3 text-base">
                <span>Advice, SARS audits and objections</span>
                <span className="flex-shrink-0 font-bold text-accent-light">{rand(PRICES.hourly)} an hour</span>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-7 lg:border-l lg:border-white/15 lg:pl-12">
            <h2 className="text-2xl font-bold text-white md:text-3xl">From starting price to fixed quote</h2>
            <ol className="mt-6 space-y-6">
              {STEPS.map(({ title, text }, i) => (
                <li key={title} className="flex gap-4">
                  <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full border-2 border-accent-light text-base font-bold text-accent-light">
                    {i + 1}
                  </span>
                  <div className="pt-0.5">
                    <h3 className="text-lg font-semibold text-white">{title}</h3>
                    <p className="mt-0.5 text-base leading-relaxed text-brand-100">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-8 border-t border-white/15 pt-5 text-sm leading-relaxed text-brand-100">
              All fees are starting prices, quoted without VAT. Sikatrix is not VAT registered. Final fees depend on
              complexity, documentation, and the work required.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-brand-tint py-12 md:py-16">
        <div className="container-page grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-8">
            <h2 className="text-2xl font-bold text-neutral-900 md:text-3xl">About our fees</h2>
            <dl className="mt-6 grid gap-4 sm:grid-cols-2">
              {FAQS.map((faq, i) => (
                <div key={faq.q} className={`rounded-xl border border-neutral-200 bg-white p-5 ${i === 0 || i === FAQS.length - 1 ? "sm:col-span-2" : ""}`}>
                  <dt className="text-base font-semibold text-neutral-900">{faq.q}</dt>
                  <dd className="mt-2 text-sm leading-relaxed text-neutral-600">{faq.a}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="lg:col-span-4">
            <div className="rounded-xl border-2 border-accent bg-white p-6 lg:mt-16">
              <p className="text-sm font-semibold text-accent-dark">For accounting firms</p>
              <h2 className="mt-1 text-xl font-bold text-neutral-900">AI Visibility Audit</h2>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                A monthly check of what AI assistants say about your practice and of the SARS figures on your website.
                First baseline report free, then R499 per website per month, by invoice and EFT.
              </p>
              <Link href="/ai-visibility-audit" className="btn-outline mt-5">
                See the audit
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-brand-tint pb-14 md:pb-20">
        <div className="container-page">
          <CTABlock />
        </div>
      </section>
    </>
  );
}
