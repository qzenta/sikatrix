import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import LedgerArt from "@/components/graphics/LedgerArt";
import PageHero from "@/components/shared/PageHero";
import CTABlock from "@/components/shared/CTABlock";
import { SITE } from "@/lib/site";
import { buildBreadcrumbSchema } from "@/lib/metadata";

export const metadata: Metadata = {
  title: { absolute: "Frequently Asked Questions | Sikatrix Business Accountants" },
  description:
    "Answers to the most common questions about our accounting, tax, and bookkeeping services — pricing, process, cloud software, SARS compliance, and more.",
  alternates: { canonical: "https://www.sikatrix.com/faq" },
};

const FAQS = [
  {
    category: "Getting Started",
    items: [
      {
        q: "How do I get started with Sikatrix?",
        a: "Simply book a free 30-minute consultation by phone, video call, or at our Alberton office. We will assess your business needs, identify any compliance gaps, and recommend the right service package. There is no obligation and no fee for the initial consultation.",
      },
      {
        q: "Do I need to come to your office in person?",
        a: "No. While we're based in Brackenhurst, Alberton, most of our work is done remotely via cloud accounting platforms, email, and video calls. We serve clients across Gauteng and beyond without requiring in-person meetings. That said, if you're local and prefer face-to-face, you're always welcome.",
      },
      {
        q: "What size businesses do you work with?",
        a: "We work with sole proprietors, small and medium businesses (SMEs), professional practices, NGOs, and property investors. We do not have a minimum turnover requirement. If you need professional accounting and tax services, we can help.",
      },
      {
        q: "How long does it take to onboard a new client?",
        a: "For most clients, we can have your accounting system set up and your first month of bookkeeping underway within 5–7 business days of signing an engagement letter. If you're switching from another accountant, we manage the transition process for you.",
      },
    ],
  },
  {
    category: "Services & Pricing",
    items: [
      {
        q: "What services do you offer?",
        a: "We offer a full suite of accounting and compliance services: annual financial statements, tax services (ITR12, ITR14, provisional tax), bookkeeping, payroll (PAYE, UIF, SDL), cloud accounting setup and support, company secretarial (CIPC), business permit support, and import/export license applications.",
      },
      {
        q: "How much do your services cost?",
        a: "Our pricing depends on the volume of transactions, the complexity of your business, and the services required. We offer fixed monthly retainers for ongoing services (bookkeeping + payroll + tax) and project-based pricing for once-off work like annual financial statements or tax returns. Contact us for a tailored quote.",
      },
      {
        q: "Do you offer fixed-fee packages or hourly billing?",
        a: "Fixed fees are our default. We use fixed monthly retainers for ongoing work and fixed quotes for once-off projects, so costs are predictable. Hourly billing at R950 per hour applies only to advice, SARS audits, and objections.",
      },
      {
        q: "Can you help me if I'm behind on my tax returns or bookkeeping?",
        a: "Yes. Catching up on backlogged submissions is something we handle regularly. We'll assess how far behind you are, prepare the outstanding returns, and where necessary engage with SARS on your behalf to minimise penalties. It's always better to address outstanding submissions proactively.",
      },
    ],
  },
  {
    category: "SARS & Compliance",
    items: [
      {
        q: "Are you registered with SARS as a Tax Practitioner?",
        a: "Yes. Our founder, Daniel Amoah, is a SAIPA Professional Accountant (SA) and a SARS-registered tax practitioner. We are authorised to represent clients before SARS, submit returns on your behalf, and correspond with SARS on compliance matters.",
      },
      {
        q: "Can you help if SARS has sent me a query or audit notice?",
        a: "Yes. We handle SARS queries, verifications, and audits for our clients. If you have received a letter from SARS requesting information or disputing an assessment, contact us as soon as possible. The earlier we get involved, the more options you have.",
      },
      {
        q: "When do I need to register for VAT?",
        a: "You must register for VAT once your taxable turnover has exceeded R2.3 million in any 12-month period, or is expected to do so. This threshold was increased from R1 million effective 1 April 2026. Voluntary registration is possible once taxable supplies exceed R120,000 in a 12-month period (R50,000 before 1 April 2026). We handle VAT registrations and submissions for our clients and can advise on whether voluntary registration makes sense for your business.",
      },
      {
        q: "Do I need to register for provisional tax?",
        a: "If you earn income outside of PAYE (from a business, rental property, freelance work, or investments over R30,000 per year), you likely need to register for provisional tax. We assess your situation and manage your IRP6 submissions twice a year to keep you compliant and penalty-free.",
      },
      {
        q: "What records do I need to keep for SARS?",
        a: "SARS requires you to retain all financial records for a minimum of five years. This includes bank statements, invoices (issued and received), payroll records, VAT records, and supporting documents for all tax deductions claimed. Cloud accounting software makes this significantly easier by digitising and storing records against transactions.",
      },
    ],
  },
  {
    category: "Cloud Accounting",
    items: [
      {
        q: "What accounting software do you use?",
        a: "We work primarily with QuickBooks Online, Xero, and Sage Business Cloud, the three leading cloud platforms in South Africa. We also use Draftworx for financial statements, SimplePay for payroll, and Syft Analytics for management reporting. We will recommend the right platform based on your business size and complexity.",
      },
      {
        q: "I'm currently on paper or spreadsheets — can you migrate me to cloud?",
        a: "Yes, and we do this regularly. We set up your cloud accounting system, import your opening balances, configure your chart of accounts and bank feeds, and train you or your team on day-to-day use. Most migrations take 1–2 weeks depending on the volume of historical data.",
      },
      {
        q: "Will I have access to my own financial data?",
        a: "Always. Your accounting data belongs to you. You will have your own login and full access to your books at any time. We work alongside your access and will never lock you out of your own records.",
      },
    ],
  },
  {
    category: "Working With Us",
    items: [
      {
        q: "Do you work with NGOs and non-profit organisations?",
        a: "Yes. We have experience with NPCs (Non-Profit Companies) and other NGOs, including donor-compliant financial statements, Section 18A tax exemption applications, and SARS returns for exempt organisations. Compliance requirements for NPOs differ significantly from commercial entities, and we understand those nuances.",
      },
      {
        q: "How do I send you my documents?",
        a: "For ongoing clients, documents flow automatically through your cloud accounting platform. Bank feeds pull transactions directly, and you can photograph and upload receipts from your phone. For once-off submissions, we accept documents via secure email or a shared cloud folder. We never ask you to post physical documents.",
      },
      {
        q: "What happens if I want to switch to a different accountant later?",
        a: "You're free to leave at any time. We'll provide a complete handover — all your records, working papers, and access credentials — to your new accountant or to you directly. We believe in earning your business every month, not locking you in.",
      },
    ],
  },
  {
    category: "Consultations & Process",
    items: [
      {
        q: "How do I book a consultation with Sikatrix?",
        a: "You can book a free 30-minute consultation through our contact page at sikatrix.com/contact, by calling us on (011) 867-2550, or by sending a WhatsApp message. We offer phone, video call, and in-person appointments at our Brackenhurst, Alberton office. No obligation and no fee for the first consultation.",
      },
      {
        q: "What documents should I bring to my first consultation?",
        a: "For a first consultation, it helps to have a recent bank statement, your SARS tax reference number, and any outstanding SARS correspondence. If you are a business owner, bring your most recent management accounts or income and expense summary. If you are not sure what to bring, contact us beforehand and we will guide you.",
      },
      {
        q: "How quickly can you turn around a tax return or set of financial statements?",
        a: "For annual financial statements with clean, complete records, our typical turnaround is 10 to 15 business days. For tax returns with all supporting documents in hand, we aim for 5 to 10 business days. Rush turnarounds are possible at short notice — contact us and we will advise based on current capacity.",
      },
      {
        q: "How does your fee structure work?",
        a: "We use fixed monthly retainers for ongoing services such as bookkeeping, payroll, and tax management, and a fixed quote for once-off work such as annual financial statements, tax returns, or CIPC filings. Fixed fees are our default. Hourly billing at R950 per hour applies only to advice, SARS audits, and objections.",
      },
      {
        q: "Can you help me register on SARS eFiling or sort out my eFiling profile?",
        a: "Yes. We assist clients with eFiling registration, profile corrections, tax reference number queries, and banking detail updates. If you have been locked out of eFiling or received a suspicious eFiling message, contact us before taking any action — we can verify SARS correspondence and access your profile on your behalf as your registered Tax Practitioner.",
      },
      {
        q: "Do you only serve clients in Alberton, or can you work with businesses anywhere in South Africa?",
        a: "We serve clients across South Africa. Our primary service areas are Alberton, Johannesburg, Sandton, Randburg, Germiston, Boksburg, Vereeniging, and Midrand, but most of our work is done remotely via cloud platforms, email, and video calls. If you are based in another province, we can still serve you effectively.",
      },
    ],
  },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.flatMap((section) =>
    section.items.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    }))
  ),
};

