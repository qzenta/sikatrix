import type { Metadata } from "next";
import Link from "next/link";
import { Calculator, Percent, CalendarClock, CalendarPlus, FileCheck, ClipboardList, ArrowRight, Layers } from "lucide-react";
import PageHero from "@/components/shared/PageHero";
import CTABlock from "@/components/shared/CTABlock";
import GridFiller from "@/components/shared/GridFiller";
import { SITE } from "@/lib/site";
import { buildBreadcrumbSchema } from "@/lib/metadata";

export const metadata: Metadata = {
  title: { absolute: "Free Accounting & Tax Tools | Sikatrix Business Accountants" },
  description:
    "Free South African tax and accounting calculators — income tax, VAT, provisional tax, and compliance tools for SMEs and business owners.",
  alternates: { canonical: "https://www.sikatrix.com/tools" },
};

const LIVE_TOOLS = [
  {
    href: "/tools/tax-calculator",
    icon: Calculator,
    title: "Income Tax Calculator",
    description: "Calculate PAYE, effective tax rate, rebates, medical credits, and take-home pay for the 2026/27 tax year.",
    stat: "2026/27",
    statLabel: "Tax Year",
    accent: "bg-brand",
  },
  {
    href: "/tools/vat-calculator",
    icon: Percent,
    title: "VAT Calculator",
    description: "Add VAT, remove VAT, or split a VAT-inclusive amount at the current 15% SARS rate. Instant results.",
    stat: "15%",
    statLabel: "VAT Rate",
    accent: "bg-accent",
  },
  {
    href: "/tools/vat201-checker",
    icon: FileCheck,
    title: "VAT201 Return Checker",
    description: "Check your VAT201 figures before you submit on eFiling: totals for fields 13, 19 and 20, output tax at 15/115, and common review points.",
    stat: "VAT201",
    statLabel: "Return",
    accent: "bg-brand",
  },
  {
    href: "/tools/provisional-tax-estimator",
    icon: ClipboardList,
    title: "Provisional Tax Estimator",
    description: "Estimate your IRP6 1st and 2nd period provisional tax payment — and calculate how much to pay to avoid underestimation penalties.",
    stat: "IRP6",
    statLabel: "Submission",
    accent: "bg-brand-dark",
  },
  {
    href: "/tools/sars-compliance-calendar",
    icon: CalendarClock,
    title: "SARS Compliance Calendar",
    description: "An interactive timeline of every recurring SARS deadline, including EMP201, VAT201, provisional tax, EMP501, and COIDA, filterable by category. Covers March 2026 to February 2028.",
    stat: "2026-28",
    statLabel: "Tax Years",
    accent: "bg-accent",
  },
  {
    href: "/tools/client-deadline-calendar",
    icon: CalendarPlus,
    title: "Client Deadline Calendar",
    description: "Every SARS and CIPC deadline for one company, close corporation, trust or individual, from its year-end, VAT category and payroll. Download it for Google, Outlook or Apple Calendar.",
    stat: ".ics",
    statLabel: "Calendar file",
    accent: "bg-brand",
  },
  {
    href: "/tools/vat201-bulk-checker",
    icon: Layers,
    title: "Bulk VAT201 Checker",
    description: "For bookkeepers and firms: check a whole batch of client VAT201 returns from one CSV and download the findings. First 3 returns per batch free.",
    stat: "500",
    statLabel: "Returns per batch",
    accent: "bg-accent",
  },
];

const COMING_SOON = [
  {
    icon: FileCheck,
    title: "Business Startup Checklist",
    description: "Step-by-step compliance checklist for new businesses — CIPC, SARS, UIF, and banking requirements.",
  },
];

