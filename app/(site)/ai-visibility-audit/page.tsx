import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle } from "lucide-react";
import CTABlock from "@/components/shared/CTABlock";
import { DEFAULT_OG_IMAGE, buildFAQSchema } from "@/lib/metadata";
import { HeroArt } from "@/components/graphics/LedgerArt";

export const metadata: Metadata = {
  title: { absolute: "AI Visibility and Tax Figure Audit for Accounting Firms | Sikatrix" },
  description:
    "A monthly check of what AI assistants say about your accounting practice, and of the SARS figures on your website. Free first baseline report, then R499 per website per month.",
  alternates: { canonical: "https://www.sikatrix.com/ai-visibility-audit" },
  openGraph: {
    title: "AI Visibility and Tax Figure Audit for Accounting Firms | Sikatrix",
    description: "What AI assistants say about your practice, and whether your website still shows old SARS figures.",
    type: "website",
    url: "https://www.sikatrix.com/ai-visibility-audit",
    images: [DEFAULT_OG_IMAGE],
  },
};

const CHECKS = [
  {
    area: "Content quality",
    title: "Tax figures on your website",
    text: "We read your public pages for SARS figures that have changed, such as the compulsory VAT registration threshold of R2.3 million from 1 April 2026, the R120,000 voluntary registration minimum, the UIF earnings ceiling and EMP501 dates.",
  },
  {
    area: "AI citations",
    title: "What AI assistants say about you",
    text: "We ask ChatGPT, Microsoft Copilot, Perplexity and Google's AI Mode the same set of questions a client would ask, and record whether your practice appears, whether the facts are right, and which page is cited.",
  },
  {
    area: "Discovery",
    title: "Your listings",
    text: "We compare your name, address, phone number and services on Google Business Profile, Bing Places, the Xero and QuickBooks advisor directories and LinkedIn.",
  },
  {
    area: "Accessibility to AI tools",
    title: "Whether AI tools can read your site",
    text: "We check your robots.txt, whether you have an llms.txt file, and whether your homepage tells search engines and AI tools that you are an accounting practice.",
  },
];

const FAQS = [
  {
    question: "Do you fix the problems you find?",
    answer:
      "No. The audit is a report. You or your web developer make the changes. Fixes to your website are not included in the price.",
  },
  {
    question: "Do you need access to my website or systems?",
    answer: "No. We only look at pages and listings anyone can see. We do not need a login, and we do not collect client data.",
  },
  {
    question: "Can you guarantee that AI assistants will recommend my practice?",
    answer:
      "No. Nobody controls what AI assistants say, and we make no promise about rankings or mentions. The audit shows where you stand each month and what we found.",
  },
  {
    question: "How do I pay?",
    answer: "The first baseline report is free. After that it is R499 per website per month, by invoice and EFT only.",
  },
];

const faqSchema = buildFAQSchema(FAQS);

const serviceSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "AI visibility and tax figure audit for accounting firms",
  serviceType: "Website and AI visibility audit",
  url: "https://www.sikatrix.com/ai-visibility-audit",
  areaServed: "ZA",
  provider: { "@type": "AccountingService", name: "Sikatrix Business Accountants", url: "https://www.sikatrix.com" },
  offers: [
    { "@type": "Offer", name: "First baseline report", price: "0", priceCurrency: "ZAR" },
    { "@type": "Offer", name: "Monthly audit, per website", price: "499", priceCurrency: "ZAR" },
  ],
};

export default function AiVisibilityAuditPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <section className="bg-brand-dark py-10 md:py-16">
        <div className="container-page relative">
          <HeroArt />
          <nav className="flex items-center gap-2 text-xs text-brand-100 mb-5">
            <Link href="/" className="hover:text-white">Home</Link>
            <span>/</span>
            <span className="text-white">AI Visibility Audit</span>
          </nav>
          <span className="section-label text-accent-light mb-3 inline-block">For accounting firms</span>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-3 leading-snug">
            AI Visibility and Tax Figure Audit
            <span className="block text-lg font-normal text-brand-100 mt-1">Does AI know your practice, and is your website up to date?</span>
          </h1>
          <p className="text-sm text-brand-100 max-w-2xl">
            Clients can now ask an AI assistant to recommend an accountant. Each month we check what those assistants say about
            your practice, and whether your website still shows SARS figures that have changed. Run by Daniel Amoah, SAIPA
            Professional Accountant (SA) #45969 and SARS registered tax practitioner.
          </p>
        </div>
      </section>

      <section className="py-10 md:py-16 bg-brand-tint">
        <div className="container-page">
          <h2 className="section-title mb-7">What we check every month</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {CHECKS.map((c) => (
              <div key={c.title} className="card p-5">
                <p className="text-2xs font-semibold uppercase tracking-widest text-accent-ink mb-1">{c.area}</p>
                <p className="flex items-center gap-2 text-sm font-semibold text-neutral-900 mb-2">
                  <CheckCircle size={16} className="text-accent-ink flex-shrink-0" /> {c.title}
                </p>
                <p className="text-sm text-neutral-600 leading-relaxed">{c.text}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 grid gap-5 lg:grid-cols-3">
            <div className="rounded-xl border border-neutral-200 bg-white p-7">
              <h2 className="mb-3 text-xl font-semibold text-neutral-900">What you get</h2>
              <p className="text-base text-neutral-700 leading-relaxed">
                A one-page report: what is wrong, what to fix first, and what changed since last month, set out under the four areas
                above. Daniel Amoah reviews every finding before the report reaches you, and findings you have already reviewed are
                shown apart from new ones.
              </p>
            </div>
            <div className="rounded-xl bg-gradient-to-br from-brand to-brand-dark p-7 text-white">
              <h2 className="mb-3 text-xl font-semibold text-white">Price</h2>
              <ul className="space-y-3 text-base leading-relaxed text-brand-100">
                <li><strong className="text-white">First baseline report:</strong> free, so you see your own findings before you pay anything.</li>
                <li><strong className="text-white">Monthly audit:</strong> R499 per website per month.</li>
                <li><strong className="text-white">Payment:</strong> by invoice and EFT only. We do not take card payments.</li>
                <li><strong className="text-white">Not included:</strong> fixing what we find. You or your web developer make the changes.</li>
              </ul>
            </div>
            <div className="rounded-xl border border-neutral-200 bg-white p-7">
              <h2 className="mb-3 text-xl font-semibold text-neutral-900">We ran it on our own site first</h2>
              <p className="text-base text-neutral-700 leading-relaxed">
                The weekly figure check found that our own VAT calculator page still gave the voluntary VAT registration minimum
                as R50,000. The figure has been R120,000 since 1 April 2026. We corrected the page in December 2026.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-10 md:py-14 bg-brand-tint border-t border-neutral-200">
        <div className="container-page">
          <h2 className="section-title mb-7">Frequently asked questions</h2>
          <div className="grid gap-5 md:grid-cols-2">
            {FAQS.map((item) => (
              <div key={item.question} className="rounded-xl border border-neutral-200 bg-white p-6">
                <h3 className="text-base font-semibold text-neutral-900 mb-2">{item.question}</h3>
                <p className="text-sm text-neutral-600 leading-relaxed">{item.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-10 md:py-14 bg-brand-tint border-t border-neutral-200">
        <div className="container-page">
          <CTABlock
            title="Ask for your free baseline report"
            subtitle="Tell us your practice name and website address. We send the first report by email, with no obligation."
            primaryLabel="Ask for a free report"
            primaryHref="/contact?service=ai-visibility-audit"
          />
        </div>
      </section>
    </>
  );
}
