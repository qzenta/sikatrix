import type { Metadata } from "next";
import Link from "next/link";
import StartupChecklist from "@/components/tools/StartupChecklist";
import CTABlock from "@/components/shared/CTABlock";
import { DEFAULT_OG_IMAGE, buildFAQSchema } from "@/lib/metadata";
import { PHASES, REVIEWED_ON, STARTUP_ENTITIES, STEPS, stepsFor, type StartupEntity } from "@/lib/rules/startup-checklist";

const PAGE_URL = "https://www.sikatrix.com/tools/business-startup-checklist";

export const metadata: Metadata = {
  title: { absolute: "Business Startup Checklist South Africa | Sikatrix" },
  description:
    "Every step to start a business in South Africa, in order and with its time limit: CIPC, bank account, SARS, UIF, Compensation Fund, POPIA and the dates that repeat. Free, for a Pty Ltd, NPC or sole proprietor.",
  alternates: { canonical: "https://www.sikatrix.com/tools/business-startup-checklist" },
  openGraph: {
    title: "Business Startup Checklist South Africa | Sikatrix",
    description: "Every step to start a business in South Africa, in order and with its time limit. Free tool from Sikatrix Business Accountants.",
    type: "website",
    url: PAGE_URL,
    images: [DEFAULT_OG_IMAGE],
  },
};

const appSchema = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Business Startup Checklist (South Africa)",
  description: "Free checklist of the registrations and time limits for a new private company, non-profit company or sole proprietor in South Africa.",
  url: PAGE_URL,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Any",
  offers: { "@type": "Offer", price: "0", priceCurrency: "ZAR" },
  provider: { "@type": "AccountingService", name: "Sikatrix Business Accountants", url: "https://www.sikatrix.com" },
};

const FAQS = [
  {
    question: "What does it cost to register a company in South Africa?",
    answer:
      "CIPC charges R175 for a private company with the standard Memorandum of Incorporation, name reservation included. Reserving a name by itself costs R50 online. An accountant or agent charges their own fee on top.",
  },
  {
    question: "Do I have to register the company with SARS myself?",
    answer:
      "Not for income tax. SARS gets the details from CIPC and creates the income tax number. You still register the company on eFiling and appoint a public officer. Employees' tax and VAT are separate registrations that you apply for when they start to apply to you.",
  },
  {
    question: "What has a time limit right after registration?",
    answer:
      "The beneficial ownership declaration is due at CIPC within 10 business days. If you hire someone, you register with the Compensation Fund within 7 days, with the UIF as soon as you become an employer, and with SARS within 21 business days.",
  },
  {
    question: "Can I trade without registering a company?",
    answer:
      "Yes. A sole proprietor trades in their own name without registering at CIPC, and declares the income on their personal tax return. You are then personally responsible for the business's debts. Choose Sole proprietor in the checklist to see your steps.",
  },
  {
    question: "Do you keep what I enter?",
    answer:
      "No. Your answers and ticks are saved in your own browser so that you can come back to them. They are never sent to Sikatrix, and Start over deletes them.",
  },
];

const faqSchema = buildFAQSchema(FAQS);

/** Which business types a step can apply to, for the table. */
function appliesTo(id: string): string {
  const flags = [false, true];
  const hit = STARTUP_ENTITIES.filter((e) =>
    flags.some((pays) => flags.some((licence) => flags.some((bigSales) =>
      stepsFor({ entity: e.id as StartupEntity, pays, licence, bigSales }).some((s) => s.id === id)
    )))
  );
  return hit.length === STARTUP_ENTITIES.length ? "All" : hit.map((e) => ({ pty: "Pty Ltd", npc: "NPC", sole: "Sole proprietor" })[e.id]).join(", ");
}

