"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { sendGAEvent } from "@next/third-parties/google";
import { Download, KeyRound, Upload } from "lucide-react";
import { BULK_FREE_ROWS, BULK_TEMPLATE_HEADER, checkBulk, parseBulkCsv, resultsToCsv, statusText, type BulkResult } from "@/lib/paid/vat201-bulk";

const KEY_STORE = "sikatrix-bulk-vat201-key";

function track(event: string) {
  try {
    sendGAEvent("event", event, { tool: "vat201_bulk_checker" });
  } catch {
    // Analytics must never break the tool.
  }
}

function saveFile(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

const TONE: Record<BulkResult["status"], string> = {
  ok: "bg-green-50 text-green-800 border-green-200",
  errors: "bg-red-50 text-red-800 border-red-200",
  review: "bg-amber-50 text-amber-800 border-amber-200",
  unreadable: "bg-neutral-100 text-neutral-700 border-neutral-200",
};

export default function Vat201BulkChecker() {
  const [csv, setCsv] = useState("");
  const [results, setResults] = useState<BulkResult[] | null>(null);
  const [notes, setNotes] = useState<string[]>([]);
  const [key, setKey] = useState("");
  const [access, setAccess] = useState<{ firm: string; exp: string } | null>(null);
  const [keyMsg, setKeyMsg] = useState("");
  const [checking, setChecking] = useState(false);

  // A key the firm entered before is kept on this device only.
  useEffect(() => {
    const saved = window.localStorage.getItem(KEY_STORE);
    if (saved) void unlock(saved, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function unlock(value: string, silent = false) {
    setChecking(true);
    try {
      const res = await fetch("/api/access/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: value.trim() }),
      });
      const data = (await res.json()) as { ok: boolean; firm?: string; exp?: string; message?: string };
      if (data.ok && data.firm && data.exp) {
        setAccess({ firm: data.firm, exp: data.exp });
        setKeyMsg("");
        window.localStorage.setItem(KEY_STORE, value.trim());
        if (!silent) track("bulk_unlocked");
      } else {
        setAccess(null);
        window.localStorage.removeItem(KEY_STORE);
        if (!silent) setKeyMsg(data.message ?? "This access key is not valid.");
      }
    } catch {
      if (!silent) setKeyMsg("Could not check the key. Please try again.");
    } finally {
      setChecking(false);
    }
  }

  function run() {
    const { rows, errors } = parseBulkCsv(csv);
    const allowed = access ? rows : rows.slice(0, BULK_FREE_ROWS);
    const extra = rows.length - allowed.length;
    setNotes(extra > 0 ? [...errors, `Checked the first ${BULK_FREE_ROWS} returns. Enter your firm's access key to check all ${rows.length}.`] : errors);
    setResults(checkBulk(allowed));
    track("tool_used");
  }

  function openFile(file: File | undefined) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setCsv(String(reader.result ?? ""));
    reader.readAsText(file);
  }

  const counts = useMemo(() => {
    const c = { ok: 0, errors: 0, review: 0, unreadable: 0 };
    for (const r of results ?? []) c[r.status] += 1;
    return c;
  }, [results]);

  return (
    <div data-clarity-mask="True" className="bg-white rounded-2xl border border-neutral-200 p-6 space-y-6">
      <div className="flex flex-wrap gap-3">
        <button type="button" className="btn-outline text-sm flex items-center gap-2" onClick={() => saveFile("vat201-bulk-template.csv", BULK_TEMPLATE_HEADER + "\r\n", "text/csv")}>
          <Download size={14} /> Download the template
        </button>
        <label className="btn-outline text-sm flex items-center gap-2 cursor-pointer">
          <Upload size={14} /> Open a CSV file
          <input type="file" accept=".csv,text/csv" className="sr-only" onChange={(e) => openFile(e.target.files?.[0])} />
        </label>
      </div>

      <label className="block text-sm font-medium text-neutral-800">
        Returns, one per row (client name or code, then the VAT201 field values)
        <textarea
          value={csv}
          onChange={(e) => setCsv(e.target.value)}
          rows={8}
          className="mt-1.5 w-full rounded-lg border border-neutral-300 p-3 font-mono text-xs"
          placeholder={`${BULK_TEMPLATE_HEADER}\nClient A,115000,0,0,0,0,15000,0,0,0,0,0,0,3000,0,0,0,0,15000,3000,12000`}
        />
      </label>

      <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4">
        {access ? (
          <p className="text-sm text-neutral-700">
            <KeyRound size={14} className="inline mr-1 text-brand" />
            Firm access for <strong>{access.firm}</strong>, until {access.exp}. All returns in a batch are checked.
          </p>
        ) : (
          <div className="space-y-2">
            <p className="text-sm text-neutral-700">
              Free: the first {BULK_FREE_ROWS} returns in each batch. Firms with an access key check up to 500 at a time.{" "}
              <Link href="/contact?service=bulk-vat201-checker" className="text-brand underline">Ask for firm access</Link>.
            </p>
            <div className="flex flex-wrap gap-2">
              <input value={key} onChange={(e) => setKey(e.target.value)} placeholder="Paste your access key" className="flex-1 min-w-[220px] rounded-lg border border-neutral-300 px-3 py-2 text-xs font-mono" />
              <button type="button" disabled={checking || !key.trim()} onClick={() => unlock(key)} className="btn-outline text-sm">
                {checking ? "Checking…" : "Use key"}
              </button>
            </div>
            {keyMsg && <p className="text-xs text-red-700">{keyMsg}</p>}
          </div>
        )}
      </div>

      <button type="button" onClick={run} disabled={!csv.trim()} className="btn-primary text-sm">
        Check returns
      </button>

      {notes.length > 0 && (
        <ul className="text-xs text-neutral-600 space-y-1">{notes.map((n) => <li key={n}>{n}</li>)}</ul>
      )}

      {results && (
        <div className="space-y-4">
          <p className="text-sm text-neutral-800">
            {results.length} checked: {counts.errors} with errors, {counts.review} with review points, {counts.ok} with no errors found
            {counts.unreadable ? `, ${counts.unreadable} could not be read` : ""}.
          </p>
          <button type="button" className="btn-outline text-sm flex items-center gap-2" onClick={() => { saveFile("vat201-bulk-results.csv", resultsToCsv(results), "text/csv"); track("bulk_results_download"); }}>
            <Download size={14} /> Download results (.csv)
          </button>
          <ul className="space-y-3">
            {results.map((r) => (
              <li key={r.row} className={`rounded-lg border p-3 text-xs ${TONE[r.status]}`}>
                <p className="font-semibold">Row {r.row}: {r.client} · {statusText(r.status)}</p>
                {[...r.problems, ...(r.result?.errors ?? []), ...(r.result?.reviewPoints ?? [])].map((m) => (
                  <p key={m} className="mt-1">{m}</p>
                ))}
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="text-2xs text-neutral-500">
        Your figures stay in your browser and are never sent or stored. Only an access key, if you enter one, is checked with Sikatrix.
        The checks cover arithmetic and the standard-rate fraction only, not whether amounts are in the right fields for the business.
      </p>
    </div>
  );
}
