import type { Metadata } from "next";
import Link from "next/link";
import ForPracticesCard from "@/components/marketing/ForPracticesCard";
import Vat201Checker from "@/components/tools/Vat201Checker";
import CTABlock from "@/components/shared/CTABlock";
import { DEFAULT_OG_IMAGE, buildFAQSchema } from "@/lib/metadata";
import { VAT201_SOURCE } from "@/lib/rules/vat201-check";
import { HeroArt } from "@/components/graphics/LedgerArt";

export const metadata: Metadata = {
  title: { absolute: "Free VAT201 Return Checker South Africa | Sikatrix" },
  description:
    "Check your VAT201 return before you submit it on SARS eFiling. Confirms fields 13, 19 and 20 add up, checks output tax against 15/115, and flags common errors. Free, and nothing leaves your browser.",
  alternates: { canonical: "https://www.sikatrix.com/tools/vat201-checker" },
  openGraph: {
    title: "Free VAT201 Return Checker South Africa | Sikatrix",
    description: "Check your VAT201 figures before you submit on eFiling. Free tool from Sikatrix Business Accountants.",
    type: "website",
    url: "https://www.sikatrix.com/tools/vat201-checker",
    images: [DEFAULT_OG_IMAGE],
  },
};

const appSchema = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "VAT201 Return Checker (South Africa)",
  description: "Free pre-submission check of a South African VAT201 return: totals, output tax fraction and common review points.",
  url: "https://www.sikatrix.com/tools/vat201-checker",
  applicationCategory: "FinanceApplication",
  operatingSystem: "Any",
  offers: { "@type": "Offer", price: "0", priceCurrency: "ZAR" },
  provider: { "@type": "AccountingService", name: "Sikatrix Business Accountants", url: "https://www.sikatrix.com" },
};

const FAQS = [
  {
    question: "What does the VAT201 checker check?",
    answer:
      "It confirms that field 13 equals fields 4 + 4A + 9 + 11 + 12, that field 19 equals fields 14 to 18, and that field 20 equals field 13 minus field 19. It also checks that field 4 is 15/115 of field 1, and flags exports, imports, bad debts and refund claims for review.",
  },
  {
    question: "Is field 1 on the VAT201 inclusive or exclusive of VAT?",
    answer:
      "Field 1 is the VAT-inclusive value of standard-rated supplies. Field 4 is then 15/115 of field 1. Capturing field 1 excluding VAT is a common reason the two do not agree.",
  },
  {
    question: "Does the checker submit my return to SARS?",
    answer:
      "No. Your figures stay in your browser and are never sent or stored. You still submit the return yourself on SARS eFiling.",
  },
  {
    question: "Which fields does the checker leave out?",
    answer:
      "Fields 5 to 8 and 10 (accommodation and change in use inputs) and the diesel refund fields 21 to 38 are not checked. Enter their output tax in fields 9 and 11 if they apply to you.",
  },
];

const faqSchema = buildFAQSchema(FAQS);

export default function Vat201CheckerPage() {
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
            <span className="text-white">VAT201 Checker</span>
          </nav>
          <span className="section-label text-accent-light mb-3 inline-block">Free Tool</span>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-3 leading-snug">
            VAT201 Return Checker
            <span className="block text-lg font-normal text-brand-100 mt-1">Check your figures before you submit</span>
          </h1>
          <p className="text-sm text-brand-100 max-w-2xl">
            Enter the amounts from your VAT201 return. The checker confirms the totals add up, tests your output tax against
            15/115, and points out items SARS often asks about. It checks arithmetic only: it does not review your supporting documents or the VAT treatment of your transactions, and it is not a tax review. Field numbers follow the SARS VAT201 completion guide.
          </p>
        </div>
      </section>

      <section className="py-10 md:py-16 bg-brand-tint">
        <div className="container-page">
          <div className="grid lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2">
              <Vat201Checker />
            </div>
            <div className="space-y-5 lg:sticky lg:top-24">
              <div className="card p-5">
                <p className="text-2xs font-semibold uppercase tracking-widest text-accent-ink mb-3">Related Tools</p>
                <ul className="space-y-2">
                  <li><Link href="/tools/vat201-bulk-checker" className="text-sm text-brand hover:underline">Bulk VAT201 Checker →</Link></li>
                  <li><Link href="/tools/vat-calculator" className="text-sm text-brand hover:underline">VAT Calculator →</Link></li>
                  <li><Link href="/tools/sars-compliance-calendar" className="text-sm text-brand hover:underline">SARS Compliance Calendar →</Link></li>
                </ul>
              </div>
              <div className="rounded-xl bg-accent p-5 text-brand-dark">
                <p className="text-sm font-semibold mb-1">Want a second pair of eyes?</p>
                <p className="text-sm mb-4 leading-relaxed">
                  We prepare and review VAT201 returns and handle SARS VAT verifications.
                </p>
                <Link href="/contact" className="inline-flex items-center gap-2 bg-brand-dark text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-brand transition-colors">
                  Book free consultation →
                </Link>
              </div>
              <ForPracticesCard />
            </div>
          </div>
        </div>
      </section>

      <section className="py-10 md:py-14 bg-brand-tint border-t border-neutral-200">
        <div className="container-page max-w-3xl">
          <h2 className="text-xl font-semibold text-neutral-900 mb-8">Frequently asked questions about the VAT201</h2>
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
              </a>. For advice on your specific VAT situation,{" "}
              <Link href="/contact" className="text-brand hover:underline">contact a registered tax practitioner</Link>.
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
