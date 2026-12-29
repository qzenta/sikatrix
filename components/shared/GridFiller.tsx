import Link from "next/link";
import { ArrowRight } from "lucide-react";
import LedgerArt from "@/components/graphics/LedgerArt";

interface GridFillerProps {
  /** How many cards are in the grid before this one */
  count: number;
  /** Set when the tablet grid holds a different number, because one card spans the row */
  tabletCount?: number;
  title: string;
  text: string;
  label: string;
  href: string;
}

/**
 * Takes the empty cells at the end of a 2-column (tablet) and 3-column (desktop)
 * card grid, and draws nothing where the last row is already full. On phones the
 * cards stack, so there is no gap to fill.
 */
export default function GridFiller({ count, tabletCount = count, title, text, label, href }: GridFillerProps) {
  const tablet = tabletCount % 2;
  const desktop = (3 - (count % 3)) % 3;
  if (!tablet && !desktop) return null;

  const show = tablet ? "hidden sm:flex" : "hidden lg:flex";
  const span = desktop === 0 ? "lg:hidden" : desktop === 2 ? "lg:col-span-2" : "";

  return (
    <div className={`${show} ${span} relative flex-col justify-between overflow-hidden rounded-xl bg-gradient-to-br from-brand to-brand-dark p-7 ring-1 ring-white/10`}>
      <div className="relative max-w-md">
        <p className="text-lg font-semibold leading-snug text-white">{title}</p>
        <p className="mt-2 text-sm leading-relaxed text-brand-100">{text}</p>
        <Link href={href} className="btn-primary mt-5">
          {label} <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>
      <LedgerArt className="relative mt-6 w-full max-w-md self-end opacity-80" />
    </div>
  );
}
