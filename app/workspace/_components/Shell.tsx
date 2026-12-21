import Link from "next/link";
import type { ReactNode } from "react";
import type { WorkspaceData } from "@/lib/workspace/load";

export const TABS = [
  { key: "summary", label: "Summary", href: "/workspace" },
  { key: "clients", label: "Clients", href: "/workspace/clients" },
  { key: "onboarding", label: "Onboarding", href: "/workspace/onboarding" },
  { key: "engagements", label: "Engagements", href: "/workspace/engagements" },
  { key: "deadlines", label: "Deadlines", href: "/workspace/deadlines" },
  { key: "missing-info", label: "Missing info", href: "/workspace/missing-info" },
  { key: "access-keys", label: "Access keys", href: "/workspace/access-keys" },
] as const;

export type TabKey = (typeof TABS)[number]["key"] | "client";

type Ready = Extract<WorkspaceData, { ok: true }>;

export default function Shell({
  active, title, data, children,
}: {
  active: TabKey;
  title: string;
  data: WorkspaceData;
  children: (d: Ready) => ReactNode;
}) {
  return (
    <main className="container-page py-8 md:py-12">
      <h1 className="text-2xl font-bold text-neutral-900">Staff workspace</h1>
      <nav aria-label="Workspace views" className="mt-4 flex flex-wrap gap-2 border-b border-neutral-200 pb-3">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={t.href}
            aria-current={t.key === active ? "page" : undefined}
            className={`rounded-md px-3 py-1.5 text-sm font-medium ${
              t.key === active ? "bg-brand text-white" : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </nav>
      <h2 className="mt-6 text-xl font-semibold text-neutral-900">{title}</h2>
      {!data.ok ? (
        <p role="alert" className="mt-4 rounded-md border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          Workspace data is unavailable right now. Try again shortly; if it persists, check the workspace setup.
        </p>
      ) : (
        <>
          {data.truncated && (
            <p role="status" className="mt-4 rounded-md border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
              Showing the first 500 rows only. More rows exist in Notion, so counts and lists below may be incomplete.
            </p>
          )}
          <div className="mt-4">{children(data)}</div>
        </>
      )}
    </main>
  );
}
