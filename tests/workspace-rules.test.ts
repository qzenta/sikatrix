import { describe, it, expect } from "vitest";
import type { WorkspaceClient, WorkspaceEngagement } from "../lib/workspace/data";
import {
  parseFye, lastDayOfMonth, entityKind, hasService, computeDeadlines, clientDeadlines, emp201Deadlines,
  vatClients, VAT_NOTE, missingItems, missingInfoRows, onboardingGroups, filterClients, openEngagements,
  summarize, todayInSA, isCompleted, relevantYearEnds, ONBOARDING_STAGES,
} from "../lib/workspace/rules";
import { adjustDueDate } from "../lib/rules/public-holidays";

// ---- synthetic data only ----
let n = 0;
const client = (o: Partial<WorkspaceClient> = {}): WorkspaceClient => ({
  id: `c${++n}`, name: `Client ${n}`, entityType: "Pty Ltd", status: "Active", onboardingStage: "Onboarding Complete",
  fye: "February", services: ["AFS", "Tax"], platform: null, industry: null, onboardingDate: null,
  welcomeSent: false, engagementSent: false, clientReminders: false, shareCertIssued: false,
  regNo: "2020/000001/07", contactName: "Test Person", email: "t@example.test", phone: "000", vatRegistered: false,
  engagementIds: [], ...o,
});
const eng = (o: Partial<WorkspaceEngagement> = {}): WorkspaceEngagement => ({
  id: `e${++n}`, taskName: "Task", clientIds: [], status: "In Progress", serviceType: "AFS", periodCovered: null,
  dateCompleted: null, invoiceStatus: null, ...o,
});
const TODAY = "2026-12-14"; // Monday

describe("date math", () => {
  it("parses FYE month names", () => {
    expect(parseFye("February")).toBe(2);
    expect(parseFye("Dec")).toBe(12);
    expect(parseFye(" jan ")).toBe(1);
    expect(parseFye("Smarch")).toBeNull();
    expect(parseFye(null)).toBeNull();
  });
  it("last day of month across leap years and overflow", () => {
    expect(lastDayOfMonth(2024, 2)).toBe("2024-02-29");
    expect(lastDayOfMonth(2027, 2)).toBe("2027-02-28");
    expect(lastDayOfMonth(2100, 2)).toBe("2100-02-28");
    expect(lastDayOfMonth(2026, 8 + 6)).toBe("2027-02-28"); // overflow into next year
    expect(lastDayOfMonth(2027, 8 + 6)).toBe("2028-02-29"); // leap year
    expect(lastDayOfMonth(2026, 12 + 12)).toBe("2027-12-31");
  });
  it("picks the latest past and the next year end", () => {
    expect(relevantYearEnds(2, "2026-12-14")).toEqual(["2026-02-28", "2027-02-28"]);
    expect(relevantYearEnds(2, "2027-02-28")).toEqual(["2027-02-28", "2028-02-29"]); // year end day counts as past
    expect(relevantYearEnds(12, "2026-12-14")).toEqual(["2025-12-31", "2026-12-31"]);
  });
});

describe("entity and service matching", () => {
  it("classifies entity types", () => {
    expect(entityKind("Pty Ltd")).toBe("pty");
    expect(entityKind("CC")).toBe("cc");
    expect(entityKind("NGO/NPC")).toBe("npc");
    expect(entityKind("Trust")).toBe("trust");
    expect(entityKind("Individual")).toBe("individual");
    expect(entityKind("Sole Prop")).toBe("sole");
    expect(entityKind(null)).toBe("unset");
  });
  it("matches services case-insensitively", () => {
    expect(hasService({ services: ["afs"] }, "AFS")).toBe(true);
    expect(hasService({ services: ["Payroll"] }, "Payroll")).toBe(true);
    expect(hasService({ services: ["Bookkeeping"] }, "Tax")).toBe(false);
  });
});

