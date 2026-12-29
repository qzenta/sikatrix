import Link from "next/link";
import { ArrowRight } from "lucide-react";
import PageHero from "@/components/shared/PageHero";

const LINKS = [
  { href: "/services", label: "Services" },
  { href: "/pricing", label: "Pricing" },
  { href: "/tools", label: "Free tools" },
  { href: "/resources", label: "Resources" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

export default function NotFoundContent() {
  return (
    <>
      <PageHero
        label="404"
        title="This page could not be found"
        subtitle="The link may be old or mistyped. One of these pages may have what you need."
        size="sm"
        goldLabel
      />
      <section className="bg-brand-tint py-10 md:py-16">
        <div className="container-page">
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">
            {LINKS.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className="card flex items-center justify-between gap-2 p-4 font-semibold text-neutral-900 hover:border-brand/30 hover:text-brand md:p-6">
                  {label}
                  <ArrowRight size={16} aria-hidden="true" className="flex-shrink-0 text-brand" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