const topicId = (category: string) => category.toLowerCase().replace(/[^a-z0-9]+/g, "-");

/** Shown beside the questions on computers and under them on phones */
const contact = (heading: string, copy: string) => (
  <>
    <h3 className={`mb-2 text-base font-semibold ${heading}`}>Still have a question?</h3>
    <p className={`mb-5 text-sm leading-relaxed ${copy}`}>If you didn&apos;t find what you were looking for, reach us directly.</p>
    <div className="flex flex-wrap gap-3">
      <Link href="/contact" className="btn-primary text-sm">
        Book a Free Consultation
      </Link>
      <a href={`tel:${SITE.phoneRaw}`} className="btn-outline bg-white text-sm">
        {SITE.phone}
      </a>
    </div>
  </>
);

export default function FAQPage() {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", url: SITE.url },
    { name: "FAQ", url: `${SITE.url}/faq` },
  ]);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <PageHero
        label="FAQ"
        title="Frequently Asked Questions"
        subtitle="Everything you need to know about working with Sikatrix — from getting started to SARS compliance and cloud accounting."
        crumbs={[{ label: "FAQ" }]}
        bgImage="/photos/blog/sars-penalty-review.jpg"
      />

      <section className="py-10 md:py-14 bg-brand-tint border-t-[3px] border-white/40">
        <div className="container-page grid items-start gap-8 lg:grid-cols-[280px_1fr]">
          {/* Topics: a row of buttons on phones, a list that stays in view on computers */}
          <aside className="space-y-5 lg:sticky lg:top-24">
            <nav aria-label="Question topics" className="lg:rounded-xl lg:border lg:border-neutral-200 lg:bg-white lg:p-5">
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-accent-ink">Topics</p>
              <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
                {FAQS.map((section) => (
                  <li key={section.category}>
                    <a
                      href={`#${topicId(section.category)}`}
                      className="flex items-center justify-between gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm font-medium text-neutral-800 hover:border-brand hover:text-brand"
                    >
                      {section.category}
                      <span className="text-2xs font-normal text-neutral-600">{section.items.length}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="hidden overflow-hidden rounded-xl bg-gradient-to-br from-brand to-brand-dark p-6 lg:block">
              {contact("text-white", "text-brand-100")}
              <LedgerArt className="mt-6 w-full opacity-80" />
            </div>
          </aside>

          <div className="space-y-6">
            {FAQS.map((section) => (
              <div key={section.category} id={topicId(section.category)} className="rounded-xl border border-neutral-200 bg-white scroll-mt-24 p-5 sm:p-7">
                <h2 className="mb-2 text-lg font-semibold text-neutral-900">{section.category}</h2>
                <div className="divide-y divide-neutral-200">
                  {section.items.map((item) => (
                    <details key={item.q} className="group py-4 last:pb-0">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4">
                        <span className="text-base font-medium leading-snug text-neutral-900 group-hover:text-brand">{item.q}</span>
                        <ChevronDown
                          size={18}
                          aria-hidden="true"
                          className="flex-shrink-0 text-brand transition-transform duration-200 group-open:rotate-180"
                        />
                      </summary>
                      <p className="mt-3 max-w-3xl text-base leading-relaxed text-neutral-700">{item.a}</p>
                    </details>
                  ))}
                </div>
              </div>
            ))}
            <div className="rounded-xl border border-brand/10 bg-brand-50 p-6 lg:hidden">
              {contact("text-neutral-900", "text-neutral-600")}
            </div>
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
