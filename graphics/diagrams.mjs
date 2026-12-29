// Graphics that sit inside an article, 1200 px wide and as tall as they need to be. HTML and CSS, shown whole on the page.
// Text stays at 30 px or more, because a phone shows the picture at under a third of this size.
// Figures come from figures.json, and tests/article-graphics.test.ts checks them.
import { readFileSync } from "node:fs";
import path from "node:path";

const F = JSON.parse(readFileSync(path.join(import.meta.dirname, "figures.json"), "utf8"));
const logo = readFileSync(path.join(import.meta.dirname, "../public/logo.png")).toString("base64");
const R = (n) => `R${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;

const css = `*{box-sizing:border-box;margin:0}body{margin:0;font-family:Inter,system-ui,sans-serif;color:#0F2347}
main{width:1200px;padding:68px 64px 48px;background:radial-gradient(420px 380px at 1130px 80px,#FBEBCB,transparent 75%),linear-gradient(#fff,#EDF2FB)}
.eye{font-size:31px;font-weight:600;letter-spacing:4px;color:#A5710A;text-transform:uppercase}h1{font-size:60px;line-height:1.12;letter-spacing:-1.8px;font-weight:800;margin:14px 0 44px}
.card{background:#fff;border:2px solid #D8E2F2;border-radius:28px;box-shadow:0 8px 22px #1b3a6b14}
.row{display:flex;align-items:center}.big{font-size:42px;font-weight:700}.sub{font-size:34px;color:#475569;line-height:1.35}
.note{margin-top:36px;padding:28px 34px;border:2px solid #E6BE63;border-radius:24px;background:#FFF6E2;font-size:35px;line-height:1.4;color:#5C3D05}.note b{color:#0F2347}
.pill{display:inline-block;padding:10px 24px;border-radius:99px;background:#EEF3FB;border:2px solid #C5D4EC;font-size:32px;font-weight:600;color:#1B3A6B}
footer{display:flex;justify-content:space-between;align-items:center;margin-top:44px;padding-top:30px;border-top:2px solid #CFDAEC;font-size:34px;color:#475569}footer img{height:76px}
.num{font-variant-numeric:tabular-nums;text-align:right}`;
const sheet = (eye, title, body) =>
  `<!doctype html><meta charset="utf-8"><style>${css}</style><main><p class="eye">${eye}</p><h1>${title}</h1>${body}<footer><img src="data:image/png;base64,${logo}" alt=""><span>sikatrix.com</span></footer></main>`;

export const DIAGRAMS = {
  // Twelve months of payroll, one figure, one date.
  "roe-year-to-figure": () => {
    const h = [52, 52, 54, 54, 56, 56, 58, 58, 58, 100, 60, 60];
    const months = ["M", "A", "M", "J", "J", "A", "S", "O", "N", "D", "J", "F"];
    return sheet("Return of Earnings", "Twelve months of pay, one figure", `
<div class="card" style="padding:40px 40px 30px"><div class="row" style="justify-content:space-between;margin-bottom:26px"><span class="big">Monthly payroll</span><span class="pill">Example</span></div>
<div class="row" style="align-items:flex-end;gap:16px;height:290px;border-bottom:5px solid #0F2347">${h.map((v, i) => `<div style="flex:1;height:${v * 2.8}px;border-radius:10px 10px 0 0;background:${i === 9 ? "linear-gradient(135deg,#F9CE72,#D4920A)" : "linear-gradient(#4A7ED8,#1E4690)"}"></div>`).join("")}</div>
<div class="row" style="gap:16px;margin-top:12px">${months.map((m) => `<div style="flex:1;text-align:center;font-size:34px;font-weight:600;color:#475569">${m}</div>`).join("")}</div>
<div class="row" style="justify-content:space-between;margin-top:18px"><span class="sub"><b style="color:#0F2347">1 March</b></span><span class="sub">December bonus counts too</span><span class="sub"><b style="color:#0F2347">End of February</b></span></div></div>
<svg width="1072" height="76" style="display:block"><path d="M536 8 V50 M508 34 L536 62 L564 34" fill="none" stroke="#D4920A" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg>
<div class="row" style="gap:28px;align-items:stretch"><div style="flex:1;border-radius:28px;padding:36px 40px;background:linear-gradient(135deg,#24508F,#10264D);color:#fff"><div class="big">Total earnings</div><div class="sub" style="color:#D5E2F4;margin-top:8px">Your ROE figure, capped at the yearly ceiling for each employee</div></div>
<div style="width:350px;border-radius:28px;padding:36px 20px;background:linear-gradient(135deg,#E0A021,#A5710A);color:#fff;text-align:center;display:flex;flex-direction:column;justify-content:center"><div style="font-size:38px;font-weight:600">Submit by</div><div style="font-size:64px;font-weight:800;letter-spacing:-1px">30 June</div></div></div>`);
  },

  // The assessment: what counts, times the rate.
  "roe-assessment-sum": () => {
    const f = F.roeAssessment;
    const staff = [["A", 118, 0], ["B", 170, 0], ["C", 230, 70]];
    const cell = (label, value, bg) => `<div style="flex:1;border-radius:24px;padding:26px 14px;text-align:center;color:#fff;background:${bg}"><div style="font-size:46px;font-weight:800;letter-spacing:-1px">${value}</div><div style="font-size:32px;font-weight:600;margin-top:4px;line-height:1.25">${label}</div></div>`;
    const op = (s) => `<div style="width:64px;text-align:center;font-size:60px;font-weight:700;color:#A5710A">${s}</div>`;
    return sheet("COIDA assessment", "What you declare, times your rate", `
<div class="card" style="padding:38px 40px"><div class="big">1. Add up each employee's earnings</div>
<svg width="988" height="430" viewBox="0 0 988 430" style="display:block;margin-top:10px" font-family="Inter"><defs><linearGradient id="b" x2="0" y2="1"><stop stop-color="#4A7ED8"/><stop offset="1" stop-color="#1E4690"/></linearGradient><pattern id="h" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="16" height="16" fill="#F7E0D8"/><rect width="7" height="16" fill="#D98B6F"/></pattern></defs>
${staff.map(([n, counts, over], i) => { const x = 40 + i * 190; return `<rect x="${x}" y="${360 - counts}" width="130" height="${counts}" rx="8" fill="url(#b)"/>${over ? `<rect x="${x}" y="${360 - counts - over}" width="130" height="${over - 4}" rx="8" fill="url(#h)"/>` : ""}<text x="${x + 65}" y="410" font-size="34" font-weight="600" fill="#475569" text-anchor="middle">Staff ${n}</text>`; }).join("")}
<path d="M10 130 H610" stroke="#A5710A" stroke-width="5" stroke-dasharray="14 11"/><rect x="10" y="358" width="600" height="5" fill="#0F2347"/>
<text x="640" y="142" font-size="36" font-weight="700" fill="#A5710A">Yearly ceiling</text><rect x="640" y="50" width="34" height="34" rx="6" fill="url(#h)"/><text x="690" y="79" font-size="36" font-weight="600" fill="#475569">Left out</text><rect x="640" y="222" width="34" height="34" rx="6" fill="url(#b)"/><text x="690" y="252" font-size="36" font-weight="600" fill="#475569">Counts</text></svg></div>
<div class="card" style="padding:38px 40px;margin-top:30px"><div class="row" style="justify-content:space-between;margin-bottom:28px"><span class="big">2. Multiply by your rate</span><span class="pill">Example</span></div>
<div class="row">${cell("Earnings that count", R(f.earnings), "linear-gradient(135deg,#2F62B8,#1B3A6B)")}${op("×")}${cell("Rate for your industry", `${f.ratePercent}%`, "linear-gradient(135deg,#24508F,#10264D)")}${op("=")}${cell("Your assessment", R(f.assessment), "linear-gradient(135deg,#D9991B,#96660A)")}</div></div>
<div class="note"><b>Your own rate</b> depends on the class the Compensation Fund gave your business.</div>`);
  },

  // Which return belongs to which tax type.
  "efiling-tax-types": () => {
    const rows = [["Company income tax", "Every company", "ITR14", "Once a year"], ["PAYE, UIF and SDL", "Once you have employees", "EMP201", "Every month"], ["VAT", "Once you are a VAT vendor", "VAT201", "Every month or<br>every two months"]];
    const bg = ["#2F62B8,#1B3A6B", "#24508F,#10264D", "#D9991B,#96660A"];
    return sheet("SARS eFiling", "One profile for every company tax", `
<div style="border-radius:28px;padding:34px 40px;background:linear-gradient(135deg,#24508F,#10264D);color:#fff" class="row"><svg width="92" height="92" viewBox="0 0 92 92"><rect width="92" height="92" rx="20" fill="#F0A823"/><path d="M22 74 V24 H56 V74 M56 40 H72 V74 M14 74 H80" fill="none" stroke="#0F2347" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><path d="M33 36 h12 M33 48 h12 M33 60 h12" stroke="#0F2347" stroke-width="6" stroke-linecap="round"/></svg><div style="margin-left:32px"><div class="big">Your company on eFiling</div><div class="sub" style="color:#D5E2F4">Run by a director or the public officer</div></div></div>
<div style="padding-left:46px;border-left:7px solid #D4920A;margin-left:46px;padding-top:34px;display:grid;gap:30px">${rows.map(([t, who, ret, when], i) => `<div class="card row" style="padding:0;overflow:hidden;position:relative"><div style="flex:1;padding:30px 34px"><div class="big">${t}</div><div class="sub" style="margin-top:6px">${who}</div></div><div style="width:330px;align-self:stretch;display:flex;flex-direction:column;justify-content:center;text-align:center;color:#fff;background:linear-gradient(135deg,${bg[i]});padding:24px 12px"><div style="font-size:52px;font-weight:800">${ret}</div><div style="font-size:${i === 2 ? 32 : 34}px;font-weight:600;line-height:1.2;margin-top:4px">${when}</div></div></div>`).join("")}</div>
<div class="note"><b>Each tax has its own reference number.</b> Switch on only the ones your company is registered for.</div>`);
  },

  // Accounting profit to taxable income, as a waterfall chart.
  "itr14-tax-computation": () => {
    const f = F.taxComputation, k = 370 / 650000;
    const top = f.accountingProfit + f.addDepreciation + f.addFinesAndProvisions;
    const steps = [
      ["Accounting", "profit", 0, f.accountingProfit, "#2F62B8,#1B3A6B", ""],
      ["Depreciation", "in the books", f.accountingProfit, f.accountingProfit + f.addDepreciation, "#F3BC55,#C98D14", "+"],
      ["Fines and", "provisions", f.accountingProfit + f.addDepreciation, top, "#F3BC55,#C98D14", "+"],
      ["Wear and tear", "SARS allows", top - f.lessWearAndTear, top, "#D2603A,#9C3414", "−"],
      ["Taxable", "income", 0, f.taxableIncome, "#24508F,#10264D", ""],
    ];
    const base = 450, y = (v) => base - v * k;
    return sheet("ITR14 tax computation", "From book profit to taxable income", `
<div class="card" style="padding:34px 26px 30px"><div style="padding:0 14px"><span class="pill">Example company</span></div>
<svg width="1020" height="560" viewBox="0 0 1020 560" style="display:block" font-family="Inter"><defs>${steps.map((s, i) => { const [a, b] = s[4].split(","); return `<linearGradient id="g${i}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`; }).join("")}</defs>
${steps.map(([l1, l2, a, b, , sign], i) => { const x = 14 + i * 202, w = 184, end = i === 3 ? a : b; return `<rect x="${x}" y="${y(b)}" width="${w}" height="${(b - a) * k}" rx="8" fill="url(#g${i})"/>${i < 4 ? `<path d="M${x + w} ${y(end)} H${x + 202}" stroke="#8FA6D0" stroke-width="4"/>` : ""}<text x="${x + w / 2}" y="${y(b) - 16}" text-anchor="middle" font-size="36" font-weight="800" fill="#0F2347">${sign}${R(b - a)}</text><text text-anchor="middle" font-size="30" font-weight="600" fill="#475569"><tspan x="${x + w / 2}" y="496">${l1}</tspan><tspan x="${x + w / 2}" y="533">${l2}</tspan></text>`; }).join("")}<rect x="4" y="${base}" width="1012" height="5" fill="#0F2347"/></svg></div>
<div style="margin-top:30px;border-radius:28px;padding:32px 40px;background:linear-gradient(135deg,#24508F,#10264D);color:#fff;justify-content:space-between" class="row"><div><div class="big">Company tax at ${f.rate * 100}%</div><div class="sub" style="color:#D5E2F4">${f.rate * 100}% of ${R(f.taxableIncome)}</div></div><div style="font-size:70px;font-weight:800;color:#F7C765">${R(f.tax)}</div></div>
<div class="note"><b>Two inputs:</b> your signed annual financial statements give the first bar, and the tax computation explains every step after it.</div>`);
  },

  // The payroll journal, in balance.
  "payroll-journal": () => {
    const { debits: d, credits: c, employees, monthlySalaryEach } = F.payrollJournal;
    const rows = [["Salaries and wages", d.salaries, 0], ["UIF, employer's 1%", d.employerUif, 0], ["Skills levy (SDL), 1%", d.sdl, 0], ["PAYE owed to SARS", 0, c.paye], ["UIF owed to SARS, 2%", 0, c.uif], ["SDL owed to SARS", 0, c.sdl], ["Net pay to staff", 0, c.netPay]];
    const total = d.salaries + d.employerUif + d.sdl;
    const line = "display:grid;grid-template-columns:1fr 210px 210px;padding:20px 40px;align-items:center;font-size:37px";
    return sheet("Payroll journal", "The bridge from payroll to your books", `
<div class="card" style="overflow:hidden"><div style="${line};background:linear-gradient(135deg,#24508F,#10264D);color:#fff;font-weight:700"><span>Account</span><span class="num">Debit</span><span class="num">Credit</span></div>
${rows.map(([n, a, b], i) => `<div style="${line};${i % 2 ? "background:#F4F7FD;" : ""}${i === 3 ? "border-top:3px solid #E6BE63;" : ""}"><span style="font-weight:600">${n}</span><span class="num">${a ? R(a) : ""}</span><span class="num">${b ? R(b) : ""}</span></div>`).join("")}
<div style="${line};border-top:4px solid #0F2347;font-weight:800;background:#FFF1D2;font-size:40px"><span>Total</span><span class="num">${R(total)}</span><span class="num">${R(total)}</span></div></div>
<div class="note"><b>Both sides agree.</b> If this entry never reaches your accountant, your staff costs and what you owe SARS are wrong.</div>
<div style="margin-top:28px"><span class="pill">Example: ${employees} staff under 65 on ${R(monthlySalaryEach)} a month, 2026/27</span></div>`);
  },

  // Old and new medical credits from 1 March 2026.
  "paye-2026-changes": () => {
    const { old: o, new: n, oldYear, newYear } = F.medicalCredits, k = 1.62;
    const rows = [["Main member", o.main, n.main], ["First dependant", o.first, n.first], ["Each extra dependant", o.additional, n.additional]];
    const sum = (m) => m.main + m.first + 2 * m.additional;
    const b = (v, bg, yr, color) => `<div class="row" style="margin-top:12px"><span style="width:150px;font-size:33px;font-weight:600;color:#475569">${yr}</span><div style="width:${v * k}px;height:58px;border-radius:10px;background:${bg}"></div><span style="margin-left:20px;font-size:42px;font-weight:800;color:${color}">${R(v)}</span></div>`;
    return sheet("Payroll from 1 March 2026", "Bigger credits, wider tax brackets", `
<div class="card" style="padding:38px 40px"><div class="big">Medical tax credit a month</div>${rows.map(([t, a, c]) => `<div style="margin-top:30px"><div style="font-size:37px;font-weight:700">${t}</div>${b(a, "#B9C8E3", oldYear, "#64748B")}${b(c, "linear-gradient(90deg,#1E4690,#4A7ED8)", newYear, "#0F2347")}</div>`).join("")}</div>
<div class="row" style="gap:28px;margin-top:30px;align-items:stretch"><div style="flex:1;border-radius:28px;padding:34px 36px;background:linear-gradient(135deg,#24508F,#10264D);color:#fff"><div style="font-size:72px;font-weight:800;color:#F7C765">+3.4%</div><div class="sub" style="color:#fff">Income tax brackets moved up for inflation</div></div>
<div style="flex:1;border-radius:28px;padding:34px 36px;background:linear-gradient(135deg,#D9991B,#8F6109);color:#fff"><div style="font-size:72px;font-weight:800">R${sum(n) - sum(o)}</div><div class="sub" style="color:#fff">more credit a month for a member with three dependants</div></div></div>`);
  },

  // The seven things on SARS's checklist for a full tax invoice.
  "valid-tax-invoice": () => {
    const f = F.taxInvoice;
    const dot = (n) => `<span style="display:inline-flex;width:52px;height:52px;border-radius:50%;background:linear-gradient(135deg,#F3BC55,#C98D14);align-items:center;justify-content:center;font-size:32px;font-weight:800;color:#0F2347;flex:none">${n}</span>`;
    const item = (n, body, style = "") => `<div class="row" style="gap:18px;${style}">${dot(n)}<div style="font-size:34px;line-height:1.35">${body}</div></div>`;
    const legend = ["The words Tax invoice, VAT invoice or Invoice", "Seller's name, address and VAT number", "Buyer's name and address, and VAT number if registered", "Invoice number and date", "What was sold", "How many, or how much", "Price, VAT and total"];
    return sheet("VAT", "What a valid tax invoice must show", `
<div class="card" style="padding:44px 44px 40px;border-top:16px solid #1B3A6B"><div class="row" style="justify-content:space-between;align-items:flex-start">${item(1, `<b style="font-size:52px;letter-spacing:-1px">Tax invoice</b>`)}${item(4, "<b>INV-0042</b><br>1 December 2026")}</div>
<div class="row" style="gap:30px;margin-top:36px;align-items:flex-start"><div style="flex:1">${item(2, "<b>Your business</b><br>Your address<br>Your VAT number", "align-items:flex-start")}</div><div style="flex:1">${item(3, "<b>Your customer</b><br>Their address<br>Their VAT number", "align-items:flex-start")}</div></div>
<div style="margin-top:36px;border:2px solid #D8E2F2;border-radius:16px;overflow:hidden"><div class="row" style="background:#EEF3FB;padding:20px 26px;justify-content:space-between">${item(5, "<b>Description</b>")}${item(6, "<b>Quantity</b>")}${item(7, "<b>Amount</b>")}</div><div class="row" style="padding:24px 26px;font-size:35px"><span style="flex:1">Office desks</span><span style="width:240px;text-align:center">4</span><span style="width:260px" class="num">${R(f.excl)}</span></div></div>
<div style="margin:26px 26px 0 auto;width:470px;font-size:36px;line-height:1.6"><div class="row" style="justify-content:space-between"><span>VAT at ${f.vatRate * 100}%</span><span class="num">${R(f.vat)}</span></div><div class="row" style="justify-content:space-between;border-top:4px solid #0F2347;font-weight:800;font-size:42px"><span>Total</span><span class="num">${R(f.incl)}</span></div></div></div>
<div style="display:grid;gap:20px;margin-top:40px">${legend.map((t, i) => item(i + 1, t)).join("")}</div>
<div class="note"><b>Example invoice.</b> This is the full list, for sales above R5,000 including VAT.</div>`);
  },
};

export const drawDiagram = (name) => DIAGRAMS[name]();