export default function StartupChecklistPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <section className="bg-brand-dark py-10 md:py-16 print:hidden">
        <div className="container-page">
          <nav className="flex items-center gap-2 text-xs text-brand-100 mb-5">
            <Link href="/" className="hover:text-white">Home</Link>
            <span>/</span>
            <Link href="/tools" className="hover:text-white">Tools</Link>
            <span>/</span>
            <span className="text-white">Business Startup Checklist</span>
          </nav>
          <span className="section-label text-accent-light mb-3 inline-block">Free Tool</span>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-3 leading-snug">
            Business Startup Checklist
            <span className="block text-lg font-normal text-brand-100 mt-1">From the first decision to your first yearly filing, in order</span>
          </h1>
          <p className="text-sm text-brand-100 max-w-2xl">
            Say what you are starting and whether you will pay staff. You get only the steps that apply to you, each with its time
            limit, what to have ready and a link to where the rule comes from.
          </p>
        </div>
      </section>

      <section className="py-10 md:py-16 print:py-0 bg-brand-tint">
        <div className="container-page">
          <div className="grid lg:grid-cols-3 gap-8 items-start print:block">
            <div className="lg:col-span-2">
              <StartupChecklist />
            </div>
            <div className="space-y-5 print:hidden">
              <div className="rounded-xl bg-brand-dark text-white p-5">
                <p className="text-2xs font-semibold uppercase tracking-widest text-accent-light mb-4">The short time limits</p>
                <ul className="space-y-3">
                  {[
                    { label: "10 business days", sub: "Beneficial ownership, after CIPC registers the company" },
                    { label: "7 days", sub: "Compensation Fund, after your first person starts" },
                    { label: "21 business days", sub: "SARS, after you become an employer or pass the VAT limit" },
                    { label: "2 months", sub: "Turnover tax, after you start, if you choose it" },
                  ].map((item) => (
                    <li key={item.label} className="pb-3 border-b border-white/10 last:border-0 last:pb-0">
                      <div className="text-xs font-medium text-white">{item.label}</div>
                      <div className="text-2xs text-brand-100 mt-0.5">{item.sub}</div>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="card p-5">
                <p className="text-2xs font-semibold uppercase tracking-widest text-accent mb-3">Once you are registered</p>
                <ul className="space-y-2">
                  <li><Link href="/tools/client-deadline-calendar" className="text-sm text-brand hover:underline">Put your own deadlines in your calendar →</Link></li>
                  <li><Link href="/tools/provisional-tax-estimator" className="text-sm text-brand hover:underline">Provisional Tax Estimator →</Link></li>
                  <li><Link href="/tools/vat-calculator" className="text-sm text-brand hover:underline">VAT Calculator →</Link></li>
                </ul>
              </div>

              <div className="rounded-xl bg-brand p-5 text-white">
                <p className="text-sm font-semibold mb-1">Rather have it done for you?</p>
                <p className="text-xs text-white/80 mb-4 leading-relaxed">
                  We register new companies with CIPC and look after their tax, payroll and yearly returns. You get a written quote first.
                </p>
                <Link href="/contact" className="inline-flex items-center gap-2 bg-white text-brand text-xs font-bold px-4 py-2 rounded-lg hover:bg-white/90 transition-colors">
                  Book free consultation →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Server-rendered reference: every step for every business type, visible without JavaScript */}
      <section className="py-10 md:py-14 bg-brand-tint border-t border-neutral-200 print:hidden">
        <div className="container-page max-w-5xl">
          <h2 className="text-xl font-semibold text-neutral-900 mb-3">Every step, its time limit and its source</h2>
          <p className="text-sm text-neutral-600 leading-relaxed mb-6 max-w-3xl">
            Each step was read at the source listed here on {REVIEWED_ON}. Most are the offices themselves: CIPC, SARS, the Department of
            Employment and Labour and the Information Regulator. Some steps only apply if you pay staff, sell food or pass the VAT limit.
          </p>
          <div className="overflow-x-auto border border-neutral-200 rounded-xl">
            <table className="w-full text-sm border-collapse min-w-[720px]">
              <thead>
                <tr className="bg-neutral-800 text-white text-xs">
                  <th scope="col" className="text-left px-4 py-2.5">Step</th>
                  <th scope="col" className="text-left px-4 py-2.5">When</th>
                  <th scope="col" className="text-left px-4 py-2.5">For</th>
                  <th scope="col" className="text-left px-4 py-2.5">Source</th>
                </tr>
              </thead>
              {PHASES.map((phase) => (
                <tbody key={phase.id}>
                  <tr className="bg-brand-50">
                    <th scope="colgroup" colSpan={4} className="text-left px-4 py-2 text-xs font-semibold text-brand">{phase.title}</th>
                  </tr>
                  {STEPS.filter((s) => s.phase === phase.id).map((s) => (
                    <tr key={s.id} className="border-t border-neutral-100 align-top">
                      <td className="px-4 py-2.5 font-medium text-neutral-800">{s.title}{s.optional ? " (optional)" : ""}</td>
                      <td className="px-4 py-2.5 text-neutral-600">{s.when}</td>
                      <td className="px-4 py-2.5 text-neutral-600">{appliesTo(s.id)}</td>
                      <td className="px-4 py-2.5 text-xs space-y-1">
                        {s.sources.map((src) => (
                          <a key={src.url} href={src.url} target="_blank" rel="noopener noreferrer" className="block text-brand hover:underline">{src.title}</a>
                        ))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </div>
        </div>
      </section>

      <section className="py-10 md:py-14 bg-brand-tint border-t border-neutral-200 print:hidden">
        <div className="container-page max-w-3xl">
          <h2 className="text-xl font-semibold text-neutral-900 mb-8">Questions about starting a business</h2>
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

      <section className="py-10 md:py-14 bg-brand-tint border-t border-neutral-200 print:hidden">
        <div className="container-page"><CTABlock /></div>
      </section>
    </>
  );
}
