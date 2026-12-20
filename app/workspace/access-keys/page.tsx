import type { Metadata } from "next";
import Link from "next/link";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Workspace: Access keys", robots: { index: false, follow: false, noarchive: true, nosnippet: true } };

const HEADER = "code,entity,fye_month,vat_category,vat_method,employer,provisional,registration_date";
const field = "w-full rounded-md border border-neutral-300 px-3 py-2 text-sm";

export default function AccessKeysPage() {
  return (
    <main className="container-page py-10">
      <p className="text-sm mb-2"><Link href="/workspace" className="text-brand underline">← Workspace</Link></p>
      <h1 className="text-xl font-semibold mb-2">Access keys for paid tools</h1>
      <p className="text-sm text-neutral-600 mb-6 max-w-2xl">
        Create a key after the firm has paid. Nothing is saved: the key itself carries the firm name, the last day it works
        and, for feeds, the client codes. To change a client list or renew, create a new key and send it.
      </p>
      <form action="/workspace/access-keys/issue" method="post" className="space-y-4 max-w-2xl">
        <label className="block text-sm">
          Product
          <select name="product" className={field} defaultValue="feeds">
            <option value="feeds">Practice Deadline Feeds</option>
            <option value="bulk-vat201">Bulk VAT201 Checker</option>
          </select>
        </label>
        <label className="block text-sm">
          Firm name
          <input name="firm" required maxLength={60} className={field} />
        </label>
        <label className="block text-sm">
          Last day it works (end of the paid period)
          <input name="exp" type="date" required className={field} />
        </label>
        <fieldset className="space-y-4 rounded-md border border-neutral-200 p-4">
          <legend className="text-sm font-medium px-1">Feeds only</legend>
          <label className="block text-sm">
            Tier
            <select name="tier" className={field} defaultValue="25">
              <option value="25">Up to 25 clients</option>
              <option value="100">Up to 100 clients</option>
            </select>
          </label>
          <label className="block text-sm">
            Clients, one per line. Use codes, never client names.
            <textarea name="clients" rows={8} className={`${field} font-mono`} placeholder={`${HEADER}\nC001,pty,2,B,efiling,yes,no,2015-03-14\nC002,individual,2,none,efiling,no,yes,`} />
          </label>
          <p className="text-xs text-neutral-500">
            entity: pty, npc, cc, trust or individual. vat_category: A, B, C, D, micro4 or none. vat_method: efiling or manual.
            employer and provisional: yes or no. registration_date: yyyy-mm-dd, companies and CCs only, for the CIPC annual return.
          </p>
        </fieldset>
        <button type="submit" className="btn-primary text-sm">Create key</button>
      </form>
    </main>
  );
}
