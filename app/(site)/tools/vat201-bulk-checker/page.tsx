import type { Metadata } from "next";
import Link from "next/link";
import Vat201BulkChecker from "@/components/tools/Vat201BulkChecker";
import CTABlock from "@/components/shared/CTABlock";
import { buildFAQSchema } from "@/lib/metadata";
import { VAT201_SOURCE } from "@/lib/rules/vat201-check";
import { HeroArt } from "@/components/graphics/LedgerArt";

export const metadata: Metadata = {
  title: { absolute: "Bulk VAT201 Checker for Bookkeepers South Africa | Sikatrix" },
  description:
    "Check many VAT201 returns at once before they go to SARS. Paste or open a CSV, see which returns have errors, and download the results. Figures never leave your browser.",
  alternates: { canonical: "https://www.sikatrix.com/tools/vat201-bulk-checker" },
};

const appSchema = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Bulk VAT201 Checker (South Africa)",
  description: "Batch pre-submission check of South African VAT201 returns for bookkeepers and accounting firms.",
  url: "https://www.sikatrix.com/tools/vat201-bulk-checker",
  applicationCategory: "FinanceApplication",
  operatingSystem: "Any",
  offers: { "@type": "Offer", price: "249", priceCurrency: "ZAR", description: "Firm access per month; the first 3 returns per batch are free" },
  provider: { "@type": "AccountingService", name: "Sikatrix Business Accountants", url: "https://www.sikatrix.com" },
};

const FAQS = [
  {
    question: "What does the bulk checker check on each return?",
    answer:
      "The same checks as the free VAT201 checker: fields 13, 19 and 20 add up, field 4 is 15/115 of field 1, and exports, imports, bad debts and refund claims are flagged for review.",
  },
  {
    question: "Are my clients' figures uploaded?",
    answer:
      "No. The CSV is read and checked in your browser. Only your firm's access key, if you enter one, is checked with Sikatrix. The key is encrypted and carries only your firm name and end date, nothing about your clients. The check that unlocks the larger batch runs in your browser, so it is a convenience for paying firms, not a security control.",
  },
  {
    question: "What does firm access cost?",
    answer:
      "R249 per month per firm, with the first month free, paid by invoice and EFT. Without a key you can check the first 3 returns in each batch.",
  },
  {
    question: "How do I lay out the CSV?",
    answer:
      "Download the template. The first column is the client name or code, followed by one column per VAT201 field number. Leave a cell empty when the field is not completed.",
  },
];

const faqSchema = buildFAQSchema(FAQS);

export default function Vat201BulkCheckerPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <section className="bg-brand-dark py-10 md:py-16">
        <div className="container-page relative">
          <HeroArt />
          <nav className="flex items-center gap-2 text-xs text-brand-100 mb-5">
            <Link href="/" className="hover:text-white">Home</Link>
            <span>/</span>
            <Link href="/tools" className="hover:text-white">Tools</Link>
            <span>/</span>
            <span className="text-white">Bulk VAT201 Checker</span>
          </nav>
          <span className="section-label text-accent-light mb-3 inline-block">For bookkeepers and firms</span>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-3 leading-snug">
            Bulk VAT201 Checker
            <span className="block text-lg font-normal text-brand-100 mt-1">Check every client&apos;s return in one go</span>
          </h1>
          <p className="text-sm text-brand-100 max-w-2xl">
            Paste or open a CSV of your clients&apos; VAT201 figures and see which returns need fixing before they reach SARS.
            It checks arithmetic only, not the VAT treatment of transactions. Field numbers follow the SARS VAT201 completion guide.
          </p>
        </div>
      </section>

      <section className="py-10 md:py-16 bg-brand-tint">
        <div className="container-page">
          <div className="grid lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2">
              <Vat201BulkChecker />
            </div>
            <div className="space-y-5 lg:sticky lg:top-24">
              <div className="card p-5">
                <p className="text-2xs font-semibold uppercase tracking-widest text-accent-ink mb-2">Firm access</p>
                <p className="text-sm font-semibold text-neutral-900 mb-1">R249 per month per firm</p>
                <p className="text-xs text-neutral-600 mb-4 leading-relaxed">
                  First month free. Up to 500 returns per batch. Paid by invoice and EFT.
                </p>
                <Link href="/contact?service=bulk-vat201-checker" className="text-sm font-semibold text-brand hover:underline">
                  Ask for firm access →
                </Link>
              </div>
              <div className="card p-5">
                <p className="text-2xs font-semibold uppercase tracking-widest text-accent-ink mb-3">Related Tools</p>
                <ul className="space-y-2">
                  <li><Link href="/tools/vat201-checker" className="text-sm text-brand hover:underline">VAT201 Return Checker (one return) →</Link></li>
                  <li><Link href="/tools/client-deadline-calendar" className="text-sm text-brand hover:underline">Client Deadline Calendar →</Link></li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-10 md:py-14 bg-brand-tint border-t border-neutral-200">
        <div className="container-page max-w-3xl">
          <h2 className="text-xl font-semibold text-neutral-900 mb-8">Frequently asked questions</h2>
          <div className="space-y-6">
            {FAQS.map((item) => (
              <div key={item.question} className="border-b border-neutral-200 pb-6">
                <h3 className="text-sm font-semibold text-neutral-900 mb-2">{item.question}</h3>
                <p className="text-sm text-neutral-600 leading-relaxed">{item.answer}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 p-4 bg-white rounded-lg border border-neutral-200">
            <p className="text-sm text-neutral-600 leading-relaxed">
              <strong className="text-neutral-700">Source:</strong>{" "}
              <a href={VAT201_SOURCE.url} target="_blank" rel="noopener noreferrer" className="text-brand hover:underline">
                {VAT201_SOURCE.title}
              </a>.
            </p>
          </div>
        </div>
      </section>

      <section className="py-10 md:py-14 bg-brand-tint border-t border-neutral-200">
        <div className="container-page">
          <CTABlock />
        </div>
      </section>
    </>
  );
}