describe("AFS and ITR14 deadlines", () => {
  it("Pty Ltd, FYE Feb: AFS 6 months and ITR14 12 months after year end, ITR14 Sunday shifts to Friday", () => {
    const c = client({ services: ["AFS", "Tax"] });
    const d = clientDeadlines(c, [], TODAY);
    const afs = d.filter((x) => x.kind === "AFS").map((x) => [x.period, x.due]);
    const itr = d.filter((x) => x.kind === "ITR14");
    expect(afs).toEqual([["2026-02-28", "2026-08-31"], ["2027-02-28", "2027-08-31"]]);
    expect(itr.map((x) => [x.nominal, x.due])).toEqual([["2027-02-28", "2027-02-26"], ["2028-02-29", "2028-02-29"]]);
    expect(itr[0]).toMatchObject({ shifted: true, shiftReason: "a Sunday" });
    expect(d.find((x) => x.due === "2026-08-31")!.status).toBe("overdue");
  });
  it("handles a leap-year AFS due date (FYE Aug 2027 -> 29 Feb 2028)", () => {
    const c = client({ fye: "August", services: ["AFS"] });
    const d = clientDeadlines(c, [], "2027-12-01").filter((x) => x.kind === "AFS");
    expect(d[0]).toMatchObject({ period: "2027-08-31", nominal: "2028-02-29" });
  });
  it("handles a December year end across the year boundary", () => {
    const c = client({ fye: "December", services: ["AFS", "Tax"] });
    const d = clientDeadlines(c, [], TODAY);
    expect(d.find((x) => x.kind === "AFS" && x.period === "2026-12-31")!.due).toBe("2027-06-30");
    expect(d.find((x) => x.kind === "ITR14" && x.period === "2026-12-31")!.due).toBe("2027-12-31");
  });
  it("CC gets AFS and ITR14; NGO/NPC gets AFS only", () => {
    const cc = clientDeadlines(client({ entityType: "CC" }), [], TODAY);
    expect(new Set(cc.map((x) => x.kind))).toEqual(new Set(["AFS", "ITR14"]));
    const npc = clientDeadlines(client({ entityType: "NGO/NPC" }), [], TODAY);
    expect(new Set(npc.map((x) => x.kind))).toEqual(new Set(["AFS"]));
  });
  it("Trust gets no AFS or ITR14, even with AFS and Tax services", () => {
    expect(clientDeadlines(client({ entityType: "Trust" }), [], TODAY)).toEqual([]);
  });
  it("Individual and Sole Prop get none; missing FYE or service gets none", () => {
    expect(clientDeadlines(client({ entityType: "Individual" }), [], TODAY)).toEqual([]);
    expect(clientDeadlines(client({ entityType: "Sole Prop" }), [], TODAY)).toEqual([]);
    expect(clientDeadlines(client({ fye: null }), [], TODAY)).toEqual([]);
    expect(clientDeadlines(client({ services: ["Bookkeeping"] }), [], TODAY)).toEqual([]);
  });
  it("only Active clients get deadlines", () => {
    for (const status of ["Prospect", "Inactive", null]) expect(clientDeadlines(client({ status }), [], TODAY)).toEqual([]);
  });
});

describe("weekend and public holiday shifts", () => {
  it("moves a Saturday and a Sunday to the Friday before", () => {
    expect(adjustDueDate("2026-11-07", "preceding").date).toBe("2026-11-06"); // Sat
    expect(adjustDueDate("2027-02-28", "preceding").date).toBe("2027-02-26"); // Sun
  });
  it("moves a public holiday (and the weekend before it) to the previous business day", () => {
    expect(adjustDueDate("2026-12-25", "preceding")).toMatchObject({ date: "2026-12-24", adjusted: true });
    expect(adjustDueDate("2026-12-16", "preceding").date).toBe("2026-12-15");
    expect(adjustDueDate("2027-03-22", "preceding").date).toBe("2027-03-19"); // observed Monday after Sunday 21 Mar
    expect(adjustDueDate("2026-08-10", "preceding").date).toBe("2026-08-07"); // observed Monday after Sunday 9 Aug
  });
});

describe("EMP201", () => {
  const payroll = client({ services: ["Payroll"], entityType: "Pty Ltd" });
  it("shows the current and next due only: 7th of the month after the payroll month, shifted back", () => {
    const d = emp201Deadlines(payroll, TODAY);
    expect(d.map((x) => [x.period, x.nominal, x.due])).toEqual([
      ["2026-12", "2027-01-07", "2027-01-07"],
      ["2027-01", "2027-02-07", "2027-02-05"], // Sunday -> Friday
    ]);
    expect(d[0].periodLabel).toBe("December 2026 payroll");
  });
  it("includes today's due date and rolls across the year end", () => {
    expect(emp201Deadlines(payroll, "2026-12-07")[0]).toMatchObject({ due: "2026-12-07", daysUntil: 0, status: "due-soon" });
    expect(emp201Deadlines(payroll, "2026-12-30").map((x) => x.due)).toEqual(["2027-01-07", "2027-02-05"]);
  });
  it("applies to clients with the Payroll service, regardless of entity type; none without it", () => {
    expect(clientDeadlines(client({ entityType: "Trust", services: ["Payroll"], fye: null }), [], TODAY)).toHaveLength(2);
    expect(clientDeadlines(client({ services: ["AFS"], fye: null }), [], TODAY).some((x) => x.kind === "EMP201")).toBe(false);
  });
});

