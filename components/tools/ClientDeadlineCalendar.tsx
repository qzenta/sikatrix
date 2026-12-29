"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { sendGAEvent } from "@next/third-parties/google";
import { CalendarPlus, Download, Info } from "lucide-react";
import { VAT_CATEGORIES, VAT_METHODS, type VatCategory, type VatMethod } from "@/lib/rules/compliance-calendar";
import {
  CLIENT_ENTITIES,
  generateClientDeadlines,
  isCompany,
  type ClientEntity,
  type ClientProfile,
} from "@/lib/rules/client-calendar";
import { buildIcs } from "@/lib/ics";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function todayIso(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function formatDate(iso: string): string {
  return new Date(iso + "T00:00:00Z").toLocaleDateString("en-ZA", {
    weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
  });
}

const field = "mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand";
const label = "block text-xs font-semibold text-neutral-600 uppercase tracking-wider";

export default function ClientDeadlineCalendar() {
  const [name, setName] = useState("");
  const [entity, setEntity] = useState<ClientEntity>("pty");
  const [fyeMonth, setFyeMonth] = useState(2);
  const [vatCategory, setVatCategory] = useState<VatCategory | "none">("none");
  const [vatMethod, setVatMethod] = useState<VatMethod>("efiling");
  const [employer, setEmployer] = useState(false);
  const [provisional, setProvisional] = useState(false);
  const [registrationDate, setRegistrationDate] = useState("");
  const [today, setToday] = useState<string | null>(null);
  const usedSent = useRef(false);

  useEffect(() => setToday(todayIso()), []);

  // Analytics: records only that the tool was used or a calendar downloaded. No client details are sent.
  function track(event: string) {
    try {
      sendGAEvent("event", event, { tool: "client_deadline_calendar" });
    } catch {
      // Analytics must never break the tool.
    }
  }
  function touched() {
    if (!usedSent.current) {
      usedSent.current = true;
      track("tool_used");
    }
  }

  const company = isCompany(entity);
  const profile: ClientProfile = {
    entity,
    fyeMonth: company ? fyeMonth : 2,
    vatCategory,
    vatMethod,
    employer,
    provisional: entity === "individual" ? provisional : true,
    registrationDate: company && registrationDate ? registrationDate : undefined,
  };

  const all = useMemo(() => generateClientDeadlines(profile), [
    entity, fyeMonth, vatCategory, vatMethod, employer, provisional, registrationDate, // eslint-disable-line react-hooks/exhaustive-deps
  ]);
  const upcoming = today ? all.filter((d) => d.date >= today) : all;
  const who = name.trim() || "Client";

  function download() {
    track("calendar_download");
    const ics = buildIcs(
      `${who}: SARS and CIPC deadlines`,
      upcoming.map((d) => ({
        uid: `${d.id}@client-deadline-calendar.sikatrix.com`,
        date: d.date,
        summary: `${who}: ${d.title}`,
        description: `${d.description} Rule: ${d.rule}.${d.adjusted ? ` Moved from ${d.nominal} because it falls on ${d.adjustmentReason}.` : ""} Source: ${d.source.title} ${d.source.url}. Check every date against SARS or CIPC before you rely on it.`,
        url: d.source.url,
        alarmDaysBefore: 7,
      }))
    );
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${who.replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase() || "client"}-deadlines.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div data-clarity-mask="True" className="bg-white rounded-2xl border border-neutral-200 overflow-hidden">
      <div className="bg-brand px-6 py-5 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
          <CalendarPlus size={20} className="text-white" />
        </div>
        <div>
          <h2 className="text-base font-bold text-white">Client Deadline Calendar</h2>
          <p className="text-xs text-brand-100">One client&apos;s SARS and CIPC deadlines, ready for Google, Outlook or Apple Calendar</p>
        </div>
      </div>

      <div className="p-6 space-y-6" onChange={touched}>
        <div className="grid sm:grid-cols-2 gap-4">
          <label className="block">
            <span className={label}>Client name (optional)</span>
            <input className={field} value={name} onChange={(e) => setName(e.target.value)} placeholder="Shown in your calendar only" maxLength={60} />
          </label>
          <label className="block">
            <span className={label}>Entity type</span>
            <select className={field} value={entity} onChange={(e) => setEntity(e.target.value as ClientEntity)}>
              {CLIENT_ENTITIES.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
          </label>
          {company && (
            <label className="block">
              <span className={label}>Financial year-end</span>
              <select className={field} value={fyeMonth} onChange={(e) => setFyeMonth(Number(e.target.value))}>
                {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
              </select>
            </label>
          )}
          {company && (
            <label className="block">
              <span className={label}>Registration date (for the CIPC annual return)</span>
              <input type="date" className={field} value={registrationDate} onChange={(e) => setRegistrationDate(e.target.value)} />
            </label>
          )}
          <label className="block">
            <span className={label}>VAT</span>
            <select className={field} value={vatCategory} onChange={(e) => setVatCategory(e.target.value as VatCategory | "none")}>
              <option value="none">Not VAT registered</option>
              {VAT_CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          {vatCategory !== "none" && (
            <label className="block">
              <span className={label}>VAT201 submitted by</span>
              <select className={field} value={vatMethod} onChange={(e) => setVatMethod(e.target.value as VatMethod)}>
                {VAT_METHODS.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </label>
          )}
        </div>
        <div className="flex flex-wrap gap-5 text-sm text-neutral-700">
          <label className="inline-flex items-center gap-2">
            <input type="checkbox" checked={employer} onChange={(e) => setEmployer(e.target.checked)} /> Has employees (PAYE)
          </label>
          {entity === "individual" && (
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" checked={provisional} onChange={(e) => setProvisional(e.target.checked)} /> Provisional taxpayer
            </label>
          )}
        </div>
        {!company && (
          <p className="text-xs text-neutral-600">Trusts and individuals use the 28/29 February year-end, so their dates follow the SARS calendar.</p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-5">
          <p className="text-sm text-neutral-700">
            <strong>{upcoming.length}</strong> deadlines{today ? " from today" : ""} to February 2028
          </p>
          <button
            type="button"
            onClick={download}
            disabled={upcoming.length === 0}
            className="inline-flex items-center gap-2 bg-accent text-brand-dark text-sm font-semibold px-4 py-2 rounded-lg hover:bg-accent/90 disabled:opacity-50"
          >
            <Download size={16} /> Download calendar (.ics)
          </button>
        </div>

        <ol className="divide-y divide-neutral-100 border border-neutral-100 rounded-xl">
          {upcoming.slice(0, 12).map((d) => (
            <li key={d.id} className="p-3 sm:flex sm:items-start sm:gap-4">
              <p className="text-xs font-semibold text-brand w-32 flex-shrink-0">{formatDate(d.date)}</p>
              <div>
                <p className="text-sm font-medium text-neutral-900">{d.title}{d.indicative ? " (indicative)" : ""}</p>
                <p className="text-xs text-neutral-600">{d.description}</p>
              </div>
            </li>
          ))}
        </ol>
        {upcoming.length > 12 && (
          <p className="text-xs text-neutral-600">Showing the next 12. The download includes all {upcoming.length}, each with a reminder 7 days before.</p>
        )}

        <div className="flex gap-2 rounded-lg bg-neutral-50 border border-neutral-200 p-3 text-xs text-neutral-600">
          <Info size={16} className="flex-shrink-0 text-brand" />
          <p>
            Your client&apos;s details stay in your browser and are never sent or stored. Dates follow published SARS and CIPC rules, with
            weekend and public holiday shifts. Dates marked indicative depend on notices SARS has not published yet. Check each date before you rely
            on it, or{" "}
            <Link href="/contact" onClick={() => track("consultation_click")} className="text-brand hover:underline">ask a registered tax practitioner</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}
