import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PaperIcon } from "@/components/pricing/PackArt";
import type { ServiceId } from "@/lib/pricing";

/** The drawn paper for each service, the same one the pricing page uses. */
const PAPER: Record<string, ServiceId> = {
  "annual-financial-statements": "statements",
  "tax-services": "tax",
  bookkeeping: "bookkeeping",
  payroll: "payroll",
  "cloud-accounting": "cloud",
  "company-secretarial": "secretarial",
  "business-permit-support": "secretarial",
  "import-export-license": "tax",
  "trust-services": "statements",
};

interface Props {
  slug: string;
  title: string;
  summary: string;
}

// The drawing stands beside the text on a phone and above it from tablet up, so the
// card has no empty side. Hover lift comes from the shared .card style.
export function MotionServiceCard({ slug, title, summary }: Props) {
  return (
    <Link href={`/services/${slug}`} className="card group flex h-full overflow-hidden sm:flex-col">
      <div className="relative flex w-28 flex-shrink-0 items-center justify-center overflow-hidden bg-gradient-to-br from-brand to-brand-dark sm:h-32 sm:w-full sm:items-start sm:pt-5">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-10 [background-image:linear-gradient(white_1px,transparent_1px)] [background-size:100%_18px]"
        />
        <PaperIcon
          id={PAPER[slug] ?? "statements"}
          className="relative w-[4.5rem] -rotate-3 drop-shadow-lg transition-transform duration-200 group-hover:rotate-0 sm:w-24"
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
        <h3 className="text-base font-semibold text-neutral-900 mb-1.5 group-hover:text-brand transition-colors">
          {title}
        </h3>
        <p className="text-sm text-neutral-600 leading-relaxed">{summary}</p>
        <span className="mt-auto inline-flex items-center gap-1 pt-3 text-sm font-semibold text-brand">
          Learn more <ArrowRight size={14} aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
