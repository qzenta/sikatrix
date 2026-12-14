import type { Metadata } from "next";
import { loadWorkspace } from "@/lib/workspace/load";
import { openEngagements } from "@/lib/workspace/rules";
import Shell from "../_components/Shell";
import { Table, Td, dash } from "../_components/ui";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Workspace: Engagements", robots: { index: false, follow: false, noarchive: true, nosnippet: true } };

export default async function EngagementsPage() {
  const data = await loadWorkspace();
  return (
    <Shell active="engagements" title="Open engagements" data={data}>
      {(d) => {
        const rows = openEngagements(d.engagements, d.clients);
        return (
          <>
            <p className="mb-3 text-sm text-neutral-600">{rows.length} not Completed (In Progress, On Hold or no status).</p>
            <Table head={["Client", "Task", "Status", "Service type", "Period", "Invoice status"]} empty={rows.length ? undefined : "No open engagements."}>
              {rows.map(({ engagement: e, clientName }, i) => (
                <tr key={e.id ?? i}>
                  <Td>{dash(clientName)}</Td><Td>{dash(e.taskName)}</Td><Td>{dash(e.status)}</Td>
                  <Td>{dash(e.serviceType)}</Td><Td>{dash(e.periodCovered)}</Td><Td>{dash(e.invoiceStatus)}</Td>
                </tr>
              ))}
            </Table>
          </>
        );
      }}
    </Shell>
  );
}
