import type { Metadata } from "next";
import Link from "next/link";
import { loadWorkspace } from "@/lib/workspace/load";
import { allServices, CLIENT_FILTERS, filterClients, NOT_SET, type ClientFilter } from "@/lib/workspace/rules";
import Shell from "../_components/Shell";
import { Table, Td, dash } from "../_components/ui";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Workspace: Clients", robots: { index: false, follow: false, noarchive: true, nosnippet: true } };

type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function ClientsPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const filter = (CLIENT_FILTERS.some((f) => f.key === one(sp.filter)) ? one(sp.filter) : "all") as ClientFilter;
  const service = one(sp.service) ?? null;
  const q = one(sp.q) ?? "";
  const data = await loadWorkspace();

  return (
    <Shell active="clients" title="Clients" data={data}>
      {(d) => {
        const rows = filterClients(d.clients, { filter, service, q });
        const link = (f: ClientFilter) => `/workspace/clients?filter=${f}${q ? `&q=${encodeURIComponent(q)}` : ""}${f === "service" && service ? `&service=${encodeURIComponent(service)}` : ""}`;
        return (
          <>
            <div className="mb-4 flex flex-wrap items-center gap-2">
              {CLIENT_FILTERS.map((f) => (
                <Link key={f.key} href={link(f.key)} aria-current={f.key === filter ? "true" : undefined}
                  className={`rounded-full border px-3 py-1 text-sm ${f.key === filter ? "border-brand bg-brand text-white" : "border-neutral-300 text-neutral-700 hover:bg-neutral-50"}`}>
                  {f.label}
                </Link>
              ))}
            </div>
            <form method="get" className="mb-4 flex flex-wrap items-end gap-3">
              <input type="hidden" name="filter" value={filter} />
              <label className="text-sm">
                <span className="mb-1 block text-neutral-600">Search by name</span>
                <input name="q" defaultValue={q} className="rounded-md border border-neutral-300 px-3 py-1.5 text-sm" />
              </label>
              {filter === "service" && (
                <label className="text-sm">
                  <span className="mb-1 block text-neutral-600">Service type</span>
                  <select name="service" defaultValue={service ?? ""} className="rounded-md border border-neutral-300 px-3 py-1.5 text-sm">
                    <option value="">All services</option>
                    {allServices(d.clients).map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </label>
              )}
              <button type="submit" className="rounded-md bg-neutral-900 px-4 py-1.5 text-sm font-medium text-white">Apply</button>
            </form>
            <p className="mb-2 text-sm text-neutral-600">{rows.length} client{rows.length === 1 ? "" : "s"}</p>
            <Table head={["Client", "Entity type", "Status", "Onboarding stage", "Services", "FYE"]} empty={rows.length ? undefined : "No clients match."}>
              {rows.map((c, i) => (
                <tr key={c.id ?? i}>
                  <Td>{c.id ? <Link className="font-medium text-brand underline" href={`/workspace/clients/${c.id}`}>{dash(c.name)}</Link> : dash(c.name)}</Td>
                  <Td>{dash(c.entityType)}</Td>
                  <Td>{c.status?.trim() ? c.status : NOT_SET}</Td>
                  <Td>{dash(c.onboardingStage)}</Td>
                  <Td>{c.services.length ? c.services.join(", ") : "–"}</Td>
                  <Td>{dash(c.fye)}</Td>
                </tr>
              ))}
            </Table>
          </>
        );
      }}
    </Shell>
  );
}
