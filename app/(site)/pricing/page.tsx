import type { Metadata } from "next";
import Link from "next/link";
import { Check, Phone } from "lucide-react";
import PageHero from "@/components/shared/PageHero";
import CTABlock from "@/components/shared/CTABlock";
import Reveal from "@/components/Reveal";
import { SITE } from "@/lib/site";
import { buildBreadcrumbSchema } from "@/lib/metadata";

export const metadata: Metadata = {
  title: { absolute: "Transparent Accounting & Tax Pricing | Sikatrix Business Accountants" },
  description:
    "Simple, fixed-fee pricing for bookkeeping, payroll, annual financial statements, and tax services. No surprises — get a custom quote tailored to your business.",
  alternates: { canonical: "https://www.sikatrix.com/pricing" },
};

type PricingService = {
  name: string;
  from: string;
  period: string;
  desc: string;
  includes: string[];
  note?: string;
  tiers?: { label: string; price: string }[];
};

const SERVICES: PricingService[] = [
  {
    name: "Annual Financial Statements",
    from: "R 2 500",
    period: "per set",
    desc: "Compiled or reviewed financial statements prepared in accordance with IFRS for SMEs.",
    includes: [
      "Income statement & balance sheet",
      "Notes to the financial statements",
      "Director / member sign-off pack",
      "Submission-ready AFS for CIPC or lenders",
    ],
    note: "Price varies by entity type (sole prop / CC / Pty Ltd) and transaction volume.",
  },
  {
    name: "Monthly Bookkeeping",
    from: "R 1 800",
    period: "/ month",
    desc: "Ongoing cloud bookkeeping — your books are up to date, every month, without the overhead of an in-house bookkeeper.",
    includes: [
      "Bank reconciliation & transaction coding",
      "Accounts payable & receivable tracking",
      "Monthly management report",
      "VAT return preparation & submission",
    ],
    note: "Based on up to 100 transactions/month. Multi-entity and high-volume rates available.",
  },
  {
    name: "Payroll Administration",
    from: "R 85",
    period: "/ employee / month",
    desc: "Fully managed payroll — we handle the calculations, submissions, and compliance so your team gets paid accurately and on time.",
    includes: [
      "Monthly payslips (SimplePay / Sage)",
      "PAYE, UIF & SDL calculations",
      "EMP201 submission to SARS",
      "IRP5 / IT3(a) certificates at year-end",
    ],
    note: "Minimum monthly fee applies. Annual EMP501 reconciliation billed separately.",
  },
  {
    name: "Tax Returns",
    from: "R950",
    period: "per return",
    desc: "Accurate, on-time SARS submissions for individuals, trusts, and companies.",
    tiers: [
      { label: "Standard ITR12", price: "R950" },
      { label: "ITR12 with crypto review", price: "R2,500" },
      { label: "Trust ITR12T", price: "R3,500" },
    ],
    includes: [
      "ITR12 (individual / sole proprietor)",
      "ITR14 (company)",
      "IRP6 provisional tax (2× per year)",
      "SARS correspondence handled on your behalf",
    ],
    note: "Starting prices per return. Company (ITR14) and provisional tax (IRP6) are quoted on assessment. Final fees depend on complexity, documentation, and the work required.",
  },
  {
    name: "Company Secretarial",
    from: "R 1 200",
    period: "/ year",
    desc: "Keep your CIPC records current and your company compliant — without the admin headache.",
    includes: [
      "Annual return submission (CIPC)",
      "Director changes & share transfer resolutions",
      "MOI amendments",
      "New company registration (CIPC)",
    ],
    note: "Annual return fee covers standard Pty Ltd and CC. Complex structures quoted separately.",
  },
  {
    name: "Cloud Accounting Setup",
    from: "R 3 500",
    period: "once-off",
    desc: "Get set up on QuickBooks Online, Xero, or Sage Business Cloud — properly configured from day one.",
    includes: [
      "Platform selection & licence setup",
      "Chart of accounts configuration",
      "Bank feed integration",
      "Staff training (up to 2 users)",
    ],
    note: "Migration from spreadsheets or a legacy system included. Opening balance import billed at cost.",
  },
];

const FAQS = [
  {
    q: "Do you charge by the hour?",
    a: "Fixed fees are our default for ongoing and once-off work. Hourly billing at R950 per hour applies only to advice, SARS audits, and objections, so you still know the cost of routine work before we start.",
  },
  {
    q: "Can I bundle services for a better rate?",
    a: "Yes. Most clients combine bookkeeping, payroll, and tax under a single monthly retainer. Bundled packages are always cheaper than individual service rates — ask us for a tailored quote.",
  },
  {
    q: "What if my transaction volume is higher than your base tier?",
    a: "We tier pricing by transaction volume and entity complexity. The rates above are starting points. Book a free consultation and we'll quote accurately for your specific business.",
  },
];

