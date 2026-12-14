import type { Metadata } from "next";
import Link from "next/link";
import { loadWorkspace } from "@/lib/workspace/load";
import { summarize } from "@/lib/workspace/rules";
import Shell from "./_components/Shell";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Workspace",
  robots: { index: false, follow: false, noarchive: true, nosnippet: true },
};

export default async function WorkspaceSummary() {
  const data = await loadWorkspace();
  return (
    <Shell active="summary" title="Summary" data={data}>
      {(d) => {
        const s = summarize(d.clients, d.engagements, d.today);
        const cards: [string, number, string][] = [
          ["Active clients", s.activeClients, "/workspace/clients?filter=active"],
          ["Prospects", s.prospects, "/workspace/clients"],
          ["Status not set", s.statusNotSet, "/workspace/clients?filter=not-set"],
          ["Open engagements", s.openEngagements, "/workspace/engagements"],
          ["Deadlines overdue or due in 30 days", s.deadlinesOverdueOrSoon, "/workspace/deadlines"],
          ["Clients with missing items", s.clientsMissingInfo, "/workspace/missing-info"],
        ];
        return (
          <>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {cards.map(([label, n, href]) => (
                <li key={label}>
                  <Link href={href} className="block rounded-md border border-neutral-200 p-4 hover:bg-neutral-50">
                    <span className="block text-3xl font-bold text-neutral-900">{n}</span>
                    <span className="mt-1 block text-sm text-neutral-600">{label}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-xs text-neutral-500">As at {d.today} (South Africa). Read-only view of Notion. No fees or amounts are shown.</p>
          </>
        );
      }}
    </Shell>
  );
}
