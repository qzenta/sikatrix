import type { Metadata } from "next";
import Link from "next/link";
import ForPracticesCard from "@/components/marketing/ForPracticesCard";
import ClientDeadlineCalendar from "@/components/tools/ClientDeadlineCalendar";
import CTABlock from "@/components/shared/CTABlock";
import { DEFAULT_OG_IMAGE, buildFAQSchema } from "@/lib/metadata";
import { HeroArt } from "@/components/graphics/LedgerArt";

export const metadata: Metadata = {
  title: { absolute: "Free Client Deadline Calendar for SARS and CIPC | Sikatrix" },
  description:
    "Build one client's SARS and CIPC deadline calendar from its entity type, year-end, VAT category and payroll, then add it to Google, Outlook or Apple Calendar. Free, and nothing leaves your browser.",
  alternates: { canonical: "https://www.sikatrix.com/tools/client-deadline-calendar" },
  openGraph: {
    title: "Free Client Deadline Calendar for SARS and CIPC | Sikatrix",
    description: "One client's SARS and CIPC deadlines as a calendar file. Free tool from Sikatrix Business Accountants.",
    type: "website",
    url: "https://www.sikatrix.com/tools/client-deadline-calendar",
    images: [DEFAULT_OG_IMAGE],
  },
};

const appSchema = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Client Deadline Calendar (South Africa)",
  description: "Free SARS and CIPC deadline calendar for one company, close corporation, trust or individual, downloadable as an .ics file.",
  url: "https://www.sikatrix.com/tools/client-deadline-calendar",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Any",
  offers: { "@type": "Offer", price: "0", priceCurrency: "ZAR" },
  provider: { "@type": "AccountingService", name: "Sikatrix Business Accountants", url: "https://www.sikatrix.com" },
};

const FAQS = [
  {
    question: "Which deadlines does the calendar include?",
    answer:
      "EMP201 and the EMP501 reconciliations for employers, VAT201 for the client's VAT category, provisional tax, the ITR14, annual financial statements and the CIPC annual return for companies and close corporations, and the SARS filing season dates for trusts and individuals. COIDA Return of Earnings dates are included for employers.",
  },
  {
    question: "How do I add the calendar to Google, Outlook or Apple Calendar?",
    answer:
      "Download the .ics file, then import it: in Google Calendar under Settings, Import and export; in Outlook under Add calendar, Upload from file; on a Mac or iPhone by opening the file. Each deadline carries a reminder 7 days before.",
  },
  {
    question: "Are my client's details sent anywhere?",
    answer: "No. The calendar is built in your browser and the file is created on your device. Nothing you enter is sent or stored.",
  },
  {
    question: "How are the dates worked out?",
    answer:
      "From published rules: SARS due dates with their weekend and public holiday shifts, the 12-month ITR14 rule, the six-month rule for annual financial statements, and the CIPC annual return windows for companies and close corporations. Dates marked indicative depend on SARS notices not yet published.",
  },
];

const faqSchema = buildFAQSchema(FAQS);

export default function ClientDeadlineCalendarPage() {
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
            <span className="text-white">Client Deadline Calendar</span>
          </nav>
          <span className="section-label text-accent-light mb-3 inline-block">Free Tool</span>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-3 leading-snug">
            Client Deadline Calendar
            <span className="block text-lg font-normal text-brand-100 mt-1">Every SARS and CIPC date for one client, in your own calendar</span>
          </h1>
          <p className="text-sm text-brand-100 max-w-2xl">
            Enter a client&apos;s entity type, year-end, VAT category and whether it runs payroll. The calendar lists its deadlines to
            February 2028 and gives you a file for Google, Outlook or Apple Calendar, with a reminder a week before each date.
          </p>
        </div>
      </section>

      <section className="py-10 md:py-16 bg-brand-tint">
        <div className="container-page">
          <div className="grid lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2">
              <ClientDeadlineCalendar />
            </div>
            <div className="space-y-5 lg:sticky lg:top-24">
              <div className="card p-5">
                <p className="text-2xs font-semibold uppercase tracking-widest text-accent-ink mb-3">Related Tools</p>
                <ul className="space-y-2">
                  <li><Link href="/tools/sars-compliance-calendar" className="text-sm text-brand hover:underline">SARS Compliance Calendar →</Link></li>
                  <li><Link href="/tools/vat201-checker" className="text-sm text-brand hover:underline">VAT201 Return Checker →</Link></li>
                  <li><Link href="/tools/provisional-tax-estimator" className="text-sm text-brand hover:underline">Provisional Tax Estimator →</Link></li>
                </ul>
              </div>
              <div className="rounded-xl bg-accent p-5 text-brand-dark">
                <p className="text-sm font-semibold mb-1">Rather not track it yourself?</p>
                <p className="text-sm mb-4 leading-relaxed">
                  We file VAT201, EMP201, provisional tax, ITR14 and CIPC returns for our clients.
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

      <section id="practice-feeds" className="py-10 md:py-14 bg-brand-tint border-t border-neutral-200">
        <div className="container-page max-w-3xl">
          <span className="text-xs font-semibold uppercase tracking-widest text-accent-ink border-b-2 border-accent pb-0.5 inline-block mb-2">For accounting practices</span>
          <h2 className="text-xl font-semibold text-neutral-900 mt-2 mb-3">Practice Deadline Feeds: every client in one live calendar</h2>
          <p className="text-sm text-neutral-600 leading-relaxed mb-4">
            Instead of one file per client, subscribe once in Google, Outlook or Apple Calendar and see every client&apos;s SARS and CIPC
            deadlines, each marked with your own client code. Because it is a subscription, dates we add or correct reach your calendar without a new download.
          </p>
          <ul className="text-sm text-neutral-700 space-y-1.5 mb-5">
            <li><strong>Up to 25 clients:</strong> R299 per month.</li>
            <li><strong>Up to 100 clients:</strong> R599 per month.</li>
            <li><strong>First month:</strong> free.</li>
            <li><strong>Your data:</strong> client codes and entity details only. No client names, tax numbers or contact details, and we keep no copy of your client list. Treat client codes as potentially identifying.</li>
            <li><strong>Your calendar link:</strong> the subscription link works like a password. Anyone who has it can read the feed, and your calendar provider receives it when you subscribe. Share it only with your own team.</li>
            <li><strong>Please note:</strong> the feed looks up to 18 months ahead, and never past the dates our rules have been reviewed to. It is a planning and organising aid. You remain responsible for confirming every date with SARS and CIPC.</li>
          </ul>
          <Link href="/contact?service=practice-deadline-feeds" className="btn-primary text-sm">Ask for practice feeds</Link>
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
