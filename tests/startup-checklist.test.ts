import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  DEFAULT_PROFILE,
  PHASES,
  STARTUP_ENTITIES,
  STEPS,
  firstAnniversary,
  ownersDueDate,
  registrationInRange,
  stepsFor,
  type StartupEntity,
  type StartupProfile,
} from "../lib/rules/startup-checklist";
import { isBusinessDay } from "../lib/rules/public-holidays";

const root = path.resolve(__dirname, "..");
const read = (p: string) => fs.readFileSync(path.join(root, p), "utf8");
const ids = (p: Partial<StartupProfile>) => stepsFor({ ...DEFAULT_PROFILE, ...p }).map((s) => s.id);
const step = (id: string) => STEPS.find((s) => s.id === id)!;

const PROFILES: StartupProfile[] = STARTUP_ENTITIES.flatMap((e) =>
  [false, true].flatMap((pays) => [false, true].flatMap((licence) => [false, true].map((bigSales) => ({ entity: e.id as StartupEntity, pays, licence, bigSales }))))
);

describe("startup checklist: content", () => {
  it("gives every step a time limit, text and an https source", () => {
    for (const s of STEPS) {
      expect(s.when.length > 0, s.id).toBe(true);
      expect(s.text.length > 0, s.id).toBe(true);
      expect(s.sources.length > 0, s.id).toBe(true);
      for (const src of s.sources) expect(src.url.startsWith("https://"), `${s.id}: ${src.url}`).toBe(true);
    }
  });

  it("has unique ids, known phases and no step that never shows", () => {
    expect(new Set(STEPS.map((s) => s.id)).size).toBe(STEPS.length);
    for (const s of STEPS) {
      expect(PHASES.some((p) => p.id === s.phase), s.id).toBe(true);
      expect(PROFILES.some((p) => s.applies(p)), s.id).toBe(true);
    }
  });

  it("links only to pages that exist", () => {
    for (const s of STEPS.filter((x) => x.help)) {
      const href = s.help!.href;
      const file = href.startsWith("/resources/")
        ? `content/posts/${href.slice("/resources/".length)}.md`
        : `app/(site)${href}/page.tsx`;
      expect(fs.existsSync(path.join(root, file)), `${s.id}: ${href}`).toBe(true);
    }
  });

  it("uses no em or en dashes in what visitors read", () => {
    const files = ["lib/rules/startup-checklist.ts", "components/tools/StartupChecklist.tsx", "app/(site)/tools/business-startup-checklist/page.tsx"];
    for (const f of files) expect(/[\u2013\u2014]/.test(read(f)), f).toBe(false);
  });

  it("keeps the figures that were checked at the source", () => {
    expect(step("register-pty").text).toContain("R175");
    expect(step("owners").when).toContain("10 business days");
    expect(step("coida").when).toContain("7 days");
    expect(step("paye").when).toContain("21 business days");
    expect(step("vat-watch").text).toContain("R2.3 million");
    expect(step("vat-watch").text).toContain("R120,000");
    expect(step("sdl").text).toContain("R500,000");
    // The one-month period for a public officer was deleted from the Act on 24 December 2024.
    expect(step("public-officer").when).not.toContain("month");
  });
});

describe("startup checklist: who gets which steps", () => {
  it("gives companies the CIPC steps and sole proprietors none", () => {
    for (const e of ["pty", "npc"] as const) {
      for (const id of ["owners", "public-officer", "annual-return", "afs"]) expect(ids({ entity: e })).toContain(id);
    }
    expect(stepsFor({ ...DEFAULT_PROFILE, entity: "sole" }).some((s) => s.phase === "register")).toBe(false);
    for (const id of ["owners", "public-officer", "annual-return", "afs", "itr14"]) expect(ids({ entity: "sole" })).not.toContain(id);
  });

  it("shows the staff steps only to those who pay someone", () => {
    for (const p of PROFILES) {
      expect(stepsFor(p).some((s) => s.phase === "staff")).toBe(p.pays);
      expect(stepsFor(p).some((s) => s.id === "payroll-dates")).toBe(p.pays);
    }
  });

  it("gives every profile exactly one VAT, licence, structure and income tax return step", () => {
    for (const p of PROFILES) {
      const list = stepsFor(p).map((s) => s.id);
      const count = (...x: string[]) => list.filter((id) => x.includes(id)).length;
      expect(count("vat-watch", "vat-register")).toBe(1);
      expect(count("licence-yes", "licence-check")).toBe(1);
      expect(count("structure-company", "structure-sole")).toBe(1);
      expect(count("itr14", "return-npc", "itr12")).toBe(1);
    }
  });

  it("offers turnover tax only where it can apply", () => {
    expect(ids({ entity: "pty" })).toContain("turnover");
    expect(ids({ entity: "npc" })).not.toContain("turnover");
    expect(ids({ entity: "pty", bigSales: true })).not.toContain("turnover");
  });
});

describe("startup checklist: dates", () => {
  it("counts 10 business days for the ownership declaration", () => {
    // Monday 11 January 2027 plus 10 business days, no public holidays between.
    expect(ownersDueDate("2027-01-11")).toBe("2027-01-25");
    // Friday 11 December 2026: skips 16 and 25 December and 1 January.
    expect(ownersDueDate("2026-12-11")).toBe("2026-12-29");
    expect(isBusinessDay(ownersDueDate("2027-03-19"))).toBe(true);
  });

  it("finds the first anniversary, also for 29 February", () => {
    expect(firstAnniversary("2027-01-14")).toBe("2028-01-14");
    expect(firstAnniversary("2028-02-29")).toBe("2029-02-28");
  });

  it("only works out dates the holiday list covers", () => {
    expect(registrationInRange("2027-06-01")).toBe(true);
    expect(registrationInRange("2025-12-31")).toBe(false);
    expect(registrationInRange("2028-02-01")).toBe(false);
    expect(registrationInRange("")).toBe(false);
  });
});

describe("startup checklist: page", () => {
  const src = read("components/tools/StartupChecklist.tsx");

  it("sends no answers anywhere and says where they are kept", () => {
    expect(src).not.toMatch(/fetch\(|XMLHttpRequest|sendBeacon/);
    expect(src).toContain('sendGAEvent("event", event, { tool: "startup_checklist" })');
    expect(src).toContain('data-clarity-mask="True"');
    expect(src).toContain("saved in this browser on this device only");
  });

  it("is live on the tools page, in the sitemap and in llms.txt", () => {
    expect(read("app/(site)/tools/page.tsx")).toContain('href: "/tools/business-startup-checklist"');
    expect(read("app/(site)/tools/page.tsx")).not.toContain("Coming soon");
    expect(read("app/sitemap.ts")).toContain("/tools/business-startup-checklist");
    expect(read("public/llms.txt")).toContain("(https://www.sikatrix.com/tools/business-startup-checklist)");
  });
});
