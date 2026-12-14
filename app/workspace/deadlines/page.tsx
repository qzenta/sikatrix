import type { Metadata } from "next";
import Link from "next/link";
import { loadWorkspace } from "@/lib/workspace/load";
import { computeDeadlines, vatClients, VAT_NOTE } from "@/lib/workspace/rules";
import Shell from "../_components/Shell";
import { Pill, Table, Td, dash } from "../_components/ui";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Workspace: Deadlines", robots: { index: false, follow: false, noarchive: true, nosnippet: true } };

export default async function DeadlinesPage() {
  const data = await loadWorkspace();
  return (
    <Shell active="deadlines" title="Deadlines (Active clients)" data={data}>
      {(d) => {
        const deadlines = computeDeadlines(d.clients, d.engagements, d.today);
        const vat = vatClients(d.clients);
        return (
          <div className="space-y-8">
            <section>
              <p className="mb-3 text-sm text-neutral-600">
                Calculated from FYE, entity type and services. Dates on a weekend or public holiday move to the business day before. Indicative: confirm against SARS and CIPC.
              </p>
              <Table head={["Due", "Type", "Client", "Period", "Status"]} empty={deadlines.length ? undefined : "No deadlines calculated."}>
                {deadlines.map((x, i) => (
                  <tr key={`${x.kind}-${x.clientId}-${x.period}-${i}`}>
                    <Td>
                      {x.due}
                      {x.shifted && <span className="block text-xs text-neutral-500">moved from {x.nominal} ({x.shiftReason})</span>}
                    </Td>
                    <Td>{x.kind}</Td>
                    <Td>{x.clientId ? <Link href={`/workspace/clients/${x.clientId}`} className="text-brand underline">{dash(x.clientName)}</Link> : dash(x.clientName)}</Td>
                    <Td>{x.periodLabel}</Td>
                    <Td>
                      {x.status === "overdue" ? <Pill tone="red">Overdue by {-x.daysUntil} d</Pill>
                        : x.status === "due-soon" ? <Pill tone="amber">Due in {x.daysUntil} d</Pill>
                        : <Pill>In {x.daysUntil} d</Pill>}
                    </Td>
                  </tr>
                ))}
              </Table>
            </section>
            <section aria-labelledby="vat201">
              <h3 id="vat201" className="mb-1 text-base font-semibold">VAT201</h3>
              <p className="mb-3 text-sm text-neutral-600">{VAT_NOTE}</p>
              {vat.length === 0 ? <p className="text-sm text-neutral-500">No VAT-registered Active clients.</p> : (
                <ul className="list-disc pl-5 text-sm">
                  {vat.map((c, i) => <li key={c.id ?? i}>{c.id ? <Link href={`/workspace/clients/${c.id}`} className="text-brand underline">{dash(c.name)}</Link> : dash(c.name)}</li>)}
                </ul>
              )}
            </section>
          </div>
        );
      }}
    </Shell>
  );
}