describe("completed engagements hide yearly deadlines", () => {
  const c = client({ id: "cx", services: ["AFS", "Tax"] });
  const done = (o: Partial<WorkspaceEngagement>) => eng({ clientIds: ["cx"], status: "Completed", serviceType: "AFS", periodCovered: "FY Feb 2026", ...o });
  it("hides the matching AFS year only", () => {
    const d = clientDeadlines(c, [done({})], TODAY).filter((x) => x.kind === "AFS");
    expect(d.map((x) => x.period)).toEqual(["2027-02-28"]);
  });
  it("hides ITR14 when a Tax or ITR14 engagement for that year is Completed", () => {
    const d = clientDeadlines(c, [done({ serviceType: "ITR14", periodCovered: "2026" })], TODAY).filter((x) => x.kind === "ITR14");
    expect(d.map((x) => x.period)).toEqual(["2027-02-28"]);
  });
  it("does not hide when not Completed, other client, other year, other service, or wrong month", () => {
    for (const e of [
      done({ status: "In Progress" }), done({ clientIds: ["other"] }), done({ periodCovered: "FY Feb 2025" }),
      done({ serviceType: "Payroll" }), done({ periodCovered: "FY Aug 2026" }), done({ periodCovered: null }),
    ]) {
      expect(clientDeadlines(c, [e], TODAY).filter((x) => x.kind === "AFS" && x.period === "2026-02-28"), JSON.stringify(e)).toHaveLength(1);
    }
  });
  it("isCompleted matches a period with no month name on the year alone", () => {
    expect(isCompleted([done({ periodCovered: "2026" })], "cx", "AFS", "2026-02-28")).toBe(true);
    expect(isCompleted([done({})], null, "AFS", "2026-02-28")).toBe(false);
  });
});

describe("ordering and VAT", () => {
  it("lists overdue items first, then by due date", () => {
    const a = client({ name: "A", fye: "February", services: ["AFS"], entityType: "Pty Ltd" });
    const b = client({ name: "B", fye: "December", services: ["Payroll", "AFS"] });
    const d = computeDeadlines([a, b], [], TODAY);
    const statuses = d.map((x) => x.status);
    const firstNonOverdue = statuses.findIndex((s) => s !== "overdue");
    expect(statuses.slice(0, firstNonOverdue).every((s) => s === "overdue")).toBe(true);
    expect(statuses.slice(firstNonOverdue).includes("overdue")).toBe(false);
    expect(d[0]).toMatchObject({ status: "overdue", kind: "AFS", period: "2025-12-31", due: "2026-06-30" }); // earliest overdue first
    const rest = d.slice(firstNonOverdue).map((x) => x.due);
    expect([...rest].sort()).toEqual(rest);
  });
  it("never computes VAT201 dates; lists VAT-registered Active clients with the standard note", () => {
    const v1 = client({ name: "Vee", vatRegistered: true });
    const v2 = client({ name: "Prospect Vee", vatRegistered: true, status: "Prospect" });
    const v3 = client({ name: "No Vat", vatRegistered: false });
    expect(vatClients([v1, v2, v3]).map((c) => c.name)).toEqual(["Vee"]);
    expect(VAT_NOTE).toBe("VAT category not recorded; dates not calculated");
    expect(computeDeadlines([v1, v2], [], TODAY).some((x) => (x.kind as string) === "VAT201")).toBe(false);
  });
});

describe("missing info", () => {
  it("flags each empty required item", () => {
    const c = client({ regNo: null, contactName: " ", email: null, phone: null, fye: null, entityType: null, services: [] });
    expect(missingItems(c)).toEqual(["Reg No", "Contact", "Email", "Phone", "Entity Type", "Services"]);
    // FYE needs AFS or Tax service
    expect(missingItems(client({ fye: null, services: ["AFS"] }))).toEqual(["FYE"]);
    expect(missingItems(client({ fye: null, services: ["Payroll"] }))).toEqual([]);
  });
  it("does not require Reg No or FYE for Individual and Sole Prop", () => {
    for (const entityType of ["Individual", "Sole Prop"]) {
      expect(missingItems(client({ entityType, regNo: null, fye: null, services: ["AFS", "Tax"] }))).toEqual([]);
    }
  });
  it("covers Active and Prospect only, and filters by item", () => {
    const a = client({ name: "A", email: null });
    const p = client({ name: "P", status: "Prospect", phone: null });
    const x = client({ name: "X", status: "Inactive", email: null });
    const rows = missingInfoRows([a, p, x]);
    expect(rows.map((r) => r.client.name)).toEqual(["A", "P"]);
    expect(missingInfoRows([a, p, x], "Email").map((r) => r.client.name)).toEqual(["A"]);
    expect(missingInfoRows([a, p, x], "Phone").map((r) => r.client.name)).toEqual(["P"]);
  });
});

