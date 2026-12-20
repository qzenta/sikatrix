import { describe, it, expect } from "vitest";
import { generateClientDeadlines, addBusinessDays, type ClientProfile } from "../lib/rules/client-calendar";
import { isBusinessDay } from "../lib/rules/public-holidays";
import { buildIcs, foldLine } from "../lib/ics";

const base: ClientProfile = {
  entity: "pty",
  fyeMonth: 2,
  vatCategory: "none",
  vatMethod: "efiling",
  employer: false,
  provisional: true,
};

const byRule = (list: ReturnType<typeof generateClientDeadlines>, rule: string) => list.filter((d) => d.ruleId === rule);

describe("client deadline calendar: year-end rules for companies", () => {
  it("dates provisional tax, AFS and ITR14 from a February year-end", () => {
    const list = generateClientDeadlines(base);
    expect(byRule(list, "provisional-p1").map((d) => d.nominal)).toContain("2026-08-31");
    expect(byRule(list, "provisional-p2").map((d) => d.nominal)).toContain("2027-02-28");
    // 28 Feb 2027 is a Sunday, so the second period moves to Friday 26 Feb.
    expect(byRule(list, "provisional-p2").find((d) => d.nominal === "2027-02-28")?.date).toBe("2027-02-26");
    expect(byRule(list, "afs").map((d) => d.nominal)).toContain("2026-08-31");
    expect(byRule(list, "itr14").find((d) => d.nominal === "2027-02-28")?.date).toBe("2027-02-26");
  });

  it("dates provisional tax from a June year-end", () => {
    const list = generateClientDeadlines({ ...base, fyeMonth: 6 });
    expect(byRule(list, "provisional-p1").map((d) => d.nominal)).toContain("2026-12-31");
    expect(byRule(list, "provisional-p2").map((d) => d.nominal)).toContain("2027-06-30");
    expect(byRule(list, "itr14").map((d) => d.nominal)).toContain("2027-06-30");
  });

  it("gives every adjusted date a business day on or before the nominal date", () => {
    for (const d of generateClientDeadlines({ ...base, fyeMonth: 9, employer: true, vatCategory: "B" })) {
      // Published SARS window dates (EMP501, filing season) are not shifted; computed due dates are.
      if (["provisional-p1", "provisional-p2", "afs", "itr14", "emp201-monthly"].includes(d.ruleId) || d.category === "VAT") {
        expect(isBusinessDay(d.date), `${d.id} ${d.date}`).toBe(true);
      }
      expect(d.date <= d.nominal).toBe(true);
    }
  });
});

describe("client deadline calendar: CIPC annual return", () => {
  it("counts 30 business days after a company's anniversary", () => {
    const list = generateClientDeadlines({ ...base, registrationDate: "2015-03-15" });
    const r2027 = list.find((d) => d.id === "cipc-annual-return:2027");
    expect(r2027).toBeDefined();
    let count = 0;
    let d = "2027-03-15";
    while (d < r2027!.date) {
      const next = new Date(d + "T00:00:00Z");
      next.setUTCDate(next.getUTCDate() + 1);
      d = next.toISOString().slice(0, 10);
      if (isBusinessDay(d)) count++;
    }
    expect(count).toBe(30);
    expect(addBusinessDays("2027-03-15", 30)).toBe(r2027!.date);
  });

  it("gives a close corporation until the end of the month after its anniversary month", () => {
    const list = generateClientDeadlines({ ...base, entity: "cc", registrationDate: "2010-03-15" });
    expect(list.find((d) => d.id === "cipc-annual-return:2027")?.nominal).toBe("2027-04-30");
  });

  it("adds no annual return without a registration date", () => {
    expect(byRule(generateClientDeadlines(base), "cipc-annual-return")).toHaveLength(0);
  });
});

describe("client deadline calendar: what applies to whom", () => {
  it("adds EMP201 and EMP501 only for employers", () => {
    expect(byRule(generateClientDeadlines(base), "emp201-monthly")).toHaveLength(0);
    const emp = generateClientDeadlines({ ...base, employer: true });
    expect(byRule(emp, "emp201-monthly").length).toBeGreaterThan(20);
    expect(emp.some((d) => d.ruleId.startsWith("emp501"))).toBe(true);
  });

  it("adds VAT201 only when VAT registered, by category", () => {
    expect(generateClientDeadlines(base).some((d) => d.category === "VAT")).toBe(false);
    const vat = generateClientDeadlines({ ...base, vatCategory: "B" });
    expect(vat.filter((d) => d.category === "VAT").length).toBe(12);
  });

  it("gives a non-provisional individual the ITR12 filing window and no company dates", () => {
    const list = generateClientDeadlines({ ...base, entity: "individual", provisional: false });
    expect(list.some((d) => d.ruleId.startsWith("itr12-nonprov"))).toBe(true);
    expect(list.some((d) => ["itr14", "afs", "provisional-p1"].includes(d.ruleId))).toBe(false);
  });

  it("gives a trust the trust filing season and February provisional dates", () => {
    const list = generateClientDeadlines({ ...base, entity: "trust" });
    expect(list.some((d) => d.ruleId.startsWith("trusts-open"))).toBe(true);
    expect(list.some((d) => d.ruleId === "itr14")).toBe(false);
  });

  it("returns dates in order, inside the calendar window", () => {
    const list = generateClientDeadlines({ ...base, employer: true, vatCategory: "A", registrationDate: "2019-07-01" });
    const dates = list.map((d) => d.date);
    expect([...dates].sort()).toEqual(dates);
    expect(dates[0] >= "2026-03-01").toBe(true);
    expect(dates.at(-1)! <= "2028-02-29").toBe(true);
  });
});

describe("ics file", () => {
  const ics = buildIcs(
    "Acme, Pty: deadlines",
    [
      { uid: "a@x", date: "2027-02-26", summary: "Acme: ITR14, due", description: "Line; with, punctuation " + "x".repeat(120), alarmDaysBefore: 7 },
      { uid: "b@x", date: "2027-12-31", summary: "Acme: year-end", description: "End of year" },
    ],
    new Date("2026-12-20T10:00:00Z")
  );

  it("writes a calendar with one event per deadline and CRLF line ends", () => {
    expect(ics.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
    expect(ics.trimEnd().endsWith("END:VCALENDAR")).toBe(true);
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(2);
    expect(ics).not.toMatch(/[^\r]\n/);
  });

  it("uses all-day dates with an end on the next day, across a year boundary", () => {
    expect(ics).toContain("DTSTART;VALUE=DATE:20270226");
    expect(ics).toContain("DTEND;VALUE=DATE:20270227");
    expect(ics).toContain("DTEND;VALUE=DATE:20280101");
  });

  it("escapes text, adds the reminder and folds long lines", () => {
    expect(ics).toContain("SUMMARY:Acme: ITR14\\, due");
    expect(ics).toContain("X-WR-CALNAME:Acme\\, Pty: deadlines");
    expect(ics).toContain("TRIGGER:-P7D");
    for (const line of ics.split("\r\n")) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    expect(foldLine("short")).toBe("short");
  });
});
