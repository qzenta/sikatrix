"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { sendGAEvent } from "@next/third-parties/google";
import { Clock, ExternalLink, Info, ListChecks, Printer, RotateCcw } from "lucide-react";
import {
  DEFAULT_PROFILE,
  PHASES,
  REGISTRATION_RANGE,
  STARTUP_ENTITIES,
  STEPS,
  firstAnniversary,
  ownersDueDate,
  registrationInRange,
  stepsFor,
  type StartupEntity,
  type StartupProfile,
} from "@/lib/rules/startup-checklist";

const STORE = "sikatrix_startup_checklist_v1";

function longDate(iso: string): string {
  return new Date(iso + "T00:00:00Z").toLocaleDateString("en-ZA", {
    day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  });
}

const field = "mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand";
const label = "block text-xs font-semibold text-neutral-600 uppercase tracking-wider";

// Prints the checklist on its own, without the menu, the sidebar and the footer.
const PRINT_CSS = `@media print {
  body * { visibility: hidden; }
  #startup-checklist, #startup-checklist * { visibility: visible; }
  #startup-checklist { position: absolute; left: 0; top: 0; width: 100%; border: 0; overflow: visible; }
  #startup-checklist .no-print { display: none; }
  #startup-checklist li { break-inside: avoid; }
}`;

