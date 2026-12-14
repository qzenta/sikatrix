import type { Metadata } from "next";
import Link from "next/link";
import { loadWorkspace } from "@/lib/workspace/load";
import Shell from "../../_components/Shell";
import { Table, Td, dash } from "../../_components/ui";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Workspace: Client", robots: { index: false, follow: false, noarchive: true, nosnippet: true } };

const yn = (b: boolean) => (b ? "Yes" : "No");

export default async function ClientDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await loadWorkspace();
  return (
    <Shell active="client" title="Client detail" data={data}>
      {(d) => {
        // The URL id is only ever matched against rows already returned by the data layer.
        const c = d.clients.find((x) => x.id === id);
        if (!c) {
          return (
            <p className="text-sm text-neutral-700">
              Client not found. <Link href="/workspace/clients" className="underline">Back to clients</Link>
            </p>
          );
        }
        const engs = d.engagements.filter((e) => e.clientIds.includes(c.id ?? "\u0000"));
        const fields: [string, string][] = [
          ["Client name", dash(c.name)], ["Entity type", dash(c.entityType)], ["Status", dash(c.status)],
          ["Onboarding stage", dash(c.onboardingStage)], ["Onboarding date", dash(c.onboardingDate)],
          ["FYE", dash(c.fye)], ["Services", c.services.length ? c.services.join(", ") : "–"],
          ["Platform", dash(c.platform)], ["Industry", dash(c.industry)], ["Reg No", dash(c.regNo)],
          ["Contact", dash(c.contactName)], ["Email", dash(c.email)], ["Phone", dash(c.phone)],
          ["VAT registered", yn(c.vatRegistered)], ["Welcome sent", yn(c.welcomeSent)],
          ["Engagement sent", yn(c.engagementSent)], ["Client reminders", yn(c.clientReminders)],
          ["Share cert issued", yn(c.shareCertIssued)],
        ];
        return (
          <>
            <p className="mb-3 text-sm"><Link href="/workspace/clients" className="underline">&larr; All clients</Link></p>
            <h3 className="text-lg font-semibold">{dash(c.name)}</h3>
            <dl className="mt-3 grid gap-x-8 gap-y-2 sm:grid-cols-2">
              {fields.map(([k, v]) => (
                <div key={k} className="flex gap-2 text-sm"><dt className="w-40 shrink-0 text-neutral-500">{k}</dt><dd className="text-neutral-900">{v}</dd></div>
              ))}
            </dl>
            <h3 className="mt-8 mb-2 text-lg font-semibold">Engagements</h3>
            <Table head={["Task", "Status", "Service type", "Period", "Completed", "Invoice status"]} empty={engs.length ? undefined : "No engagements recorded."}>
              {engs.map((e, i) => (
                <tr key={e.id ?? i}>
                  <Td>{dash(e.taskName)}</Td><Td>{dash(e.status)}</Td><Td>{dash(e.serviceType)}</Td>
                  <Td>{dash(e.periodCovered)}</Td><Td>{dash(e.dateCompleted)}</Td><Td>{dash(e.invoiceStatus)}</Td>
                </tr>
              ))}
            </Table>
          </>
        );
      }}
    </Shell>
  );
}
