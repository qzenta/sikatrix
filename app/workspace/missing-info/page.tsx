import type { Metadata } from "next";
import Link from "next/link";
import { loadWorkspace } from "@/lib/workspace/load";
import { MISSING_ITEMS, missingInfoRows, type MissingItem } from "@/lib/workspace/rules";
import Shell from "../_components/Shell";
import { Pill, Table, Td, dash } from "../_components/ui";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Workspace: Missing info", robots: { index: false, follow: false, noarchive: true, nosnippet: true } };

type SP = Promise<Record<string, string | string[] | undefined>>;

export default async function MissingInfoPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const raw = Array.isArray(sp.item) ? sp.item[0] : sp.item;
  const item = (MISSING_ITEMS as readonly string[]).includes(raw ?? "") ? (raw as MissingItem) : null;
  const data = await loadWorkspace();
  return (
    <Shell active="missing-info" title="Missing info (Active and Prospect clients)" data={data}>
      {(d) => {
        const rows = missingInfoRows(d.clients, item);
        return (
          <>
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <Link href="/workspace/missing-info" aria-current={!item ? "true" : undefined}
                className={`rounded-full border px-3 py-1 text-sm ${!item ? "border-brand bg-brand text-white" : "border-neutral-300 text-neutral-700 hover:bg-neutral-50"}`}>All items</Link>
              {MISSING_ITEMS.map((m) => (
                <Link key={m} href={`/workspace/missing-info?item=${encodeURIComponent(m)}`} aria-current={m === item ? "true" : undefined}
                  className={`rounded-full border px-3 py-1 text-sm ${m === item ? "border-brand bg-brand text-white" : "border-neutral-300 text-neutral-700 hover:bg-neutral-50"}`}>{m}</Link>
              ))}
            </div>
            <p className="mb-2 text-sm text-neutral-600">{rows.length} client{rows.length === 1 ? "" : "s"}</p>
            <Table head={["Client", "Status", "Missing"]} empty={rows.length ? undefined : "Nothing missing."}>
              {rows.map(({ client: c, missing }, i) => (
                <tr key={c.id ?? i}>
                  <Td>{c.id ? <Link href={`/workspace/clients/${c.id}`} className="text-brand underline">{dash(c.name)}</Link> : dash(c.name)}</Td>
                  <Td>{dash(c.status)}</Td>
                  <Td><span className="flex flex-wrap gap-1">{missing.map((m) => <Pill key={m} tone="amber">{m}</Pill>)}</span></Td>
                </tr>
              ))}
            </Table>
          </>
        );
      }}
    </Shell>
  );
}