describe("onboarding groups", () => {
  it("orders the stages, ends with Not set, and never alters status", () => {
    const cs = [
      client({ name: "Z", onboardingStage: null, status: "Prospect" }),
      client({ name: "B", onboardingStage: "engagement sent", status: "Active" }),
      client({ name: "A", onboardingStage: "Enquiry", status: "Active" }),
      client({ name: "Q", onboardingStage: "Weird Stage" }),
    ];
    const g = onboardingGroups(cs);
    expect(g.map((x) => x.stage)).toEqual([...ONBOARDING_STAGES, "Weird Stage", "Not set"]);
    expect(g[0].clients.map((c) => c.name)).toEqual(["A"]);
    expect(g[4].clients.map((c) => c.name)).toEqual(["B"]);
    expect(g.at(-1)!.clients.map((c) => c.name)).toEqual(["Z"]);
    expect(g.flatMap((x) => x.clients).find((c) => c.name === "Z")!.status).toBe("Prospect");
  });
});

describe("clients filters", () => {
  const cs = [
    client({ name: "Alpha", status: "Active", services: ["Payroll"], regNo: null }),
    client({ name: "Beta", status: "Prospect", services: ["AFS"] }),
    client({ name: "Gamma Holdings", status: "Active", services: ["AFS", "Tax"], regNo: "x" }),
    client({ name: "Indy", entityType: "Individual", regNo: null, services: [] }),
  ];
  it("filters", () => {
    expect(filterClients(cs, { filter: "all" })).toHaveLength(4);
    expect(filterClients(cs, { filter: "active" }).map((c) => c.name)).toEqual(["Alpha", "Gamma Holdings", "Indy"]);
    expect(filterClients(cs, { filter: "service", service: "afs" }).map((c) => c.name)).toEqual(["Beta", "Gamma Holdings"]);
    expect(filterClients(cs, { filter: "missing-reg" }).map((c) => c.name)).toEqual(["Alpha"]); // Individual exempt
    expect(filterClients(cs, { filter: "all", q: " HOLD " }).map((c) => c.name)).toEqual(["Gamma Holdings"]);
  });
  it("treats a null or blank status as its own 'Not set' value, never dropping the row", () => {
    const unset = [
      client({ name: "Null Status", status: null }),
      client({ name: "Blank Status", status: "   " }),
      client({ name: "Active One", status: "Active" }),
      client({ name: "Prospect One", status: "Prospect" }),
    ];
    expect(filterClients(unset, { filter: "not-set" }).map((c) => c.name)).toEqual(["Blank Status", "Null Status"]);
    const s = summarize(unset, [], TODAY);
    expect(s).toMatchObject({ activeClients: 1, prospects: 1, statusNotSet: 2 });
    // Every client is counted in exactly one status bucket, so none can silently drop out.
    expect(s.activeClients + s.prospects + s.statusNotSet).toBe(unset.length);
  });
});

describe("engagements and summary", () => {
  const c1 = client({ id: "k1", name: "Kay" });
  const es = [
    eng({ clientIds: ["k1"], status: "In Progress" }), eng({ clientIds: ["k1"], status: "On Hold" }),
    eng({ clientIds: ["k1"], status: null }), eng({ clientIds: ["k1"], status: "Completed" }), eng({ clientIds: [], status: "completed" }),
  ];
  it("lists every engagement not Completed, including blank status", () => {
    const rows = openEngagements(es, [c1]);
    expect(rows).toHaveLength(3);
    expect(rows.every((r) => r.clientName === "Kay")).toBe(true);
  });
  it("summarises counts with no money fields", () => {
    const cs = [
      c1,
      client({ status: "Prospect" }),
      client({ status: "Active", email: null }),
    ];
    const s = summarize(cs, es, TODAY);
    expect(s).toMatchObject({ activeClients: 2, prospects: 1, openEngagements: 3, clientsMissingInfo: 1 });
    expect(s.deadlinesOverdueOrSoon).toBeGreaterThan(0); // AFS 2026-08-31 overdue
    expect(Object.keys(s).join(" ")).not.toMatch(/fee|amount|rand|zar|price|revenue/i);
  });
});

describe("todayInSA", () => {
  it("uses South African time (UTC+2)", () => {
    expect(todayInSA(new Date("2026-12-13T23:30:00Z"))).toBe("2026-12-14");
    expect(todayInSA(new Date("2026-12-14T21:59:00Z"))).toBe("2026-12-14");
  });
});
