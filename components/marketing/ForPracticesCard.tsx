import Link from "next/link";

/**
 * Sidebar card that points accounting firms using a free tool to the paid
 * AI visibility audit. Server component, no tracking of its own.
 */
export default function ForPracticesCard() {
  return (
    <div className="card p-5 border-2 border-brand/20">
      <p className="text-2xs font-semibold uppercase tracking-widest text-accent-ink mb-2">For accounting firms</p>
      <p className="text-sm font-semibold text-neutral-900 mb-1">Run an accounting practice?</p>
      <p className="text-xs text-neutral-600 mb-4 leading-relaxed">
        Find out what ChatGPT, Copilot and Google&apos;s AI say about your firm. Monthly AI visibility audit, first report free.
      </p>
      <Link href="/ai-visibility-audit" className="text-sm font-semibold text-brand hover:underline">
        See the AI visibility audit →
      </Link>
    </div>
  );
}
