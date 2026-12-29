import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";
import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { SITE } from "@/lib/site";

const LEGAL_PAGES = [
  { href: "/terms", label: "Terms & Conditions" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/popia", label: "POPIA" },
  { href: "/cookie-policy", label: "Cookie Policy" },
];

const slugify = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function plainText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(plainText).join("");
  return isValidElement<{ children?: ReactNode }>(node) ? plainText(node.props.children) : "";
}

/**
 * Layout for the legal pages: the policy itself on a white sheet, with its own
 * contents list and the other policies beside it. The headings are read from the
 * page, so the legal wording stays in one place and is never touched here.
 */
export default function LegalLayout({ current, children }: { current: string; children: ReactNode }) {
  const sections: { id: string; label: string }[] = [];
  const body = Children.map(children, (child) => {
    if (!isValidElement(child) || child.type !== "h2") return child;
    const label = plainText((child as ReactElement<{ children?: ReactNode }>).props.children);
    const id = slugify(label);
    sections.push({ id, label });
    return cloneElement(child as ReactElement<{ id?: string }>, { id });
  });

  return (
    <section className="border-t border-neutral-200 bg-neutral-100 py-10 md:py-14">
      <div className="container-page grid items-start gap-8 lg:grid-cols-[280px_1fr]">
        <aside className="space-y-5 lg:sticky lg:top-24">
          <nav aria-label="On this page" className="rounded-xl border border-neutral-200 bg-white p-5">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-accent-ink">On this page</p>
            <ul className="grid gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-1">
              {sections.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="text-sm leading-snug text-neutral-700 hover:text-brand hover:underline">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="hidden rounded-xl bg-brand-dark p-5 lg:block">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-accent-light">Our policies</p>
            <ul className="space-y-2">
              {LEGAL_PAGES.filter((p) => p.href !== current).map((p) => (
                <li key={p.href}>
                  <Link href={p.href} className="text-sm text-white hover:underline">{p.label}</Link>
                </li>
              ))}
            </ul>
            <div className="mt-4 space-y-2 border-t border-white/15 pt-4 text-sm">
              <a href={`tel:${SITE.phoneRaw}`} className="flex items-center gap-2 text-white hover:underline">
                <Phone size={14} className="text-accent-light" aria-hidden="true" /> {SITE.phone}
              </a>
              <a href={`mailto:${SITE.email}`} className="flex items-center gap-2 text-white hover:underline">
                <Mail size={14} className="text-accent-light" aria-hidden="true" /> {SITE.email}
              </a>
            </div>
          </div>
        </aside>
        <div className="legal-copy rounded-xl border border-neutral-200 bg-white p-6 sm:p-10">{body}</div>
      </div>
    </section>
  );
}
