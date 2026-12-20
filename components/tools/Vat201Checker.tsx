"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { sendGAEvent } from "@next/third-parties/google";
import { FileCheck, AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { VAT201_FIELDS, checkVat201, type Vat201FieldKey, type Vat201Input } from "@/lib/rules/vat201-check";

function fmt(n: number) {
  return `R ${n.toLocaleString("en-ZA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

const GROUPS: { key: "output" | "input" | "total"; title: string; hint: string }[] = [
  { key: "output", title: "Output tax (sales)", hint: "Leave a field blank if it does not apply." },
  { key: "input", title: "Input tax (purchases)", hint: "Enter the VAT amounts you are claiming." },
  { key: "total", title: "Totals on your return", hint: "Optional: enter these to check the return's arithmetic." },
];

export default function Vat201Checker() {
  const [values, setValues] = useState<Partial<Record<Vat201FieldKey, string>>>({});
  const usedSent = useRef(false);

  // Analytics: records only that the checker was used or the contact link clicked. No figures are sent.
  function track(name: string) {
    try {
      sendGAEvent("event", name, { tool: "vat201_checker" });
    } catch {
      // Analytics must never break the tool.
    }
  }

  const input: Vat201Input = useMemo(() => {
    const out: Vat201Input = {};
    for (const [k, raw] of Object.entries(values)) {
      const n = parseFloat((raw ?? "").replace(/[\s,]/g, ""));
      if (!isNaN(n)) out[k as Vat201FieldKey] = n;
    }
    return out;
  }, [values]);

  const hasInput = Object.keys(input).length > 0;
  const result = useMemo(() => checkVat201(input), [input]);

  return (
    <div data-clarity-mask="True" className="bg-white rounded-2xl border border-neutral-200 overflow-hidden">
      <div className="bg-brand px-6 py-5 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
          <FileCheck size={20} className="text-white" />
        </div>
        <div>
          <h2 className="text-base font-bold text-white">VAT201 Return Checker</h2>
          <p className="text-xs text-brand-100">Checks your figures before you submit on eFiling</p>
        </div>
      </div>

      <div className="p-6 space-y-8">
        {GROUPS.map((group) => (
          <fieldset key={group.key}>
            <legend className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-1">{group.title}</legend>
            <p className="text-xs text-neutral-400 mb-3">{group.hint}</p>
            <div className="grid sm:grid-cols-2 gap-3">
              {VAT201_FIELDS.filter((f) => f.group === group.key).map((f) => (
                <label key={f.key} className="block">
                  <span className="text-xs text-neutral-700">
                    <strong className="text-brand">Field {f.number}</strong> {f.label}
                  </span>
                  <input
                    inputMode="decimal"
                    className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
                    placeholder="0.00"
                    value={values[f.key] ?? ""}
                    onChange={(e) => {
                      if (!usedSent.current) {
                        usedSent.current = true;
                        track("tool_used");
                      }
                      setValues((prev) => ({ ...prev, [f.key]: e.target.value }));
                    }}
                    aria-label={`Field ${f.number}`}
                  />
                </label>
              ))}
            </div>
          </fieldset>
        ))}

        {hasInput && (
          <div className="space-y-4" aria-live="polite">
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "Field 13 should be", value: result.expected13 },
                { label: "Field 19 should be", value: result.expected19 },
                { label: result.expected20 < 0 ? "Field 20 (refund)" : "Field 20 (payable)", value: result.expected20 },
              ].map((t) => (
                <div key={t.label} className="rounded-lg bg-neutral-50 border border-neutral-200 p-3">
                  <div className="text-2xs text-neutral-500">{t.label}</div>
                  <div className="text-sm font-bold text-neutral-900">{fmt(t.value)}</div>
                </div>
              ))}
            </div>

            {result.errors.length === 0 && result.reviewPoints.length === 0 && (
              <div className="flex gap-2 rounded-lg bg-green-50 border border-green-200 p-3 text-sm text-green-800">
                <CheckCircle2 size={18} className="flex-shrink-0" /> The arithmetic adds up. This checks the figures only, not your supporting documents or how each transaction was treated for VAT.
              </div>
            )}
            {result.errors.map((e) => (
              <div key={e} className="flex gap-2 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-800">
                <AlertTriangle size={18} className="flex-shrink-0" /> {e}
              </div>
            ))}
            {result.reviewPoints.map((p) => (
              <div key={p} className="flex gap-2 rounded-lg bg-amber-50 border border-amber-200 p-3 text-sm text-amber-900">
                <Info size={18} className="flex-shrink-0" /> {p}
              </div>
            ))}
          </div>
        )}

        <p className="text-xs text-neutral-400 leading-relaxed">
          Your figures stay in your browser: nothing is sent or stored. This checks arithmetic and common errors only; it is
          not a review of your return. For a full review before you submit,{" "}
          <Link href="/contact" onClick={() => track("consultation_click")} className="text-brand hover:underline">speak to a registered tax practitioner</Link>.
        </p>
      </div>
    </div>
  );
}