export default function PricingPage() {
  const offersSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Accounting and Tax Service Pricing, Sikatrix Business Accountants",
    itemListElement: SERVICES.map((svc, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      item: {
        "@type": "Service",
        name: svc.name,
        description: svc.desc,
        provider: { "@type": "AccountingService", name: "Sikatrix Business Accountants", url: "https://www.sikatrix.com" },
        offers: svc.tiers
          ? svc.tiers.map((tier) => ({
              "@type": "Offer",
              name: tier.label,
              priceCurrency: "ZAR",
              priceSpecification: {
                "@type": "PriceSpecification",
                minPrice: Number(tier.price.replace(/[^0-9]/g, "")),
                priceCurrency: "ZAR",
                description: `${tier.label}: from ${tier.price} ${svc.period}`,
              },
              url: "https://www.sikatrix.com/pricing",
              availability: "https://schema.org/InStock",
              areaServed: { "@type": "State", name: "Gauteng" },
            }))
          : {
              "@type": "Offer",
              priceCurrency: "ZAR",
              priceSpecification: {
                "@type": "PriceSpecification",
                minPrice: Number(svc.from.replace(/[^0-9]/g, "")),
                priceCurrency: "ZAR",
                description: `From ${svc.from} ${svc.period}`,
              },
              url: "https://www.sikatrix.com/pricing",
              availability: "https://schema.org/InStock",
              areaServed: { "@type": "State", name: "Gauteng" },
            },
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
      <PageHero
        label="Pricing"
        title="Simple, Transparent Fees"
        subtitle="Fixed-fee accounting is our default, so you know what you are paying before we start. Hourly billing at R950 per hour applies only to advice, SARS audits, and objections."
        crumbs={[{ label: "Pricing" }]}
        size="sm"
        bgImage="/photos/blog/hr-payroll-laptop-review.jpg"
      />

      {/* Intro note */}
      <section className="py-10 bg-neutral-50 border-t-[3px] border-neutral-200 border-b border-neutral-200">
        <div className="container-page max-w-2xl text-center">
          <p className="text-sm text-neutral-600 leading-relaxed">
            The prices below are <strong className="text-neutral-800">starting-from guides</strong> — your actual fee depends on
            transaction volume, entity type, and the services you need. Every new client receives a{" "}
            <strong className="text-neutral-800">free 30-minute consultation</strong> and a written fixed-fee quote before any
            work begins.
          </p>
          <p className="text-xs text-neutral-500 leading-relaxed mt-3">
            All fees are quoted without VAT. Sikatrix is not VAT registered. All fees are starting prices, and final fees depend on complexity, documentation, and the work required.
          </p>
        </div>
      </section>

      {/* Service pricing cards */}
      <section className="py-16 md:py-20 bg-neutral-50">
        <div className="container-page">
          <Reveal className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {SERVICES.map((svc) => (
              <div key={svc.name} className="card p-7 flex flex-col">
                <div className="mb-4">
                  <h2 className="text-sm font-semibold text-neutral-900 mb-1">{svc.name}</h2>
                  <p className="text-xs text-neutral-500 leading-relaxed">{svc.desc}</p>
                </div>

                <div className="mb-5">
                  {svc.tiers ? (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs text-neutral-400 font-medium">Starting prices</span>
                        <span className="text-2xs text-neutral-400">{svc.period}</span>
                      </div>
                      {svc.tiers.map((tier) => (
                        <div key={tier.label} className="flex items-center justify-between gap-2">
                          <span className="text-xs font-medium text-neutral-700">{tier.label}</span>
                          <span className="text-sm font-bold text-brand">{tier.price}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex items-baseline gap-1">
                      <span className="text-xs text-neutral-400 font-medium">from</span>
                      <span className="text-2xl font-bold text-brand">{svc.from}</span>
                      <span className="text-xs text-neutral-400">{svc.period}</span>
                    </div>
                  )}
                </div>

                <ul className="space-y-2 mb-5 flex-1">
                  {svc.includes.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-xs text-neutral-600">
                      <Check size={12} className="text-brand mt-0.5 flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>

                {svc.note && (
                  <p className="text-2xs text-neutral-400 leading-relaxed border-t border-neutral-100 pt-4 mt-auto">
                    {svc.note}
                  </p>
                )}
              </div>
            ))}
          </Reveal>

          {/* For accounting firms */}
          <div className="mt-12 card p-7 border-2 border-brand/20 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="max-w-xl">
              <p className="text-2xs font-semibold uppercase tracking-widest text-accent mb-2">For accounting firms</p>
              <h2 className="text-base font-semibold text-neutral-900 mb-1">AI Visibility Audit</h2>
              <p className="text-xs text-neutral-600 leading-relaxed">
                A monthly check of what AI assistants say about your practice and of the SARS figures on your website.
                First baseline report free, then R499 per website per month, by invoice and EFT.
              </p>
            </div>
            <Link href="/ai-visibility-audit" className="btn-primary text-sm whitespace-nowrap self-start md:self-auto">
              See the audit
            </Link>
          </div>

          {/* Quote CTA */}
          <div className="mt-12 rounded-xl bg-brand/5 border border-brand/10 p-8 text-center">
            <h3 className="text-base font-semibold text-neutral-900 mb-2">
              Need an exact quote for your business?
            </h3>
            <p className="text-sm text-neutral-500 mb-6 max-w-md mx-auto">
              Book a free consultation — we'll assess your needs and give you a written, fixed-fee quote
              within one business day.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/contact" className="btn-primary text-sm">
                Book Free Consultation
              </Link>
              <a href={`tel:${SITE.phoneRaw}`} className="btn-outline text-sm flex items-center gap-2">
                <Phone size={13} />
                {SITE.phone}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing FAQs */}
      <section className="py-14 bg-neutral-50">
        <div className="container-page max-w-2xl">
          <span className="section-label">Common questions</span>
          <h2 className="section-title mt-2 mb-8">About our fees</h2>
          <div className="divide-y divide-neutral-100">
            {FAQS.map((faq) => (
              <div key={faq.q} className="py-5">
                <h3 className="text-sm font-semibold text-neutral-900 mb-2">{faq.q}</h3>
                <p className="text-sm text-neutral-500 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-neutral-50">
        <div className="container-page">
          <CTABlock />
        </div>
      </section>
    </>
  );
}