export default function StartupChecklist() {
  const [profile, setProfile] = useState<StartupProfile>(DEFAULT_PROFILE);
  const [registered, setRegistered] = useState("");
  const [done, setDone] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const usedSent = useRef(false);

  // Answers and ticks live in this browser only, so the visitor can come back to them.
  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(STORE) ?? "null");
      if (saved && typeof saved === "object") {
        const p = saved.profile ?? {};
        setProfile({
          entity: STARTUP_ENTITIES.some((e) => e.id === p.entity) ? p.entity : DEFAULT_PROFILE.entity,
          pays: p.pays === true,
          licence: p.licence === true,
          bigSales: p.bigSales === true,
        });
        if (typeof saved.registered === "string") setRegistered(saved.registered);
        if (Array.isArray(saved.done)) setDone(saved.done.filter((id: unknown) => STEPS.some((s) => s.id === id)));
      }
    } catch {
      // Storage blocked or unreadable: the checklist still works, it just isn't remembered.
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      const untouched = done.length === 0 && registered === "" && JSON.stringify(profile) === JSON.stringify(DEFAULT_PROFILE);
      if (untouched) window.localStorage.removeItem(STORE);
      else window.localStorage.setItem(STORE, JSON.stringify({ profile, registered, done }));
    } catch {
      // See above.
    }
  }, [loaded, profile, registered, done]);

  // Analytics: records only that the tool was used or the contact link clicked. No answers or ticks are sent.
  function track(event: string) {
    try {
      sendGAEvent("event", event, { tool: "startup_checklist" });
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

  const steps = useMemo(() => stepsFor(profile), [profile]);
  const ticked = steps.filter((s) => done.includes(s.id)).length;
  const percent = Math.round((ticked / steps.length) * 100);
  const company = profile.entity !== "sole";
  const dated = company && registrationInRange(registered);

  function toggle(id: string) {
    setDone((d) => (d.includes(id) ? d.filter((x) => x !== id) : [...d, id]));
  }
  function clear() {
    setProfile(DEFAULT_PROFILE);
    setRegistered("");
    setDone([]);
  }
  function yourDate(id: string): string | null {
    if (!dated) return null;
    if (id === "owners") return `Your last day: ${longDate(ownersDueDate(registered))}`;
    if (id === "annual-return") return `Your first one runs from ${longDate(firstAnniversary(registered))}`;
    return null;
  }

  return (
    <div id="startup-checklist" data-clarity-mask="True" className="bg-white rounded-2xl border border-neutral-200 overflow-hidden">
      <style>{PRINT_CSS}</style>
      <div className="bg-brand px-6 py-5 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center flex-shrink-0">
          <ListChecks size={20} className="text-white" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-base font-bold text-white">Business Startup Checklist</h2>
          <p className="text-xs text-brand-100">Answer four questions and tick off the steps that apply to you</p>
        </div>
      </div>

      <div className="p-5 sm:p-6 space-y-8" onChange={touched}>
        <div className="no-print space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block">
              <span className={label}>What are you starting?</span>
              <select
                className={field}
                value={profile.entity}
                onChange={(e) => setProfile({ ...profile, entity: e.target.value as StartupEntity })}
              >
                {STARTUP_ENTITIES.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
            </label>
            {company && (
              <label className="block">
                <span className={label}>Registration date, if you have it</span>
                <input
                  type="date"
                  className={field}
                  value={registered}
                  min={REGISTRATION_RANGE.from}
                  max={REGISTRATION_RANGE.to}
                  onChange={(e) => setRegistered(e.target.value)}
                />
              </label>
            )}
          </div>
          <fieldset className="space-y-3">
            <legend className={`${label} mb-2`}>Tick what is true for you</legend>
            <label className="flex items-start gap-3 text-sm text-neutral-700">
              <input type="checkbox" className="mt-1 h-4 w-4 flex-shrink-0 accent-brand" checked={profile.pays}
                onChange={(e) => setProfile({ ...profile, pays: e.target.checked })} />
              <span>
                I will pay salaries or wages
                <span className="block text-xs text-neutral-500">
                  {company ? "A salary to yourself as a director counts." : "Money you take out for yourself does not count."}
                </span>
              </span>
            </label>
            <label className="flex items-start gap-3 text-sm text-neutral-700">
              <input type="checkbox" className="mt-1 h-4 w-4 flex-shrink-0 accent-brand" checked={profile.licence}
                onChange={(e) => setProfile({ ...profile, licence: e.target.checked })} />
              <span>
                I will sell food, or run a health or entertainment venue
                <span className="block text-xs text-neutral-500">For example meals, take-aways, a sauna, a massage business, a nightclub or a games room.</span>
              </span>
            </label>
            <label className="flex items-start gap-3 text-sm text-neutral-700">
              <input type="checkbox" className="mt-1 h-4 w-4 flex-shrink-0 accent-brand" checked={profile.bigSales}
                onChange={(e) => setProfile({ ...profile, bigSales: e.target.checked })} />
              <span>I expect to sell more than R2.3 million in my first 12 months</span>
            </label>
          </fieldset>
        </div>

        <div className="border-t border-neutral-100 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-neutral-700" aria-live="polite">
              <strong>{ticked} of {steps.length}</strong> steps done
            </p>
            <div className="no-print flex gap-2">
              <button type="button" onClick={() => window.print()}
                className="inline-flex items-center gap-2 border border-neutral-200 text-neutral-700 text-xs font-semibold px-3 py-2 rounded-lg hover:bg-neutral-50">
                <Printer size={14} aria-hidden="true" /> Print
              </button>
              <button type="button" onClick={clear}
                className="inline-flex items-center gap-2 border border-neutral-200 text-neutral-700 text-xs font-semibold px-3 py-2 rounded-lg hover:bg-neutral-50">
                <RotateCcw size={14} aria-hidden="true" /> Start over
              </button>
            </div>
          </div>
          <div className="no-print mt-3 h-2 rounded-full bg-neutral-100 overflow-hidden" aria-hidden="true">
            <div className="h-full bg-accent transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${percent}%` }} />
          </div>
        </div>

        {PHASES.map((phase) => {
          const list = steps.filter((s) => s.phase === phase.id);
          if (list.length === 0) return null;
          return (
            <section key={phase.id} aria-labelledby={`phase-${phase.id}`}>
              <h3 id={`phase-${phase.id}`} className="text-base font-bold text-neutral-900">{phase.title}</h3>
              <p className="text-xs text-neutral-500 mt-0.5 mb-3">{phase.intro}</p>
              <ul className="divide-y divide-neutral-100 border border-neutral-200 rounded-xl">
                {list.map((step) => {
                  const checked = done.includes(step.id);
                  const own = yourDate(step.id);
                  return (
                    <li key={step.id} className={`p-4 ${checked ? "bg-neutral-50" : ""}`}>
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input type="checkbox" className="mt-0.5 h-5 w-5 flex-shrink-0 accent-brand" checked={checked} onChange={() => toggle(step.id)} />
                        <span className="min-w-0">
                          <span className={`block text-sm font-semibold ${checked ? "text-neutral-500 line-through" : "text-neutral-900"}`}>
                            {step.title}
                            {step.optional && <span className="font-normal text-neutral-500"> (optional)</span>}
                          </span>
                          <span className="mt-1 flex items-start gap-1.5 text-xs font-medium text-brand">
                            <Clock size={12} className="mt-0.5 flex-shrink-0" aria-hidden="true" />
                            <span>{step.when}{own && <strong className="block">{own}</strong>}</span>
                          </span>
                        </span>
                      </label>
                      <div className="pl-8 mt-2 space-y-2">
                        <p className="text-sm text-neutral-600 leading-relaxed">{step.text}</p>
                        {step.have && (
                          <div className="text-xs text-neutral-600">
                            <p className="font-semibold text-neutral-700">Have ready</p>
                            <ul className="list-disc pl-4 mt-0.5 space-y-0.5">
                              {step.have.map((h) => <li key={h}>{h}</li>)}
                            </ul>
                          </div>
                        )}
                        <p className="no-print flex flex-wrap gap-x-4 gap-y-1 text-xs">
                          {step.help && <Link href={step.help.href} className="text-brand font-medium hover:underline">{step.help.label}</Link>}
                          {step.sources.map((src) => (
                            <a key={src.url} href={src.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-neutral-500 hover:text-brand hover:underline">
                              {src.title} <ExternalLink size={10} className="flex-shrink-0" aria-hidden="true" />
                            </a>
                          ))}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}

        <div className="flex gap-2 rounded-lg bg-neutral-50 border border-neutral-200 p-3 text-xs text-neutral-600">
          <Info size={16} className="flex-shrink-0 text-brand" aria-hidden="true" />
          <p>
            Your answers and ticks are saved in this browser on this device only. They are never sent to us, and Start over deletes them.
            This is general information, not advice on your own business. Rules and fees change, so check the source before you rely on a step, or{" "}
            <Link href="/contact" onClick={() => track("consultation_click")} className="text-brand hover:underline">ask a registered tax practitioner</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}