export default function ToolsPage() {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", url: SITE.url },
    { name: "Tools", url: `${SITE.url}/tools` },
  ]);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <PageHero
        label="Free Tools"
        title="Tax & Accounting Calculators"
        subtitle="Practical tools to help South African business owners understand their tax obligations, estimate costs, and stay ahead of SARS deadlines."
        crumbs={[{ label: "Tools" }]}
        bgImage="/photos/blog/hr-payroll-laptop-review.jpg"
        size="md"
      />

      {/* Live tools */}
      <section className="py-14 md:py-20 bg-neutral-100">
        <div className="container-page">
          <div className="mb-10">
            <span className="section-label">Available Now</span>
            <h2 className="section-title mt-2">Live calculators</h2>
            <p className="section-subtitle mt-2">Free, instant, and based on current SARS figures.</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {LIVE_TOOLS.map((tool) => {
              const Icon = tool.icon;
              // White on the brand gold is hard to read, so gold bands take navy text
              const onGold = tool.accent === "bg-accent";
              return (
                <Link
                  key={tool.title}
                  href={tool.href}
                  className="group relative card overflow-hidden flex flex-col hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5"
                >
                  {/* Coloured top band */}
                  <div className={`${tool.accent} px-6 pt-5 pb-6 ${onGold ? "text-brand-dark" : "text-white"}`}>
                    <div className="flex items-start justify-between mb-4">
                      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${onGold ? "bg-brand-dark/10" : "bg-white/15"}`}>
                        <Icon size={20} className={onGold ? "text-brand-dark" : "text-white"} />
                      </div>
                      <div className="text-right">
                        <div className={`text-xl font-bold ${onGold ? "text-brand-dark" : "text-white"}`}>{tool.stat}</div>
                        <div className="text-2xs">{tool.statLabel}</div>
                      </div>
                    </div>
                    <h2 className={`text-base font-bold leading-snug ${onGold ? "text-brand-dark" : "text-white"}`}>{tool.title}</h2>
                  </div>

                  {/* Body */}
                  <div className="flex flex-col flex-1 p-6 bg-white">
                    <p className="text-sm text-neutral-600 leading-relaxed flex-1">{tool.description}</p>
                    <div className="flex items-center gap-1.5 mt-5 text-sm font-semibold text-brand group-hover:gap-3 transition-all">
                      Open calculator <ArrowRight size={14} />
                    </div>
                  </div>
                </Link>
              );
            })}
            <GridFiller
              count={LIVE_TOOLS.length}
              title="Rather have an accountant do it for you?"
              text="Book a free 30-minute consultation. No obligation. Just straight answers about your compliance and tax position."
              label="Book Free Consultation"
              href="/contact"
            />
          </div>
        </div>
      </section>

      {/* For accounting practices */}
      <section className="py-14 bg-white border-t border-neutral-200">
        <div className="container-page">
          <div className="max-w-3xl">
            <span className="text-xs font-semibold uppercase tracking-widest text-accent-ink border-b-2 border-accent pb-0.5 inline-block mb-2">For accounting practices</span>
            <h2 className="text-2xl font-bold text-neutral-900 mt-2 mb-3">Tools built for firms, not just their clients</h2>
            <p className="text-sm text-neutral-600 leading-relaxed mb-6">
              Check a client&apos;s VAT201 before it goes to SARS, put a client&apos;s deadlines straight into your calendar,
              and see what AI assistants say about your firm when prospects ask.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <Link href="/tools/vat201-checker" className="card p-6 hover:border-brand transition-colors">
              <h3 className="text-sm font-semibold text-neutral-900 mb-1.5">VAT201 Return Checker</h3>
              <p className="text-sm text-neutral-600 leading-relaxed">Free. Catches arithmetic and output tax errors before submission.</p>
            </Link>
            <Link href="/tools/client-deadline-calendar" className="card p-6 hover:border-brand transition-colors">
              <h3 className="text-sm font-semibold text-neutral-900 mb-1.5">Client Deadline Calendar</h3>
              <p className="text-sm text-neutral-600 leading-relaxed">Free for one client. Practice feeds for your whole client list from R299 per month.</p>
            </Link>
            <Link href="/tools/vat201-bulk-checker" className="card p-6 hover:border-brand transition-colors">
              <h3 className="text-sm font-semibold text-neutral-900 mb-1.5">Bulk VAT201 Checker</h3>
              <p className="text-sm text-neutral-600 leading-relaxed">Check a batch of client returns at once. R249 per month per firm, first 3 returns per batch free.</p>
            </Link>
            <Link href="/ai-visibility-audit" className="card p-6 border-2 border-brand/30 hover:border-brand transition-colors">
              <h3 className="text-sm font-semibold text-neutral-900 mb-1.5">AI Visibility Audit</h3>
              <p className="text-sm text-neutral-600 leading-relaxed">First report free, then R499 per website per month.</p>
            </Link>
          </div>
        </div>
      </section>

      {/* Coming soon */}
      <section className="py-14 md:py-20 bg-brand-dark border-t border-white/10">
        <div className="container-page">
          <div className="mb-8">
            <span className="text-xs font-semibold uppercase tracking-widest text-accent-light border-b-2 border-accent-light pb-0.5 inline-block mb-2">In Development</span>
            <h2 className="text-2xl font-bold text-white mt-2">Coming soon</h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-5 max-w-2xl">
            {COMING_SOON.map((tool) => {
              const Icon = tool.icon;
              return (
                <div key={tool.title} className="rounded-xl border border-white/10 bg-white/5 p-6">
                  <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center mb-4">
                    <Icon size={18} className="text-brand-100" />
                  </div>
                  <h3 className="text-sm font-semibold text-white mb-1.5">{tool.title}</h3>
                  <p className="text-xs text-brand-100 leading-relaxed">{tool.description}</p>
                  <span className="inline-block mt-3 text-2xs font-bold uppercase tracking-wider text-accent-light border border-accent-light/30 bg-accent-light/10 px-2 py-0.5 rounded">
                    Coming soon
                  </span>
                </div>
              );
            })}
          </div>

          <p className="mt-8 text-sm text-brand-100">
            Need a calculation we don&apos;t cover yet?{" "}
            <Link href="/contact" className="text-accent-light hover:underline font-medium">
              Ask us directly
            </Link>
            . Daniel Amoah, our SARS-registered tax practitioner, handles complex scenarios every day.
          </p>
        </div>
      </section>

      <section className="py-14 bg-neutral-900 border-t border-white/10">
        <div className="container-page">
          <CTABlock />
        </div>
      </section>
    </>
  );
}
