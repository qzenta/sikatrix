import type { Metadata } from "next";
import Link from "next/link";
import { loadWorkspace } from "@/lib/workspace/load";
import { onboardingGroups } from "@/lib/workspace/rules";
import Shell from "../_components/Shell";
import { Pill, dash } from "../_components/ui";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Workspace: Onboarding", robots: { index: false, follow: false, noarchive: true, nosnippet: true } };

export default async function OnboardingPage() {
  const data = await loadWorkspace();
  return (
    <Shell active="onboarding" title="Onboarding" data={data}>
      {(d) => (
        <div className="space-y-6">
          <p className="text-sm text-neutral-600">Read-only. Grouped by the stored Onboarding Stage; status is shown as recorded in Notion.</p>
          {onboardingGroups(d.clients).map((g) => (
            <section key={g.stage} aria-labelledby={`stage-${g.stage}`}>
              <h3 id={`stage-${g.stage}`} className="mb-2 text-base font-semibold">{g.stage} <span className="font-normal text-neutral-500">({g.clients.length})</span></h3>
              {g.clients.length === 0 ? (
                <p className="text-sm text-neutral-500">No clients.</p>
              ) : (
                <ul className="divide-y divide-neutral-100 rounded-md border border-neutral-200">
                  {g.clients.map((c, i) => (
                    <li key={c.id ?? i} className="flex flex-wrap items-center gap-3 px-3 py-2 text-sm">
                      {c.id ? <Link href={`/workspace/clients/${c.id}`} className="font-medium text-brand underline">{dash(c.name)}</Link> : <span>{dash(c.name)}</span>}
                      <Pill>{dash(c.status)}</Pill>
                      <span className="text-neutral-500">{dash(c.onboardingDate)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      )}
    </Shell>
  );
}
