// Main pictures for articles, 1200x630. Each one is a function that returns SVG.
// The subject sits in the middle 600 px, because article cards crop the sides.
const C = { ink: "#0F2347", navy: "#1B3A6B", blue: "#2452A4", mist: "#B9C8E3", line: "#8FA6D0", gold: "#D4920A", goldLight: "#F0A823", red: "#B8431F" };

const bar = (x, y, w, h, fill = C.mist, r = h / 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const text = (x, y, s, size, { fill = C.ink, weight = 800, anchor = "middle", space = 0 } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" letter-spacing="${space}">${s}</text>`;
// A group drawn from its own top left corner, turned around its centre.
const at = (x, y, w, h, turn, body, extra = 'filter="url(#lift)"') =>
  `<g transform="translate(${x + w / 2} ${y + h / 2}) rotate(${turn}) translate(${-w / 2} ${-h / 2})" ${extra}>${body}</g>`;
const paper = (w, h, body, r = 10) => `<rect width="${w}" height="${h}" rx="${r}" fill="url(#paper)"/>${body}`;
const tick = (x, y, s, color = C.goldLight, width = s / 6) =>
  `<path d="M${x + s * 0.24} ${y + s * 0.53} L${x + s * 0.43} ${y + s * 0.71} L${x + s * 0.77} ${y + s * 0.32}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const tickBox = (x, y, s, on = true) =>
  on
    ? `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${s / 5}" fill="${C.navy}"/>${tick(x, y, s)}`
    : `<rect x="${x + 2}" y="${y + 2}" width="${s - 4}" height="${s - 4}" rx="${s / 5}" fill="#fff" stroke="${C.line}" stroke-width="4"/>`;
const seal = (x, y, r) => {
  const teeth = Array.from({ length: 48 }, (_, i) => {
    const a = (i / 48) * Math.PI * 2, d = i % 2 ? r : r * 0.92;
    return `${(x + Math.cos(a) * d).toFixed(1)},${(y + Math.sin(a) * d).toFixed(1)}`;
  }).join(" ");
  return `<g filter="url(#lift)"><path d="M${x - r * 0.55} ${y + r * 0.6} l${-r * 0.2} ${r * 1.25} l${r * 0.45} ${-r * 0.3} l${r * 0.35} ${r * 0.4} l${r * 0.2} ${-r * 1.3}z" fill="${C.gold}"/><path d="M${x + r * 0.55} ${y + r * 0.6} l${r * 0.2} ${r * 1.25} l${-r * 0.45} ${-r * 0.3} l${-r * 0.35} ${r * 0.4} l${-r * 0.2} ${-r * 1.3}z" fill="${C.goldLight}"/><polygon points="${teeth}" fill="url(#gold)"/><circle cx="${x}" cy="${y}" r="${r * 0.7}" fill="none" stroke="#A5710A" stroke-width="3"/>${tick(x - r * 0.55, y - r * 0.55, r * 1.1, C.ink, r / 6.5)}</g>`;
};
const coins = (x, base, n, r = 56) =>
  Array.from({ length: n }, (_, i) => {
    const y = base - i * 18, dx = [0, 3, -2, 2, -3, 1, 0][i % 7];
    return `<g transform="translate(${x + dx} ${y})"><path d="M${-r} 0 v14 a${r} 16 0 0 0 ${2 * r} 0 v-14z" fill="url(#edge)"/><ellipse rx="${r}" ry="16" fill="${C.goldLight}"/><ellipse rx="${r * 0.76}" ry="11" fill="none" stroke="#C07F08" stroke-width="2.5"/></g>`;
  }).join("");
const calendar = (w, h, month, day, head = "url(#blue)", daySize = h * 0.42) =>
  `<rect width="${w}" height="${h}" rx="18" fill="url(#paper)"/><path d="M0 ${h * 0.29} V18 a18 18 0 0 1 18 -18 H${w - 18} a18 18 0 0 1 18 18 V${h * 0.29}z" fill="${head}"/>${text(w / 2, h * 0.215, month, Math.min(h * 0.145, w / month.length / 0.86), { fill: "#fff", weight: 700, space: 2 })}${text(w / 2, h * 0.78, day, daySize)}${[0.24, 0.76].map((p) => `<rect x="${w * p - 7}" y="-16" width="14" height="40" rx="7" fill="url(#gold)"/>`).join("")}`;
const shadow = (x, y, rx, ry = 16) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#050E22" opacity=".45" filter="url(#soft)"/>`;

const frame = (body, seed) => {
  let s = seed * 7919 + 13;
  const next = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const dots = Array.from({ length: 30 }, (_, i) => {
    const big = i < 9;
    return `<circle cx="${(next() * 1200).toFixed(0)}" cy="${(next() * 630).toFixed(0)}" r="${(big ? 10 + next() * 24 : 2 + next() * 2.5).toFixed(1)}" fill="#E3B04B" opacity="${big ? 0.16 : 0.5}" ${big ? 'filter="url(#blur)"' : ""}/>`;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630" font-family="Inter, system-ui, sans-serif" style="display:block"><defs>
<radialGradient id="bg" cx=".55" cy=".34" r=".8"><stop offset="0" stop-color="#2E59A8"/><stop offset=".5" stop-color="#1B3A6B"/><stop offset="1" stop-color="#0D1F42"/></radialGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#F0C878" stop-opacity=".42"/><stop offset="1" stop-color="#F0C878" stop-opacity="0"/></radialGradient>
<linearGradient id="desk" x2="0" y2="1"><stop offset="0" stop-color="#16305F"/><stop offset="1" stop-color="#050F26"/></linearGradient>
<linearGradient id="paper" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#E1E9F7"/></linearGradient>
<linearGradient id="gold" x2="1" y2="1"><stop offset="0" stop-color="#FBD37E"/><stop offset=".5" stop-color="#EBA41F"/><stop offset="1" stop-color="#A8720B"/></linearGradient>
<linearGradient id="edge"><stop offset="0" stop-color="#B27909"/><stop offset=".35" stop-color="#F9CE72"/><stop offset="1" stop-color="#A5710A"/></linearGradient>
<linearGradient id="blue" x2="1" y2="1"><stop offset="0" stop-color="#4A7ED8"/><stop offset="1" stop-color="#1E4690"/></linearGradient>
<linearGradient id="navy" x2="1" y2="1"><stop offset="0" stop-color="#24508F"/><stop offset="1" stop-color="#10264D"/></linearGradient>
<linearGradient id="red" x2="1" y2="1"><stop offset="0" stop-color="#D2603A"/><stop offset="1" stop-color="#9C3414"/></linearGradient>
<linearGradient id="fold"><stop offset="0" stop-color="#0F2347" stop-opacity="0"/><stop offset="1" stop-color="#0F2347" stop-opacity=".2"/></linearGradient>
<linearGradient id="fold2"><stop offset="0" stop-color="#0F2347" stop-opacity=".24"/><stop offset="1" stop-color="#0F2347" stop-opacity="0"/></linearGradient>
<filter id="lift" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="14" stdDeviation="13" flood-color="#040B1C" flood-opacity=".42"/></filter>
<filter id="blur"><feGaussianBlur stdDeviation="3"/></filter><filter id="soft" x="-20%" y="-150%" width="140%" height="400%"><feGaussianBlur stdDeviation="9"/></filter></defs>
<rect width="1200" height="630" fill="url(#bg)"/><ellipse cx="600" cy="300" rx="430" ry="260" fill="url(#glow)"/><rect y="452" width="1200" height="178" fill="url(#desk)"/><rect y="451" width="1200" height="2" fill="#4C6FAE" opacity=".7"/>${dots}${body}</svg>`;
};

const lines = (x, y, widths, gap = 28, h = 11, fill) => widths.map((w, i) => bar(x, y + i * gap, w, h, fill)).join("");

export const HEROES = {
  // Clipboard of the five payroll duties in the article, a payslip and the 7th on a calendar.
  "payroll-checklist-hero": () => {
    const items = ["EMP201", "UIF", "SDL", "EMP501", "COIDA"];
    const board = `<rect width="360" height="470" rx="24" fill="url(#navy)"/><rect x="24" y="44" width="312" height="402" rx="8" fill="url(#paper)"/><rect x="110" y="-20" width="140" height="58" rx="14" fill="url(#gold)"/><circle cx="180" cy="2" r="10" fill="#7C5306"/>${items.map((t, i) => `${tickBox(54, 78 + i * 72, 46)}${text(124, 113 + i * 72, t, 34, { anchor: "start", weight: 800 })}`).join("")}`;
    const slip = paper(290, 340, `<path d="M0 10 a10 10 0 0 1 10 -10 H280 a10 10 0 0 1 10 10 V62 H0z" fill="url(#blue)"/>${text(28, 42, "PAYSLIP", 26, { fill: "#fff", anchor: "start", space: 2 })}${lines(28, 92, [120, 90, 130, 84], 36)}${lines(200, 92, [62, 62, 62, 62], 36, 11, C.line)}<rect x="28" y="240" width="234" height="2" fill="${C.line}"/>${bar(28, 268, 90, 20, C.navy)}<rect x="170" y="258" width="92" height="40" rx="8" fill="url(#gold)"/>`);
    return shadow(600, 560, 480) + at(130, 190, 290, 340, -8, slip) + at(800, 230, 260, 280, 7, calendar(260, 280, "DUE BY", "7th", "url(#blue)", 100)) + at(420, 78, 360, 470, 0, board);
  },
  // The three dates the article gives for July and August 2026.
  "tax-season-dates-hero": () => {
    const leaf = (m, d) => calendar(290, 320, m, d);
    return shadow(600, 548, 480) + at(120, 200, 290, 320, -7, leaf("JULY", "1")) + at(790, 200, 290, 320, 7, leaf("AUGUST", "31"))
      + at(425, 105, 350, 400, 0, calendar(350, 400, "JULY", "13", "url(#gold)")) + `<rect x="475" y="452" width="250" height="16" rx="8" fill="${C.mist}" opacity=".9"/>`;
  },
  // An open ledger whose two columns end on equal totals.
  "monthly-books-hero": () => {
    const page = (label, left) => {
      const w = 330, rows = left ? [92, 74, 104, 66, 88] : [78, 100, 70, 96, 80];
      return `${text(left ? 40 : 40, 62, label, 28, { anchor: "start", space: 2 })}<rect x="40" y="80" width="250" height="4" fill="${C.gold}"/>${rows.map((r, i) => `${bar(40, 112 + i * 44, left ? 110 : 96, 12)}${bar(290 - r, 110 + i * 44, r, 16, C.line, 5)}<rect x="40" y="${140 + i * 44}" width="250" height="1.5" fill="#CBD7EC"/>`).join("")}<rect x="150" y="336" width="140" height="3" fill="${C.ink}"/><rect x="150" y="350" width="140" height="34" rx="7" fill="url(#gold)"/><rect x="150" y="392" width="140" height="3" fill="${C.ink}"/><rect x="150" y="399" width="140" height="3" fill="${C.ink}"/>`;
    };
    const book = `<rect x="-16" y="-6" width="712" height="452" rx="16" fill="url(#navy)"/><path d="M340 14 C300 -8 90 -8 0 4 V430 C90 418 300 418 340 440z" fill="#F7FAFF"/><path d="M340 14 C380 -8 590 -8 680 4 V430 C590 418 380 418 340 440z" fill="#EDF2FB"/><path d="M340 14 C322 4 300 0 276 -1 V421 C300 423 322 428 340 440z" fill="url(#fold)"/><path d="M340 14 C358 4 380 0 404 -1 V421 C380 423 358 428 340 440z" fill="url(#fold2)"/><g transform="translate(-14 0)">${page("DEBIT", true)}</g><g transform="translate(362 0)">${page("CREDIT", false)}</g>`;
    return shadow(600, 570, 420) + at(260, 100, 680, 440, 0, book) + `<g filter="url(#lift)"><circle cx="600" cy="478" r="46" fill="url(#gold)"/><path d="M582 468 h36 M582 488 h36" stroke="${C.ink}" stroke-width="9" stroke-linecap="round"/></g>` + shadow(1050, 590, 70, 10) + coins(1050, 565, 5) + shadow(150, 590, 70, 10) + coins(150, 565, 3);
  },
  // A gift between two people: the box, a donation record and coins.
  "gifts-and-tax-hero": () => {
    const box = `<rect y="86" width="300" height="230" rx="10" fill="url(#blue)"/><rect x="126" y="86" width="48" height="230" fill="url(#gold)"/><rect x="-16" y="46" width="332" height="66" rx="12" fill="url(#navy)"/><rect x="122" y="46" width="56" height="66" fill="url(#gold)"/><path d="M150 46 C110 -40 20 -44 32 10 C40 44 110 50 150 46z" fill="url(#gold)"/><path d="M150 46 C190 -40 280 -44 268 10 C260 44 190 50 150 46z" fill="url(#gold)"/><path d="M150 46 C122 0 70 -14 66 12 C66 34 120 44 150 46z M150 46 C178 0 230 -14 234 12 C234 34 180 44 150 46z" fill="#8A5C07" opacity=".55"/><rect x="130" y="26" width="40" height="32" rx="12" fill="#FBD37E"/>`;
    const form = paper(290, 370, `${text(30, 58, "DONATION", 30, { anchor: "start", space: 1 })}<rect x="30" y="76" width="230" height="4" fill="${C.gold}"/>${["From", "To", "Value"].map((t, i) => `${text(30, 130 + i * 62, t, 24, { anchor: "start", weight: 600, fill: C.navy })}${bar(120, 114 + i * 62, [130, 104, 84][i], 16, C.mist)}`).join("")}<rect x="30" y="284" width="230" height="2" fill="${C.line}"/>${tickBox(30, 306, 38)}${bar(86, 318, 150, 14, C.line)}`);
    return shadow(560, 560, 460) + at(145, 145, 290, 370, -8, form) + at(450, 200, 300, 316, 0, box) + shadow(915, 575, 170, 14) + coins(850, 548, 7) + coins(975, 556, 4);
  },
  // Staff by level, the form and the closing date in the article.
  "employment-equity-hero": () => {
    const person = (x, y, fill) => `<circle cx="${x}" cy="${y}" r="13" fill="${fill}"/><path d="M${x - 21} ${y + 46} v-10 a21 21 0 0 1 42 0 v10z" fill="${fill}"/>`;
    const rows = [1, 3, 5, 7];
    const chart = paper(440, 440, `${text(220, 58, "STAFF BY LEVEL", 28, { space: 2 })}<rect x="40" y="76" width="360" height="4" fill="${C.gold}"/>${rows.map((n, r) => `<rect x="${220 - n * 27 - 8}" y="${98 + r * 80}" width="${n * 54 + 16}" height="70" rx="12" fill="${["#F6DFAE", "#DCE7F8", "#C9D9F3", "#B3C8EC"][r]}"/>${Array.from({ length: n }, (_, i) => person(220 + (i - (n - 1) / 2) * 54, 118 + r * 80, r === 0 ? C.gold : [0, C.blue, C.navy, C.ink][r])).join("")}`).join("")}`, 14);
    const form = paper(270, 340, `${text(28, 62, "EEA2", 40, { anchor: "start" })}${lines(28, 92, [200, 170, 190, 140, 180], 32)}${tickBox(28, 268, 40)}${bar(84, 281, 130, 14, C.line)}`);
    return shadow(600, 560, 470) + at(135, 185, 270, 340, -8, form) + at(815, 215, 250, 290, 7, calendar(250, 290, "JANUARY", "15")) + at(380, 88, 440, 440, 0, chart);
  },
  // A new company: the building with its (Pty) Ltd sign, the MOI and the certificate.
  "company-registration-hero": () => {
    const win = (x, y) => `<rect x="${x}" y="${y}" width="52" height="58" rx="5" fill="#F7D48A"/><path d="M${x + 26} ${y} v58 M${x} ${y + 29} h52" stroke="#C98D14" stroke-width="3"/>`;
    const house = `<rect x="20" y="60" width="340" height="380" rx="6" fill="url(#blue)"/><rect y="36" width="380" height="34" rx="8" fill="url(#navy)"/>${[0, 1, 2, 3].map((i) => win(52 + i * 75, 92)).join("")}<rect x="4" y="176" width="372" height="78" rx="10" fill="#fff"/><rect x="12" y="184" width="356" height="62" rx="7" fill="none" stroke="${C.gold}" stroke-width="4"/>${text(190, 230, "(PTY) LTD", 44, { space: 2 })}<rect x="148" y="300" width="84" height="140" rx="6" fill="${C.ink}"/><circle cx="216" cy="372" r="7" fill="${C.goldLight}"/>${win(56, 306)}${win(272, 306)}<rect x="126" y="272" width="128" height="22" rx="6" fill="url(#gold)"/>`;
    const moi = paper(270, 350, `${text(30, 74, "MOI", 50, { anchor: "start" })}${lines(30, 104, [190, 206, 160, 200, 178], 32)}<path d="M34 312 c20 -40 34 14 52 -12 c14 -22 26 22 50 0" fill="none" stroke="${C.blue}" stroke-width="5" stroke-linecap="round"/><rect x="30" y="322" width="150" height="2.5" fill="${C.line}"/>`);
    const cert = paper(290, 350, `<rect x="14" y="14" width="262" height="322" rx="6" fill="none" stroke="url(#gold)" stroke-width="7"/>${bar(65, 58, 160, 20, C.navy)}${bar(90, 92, 110, 12, C.line)}${lines(46, 134, [198, 170, 190], 30)}`);
    return shadow(600, 566, 480) + at(140, 180, 270, 350, -8, moi) + at(790, 170, 290, 350, 7, cert) + at(410, 100, 380, 440, 0, house) + seal(975, 420, 46);
  },
  // The balance sheet equation as two columns of equal height.
  "annual-financial-statements-hero": () => {
    const col = (x, parts) => { let y = 372; return parts.map(([h, fill]) => ((y -= h), `<rect x="${x}" y="${y}" width="120" height="${h - 5}" rx="6" fill="${fill}"/>`)).join(""); };
    const sheet = paper(520, 440, `${text(260, 58, "BALANCE SHEET", 30, { space: 2 })}<rect x="50" y="76" width="420" height="4" fill="${C.gold}"/><path d="M50 112 H470" stroke="${C.line}" stroke-width="2.5" stroke-dasharray="8 8"/>${col(84, [[160, "url(#navy)"], [100, "url(#blue)"]])}${col(316, [[110, "url(#red)"], [150, "url(#gold)"]])}<rect x="50" y="370" width="420" height="4" fill="${C.ink}"/><g stroke="${C.ink}" stroke-width="10" stroke-linecap="round"><path d="M244 232 h32 M244 252 h32"/></g>${text(144, 408, "Assets", 24, { weight: 700 })}${text(376, 408, "Equity + liabilities", 24, { weight: 700 })}`, 14);
    const book = `<rect width="260" height="350" rx="12" fill="url(#navy)"/><rect width="30" height="350" rx="12" fill="${C.ink}"/>${bar(62, 80, 160, 20, C.goldLight)}${bar(62, 114, 120, 13, C.line)}<path d="M66 270 v-50 M106 270 v-82 M146 270 v-64 M186 270 v-104" stroke="url(#gold)" stroke-width="22"/><rect x="50" y="272" width="156" height="4" fill="${C.line}"/>`;
    return shadow(600, 562, 480) + at(120, 190, 260, 350, -8, book) + at(340, 88, 520, 440, 0, sheet) + shadow(985, 582, 130, 12) + coins(940, 556, 6) + coins(1055, 562, 3);
  },
  // The old desktop on the left, the cloud feeding a laptop and a phone on the right.
  "cloud-vs-desktop-hero": () => {
    const chart = (x, y, w, h) => [0.45, 0.62, 0.52, 0.78, 0.95].map((p, i) => `<rect x="${x + (i * w) / 5}" y="${y + h - h * p}" width="${w / 5 - 8}" height="${h * p}" rx="4" fill="${i === 4 ? "url(#gold)" : "url(#blue)"}"/>`).join("");
    const pc = `<rect width="230" height="180" rx="14" fill="#8E9DB9"/><rect x="16" y="16" width="198" height="134" rx="6" fill="#DDE5F2"/>${lines(34, 38, [120, 90, 140, 104], 26, 10, "#A9B7D0")}<rect x="90" y="180" width="50" height="34" fill="#7685A3"/><rect x="56" y="212" width="118" height="16" rx="8" fill="#8E9DB9"/><rect x="250" y="20" width="96" height="208" rx="10" fill="#8E9DB9"/><rect x="266" y="42" width="64" height="12" rx="6" fill="#5F6E8C"/><rect x="266" y="64" width="64" height="12" rx="6" fill="#5F6E8C"/><circle cx="298" cy="188" r="10" fill="#DDE5F2"/>`;
    const laptop = `<rect x="36" width="368" height="246" rx="16" fill="${C.ink}"/><rect x="50" y="14" width="340" height="216" rx="6" fill="url(#paper)"/>${bar(72, 36, 120, 16, C.navy)}${bar(72, 62, 80, 10, C.mist)}${chart(80, 88, 290, 122)}<path d="M0 246 H440 l-16 24 a10 10 0 0 1 -8 4 H24 a10 10 0 0 1 -8 -4z" fill="#C5D1E6"/><rect x="180" y="246" width="80" height="9" rx="4" fill="#93A5C6"/>`;
    const phone = `<rect width="120" height="226" rx="20" fill="${C.ink}"/><rect x="9" y="12" width="102" height="202" rx="12" fill="url(#paper)"/>${bar(24, 34, 60, 12, C.navy)}${chart(24, 60, 80, 60)}${lines(24, 138, [70, 54, 64], 22, 9)}`;
    const cloud = `<path d="M70 150 a62 62 0 0 1 4 -124 a88 88 0 0 1 166 -8 a66 66 0 0 1 44 132z" transform="translate(0 40)" fill="url(#paper)"/><g transform="translate(118 74)"><rect width="110" height="86" rx="8" fill="url(#navy)"/><path d="M18 64 l22 -26 l20 14 l32 -34" fill="none" stroke="${C.goldLight}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    return shadow(270, 562, 200, 14) + at(90, 318, 346, 228, 0, pc) + shadow(700, 566, 250, 14) + shadow(1010, 566, 80, 12)
      + `<g fill="none" stroke="${C.goldLight}" stroke-width="6" stroke-linecap="round" stroke-dasharray="1 16"><path d="M660 220 V280"/><path d="M850 190 C960 200 1010 240 1010 320"/></g>`
      + at(480, 40, 350, 210, 0, cloud) + at(480, 284, 440, 274, 0, laptop) + at(950, 336, 120, 226, 0, phone);
  },
  // Mistake 5 in the article: profit goes up while cash runs out.
  "profit-vs-cash-hero": () => {
    const up = [70, 92, 118, 146, 176, 208], cash = [168, 150, 176, 232, 292, 330];
    const chart = paper(600, 450, `<rect x="44" y="34" width="26" height="26" rx="6" fill="url(#blue)"/>${text(82, 57, "Profit", 28, { anchor: "start" })}<path d="M200 47 h40" stroke="${C.gold}" stroke-width="9" stroke-linecap="round"/>${text(254, 57, "Cash in the bank", 28, { anchor: "start" })}${[130, 200].map((y) => `<rect x="44" y="${y}" width="512" height="2" fill="#D3DEF0"/>`).join("")}${up.map((h, i) => `<rect x="${64 + i * 82}" y="${310 - h}" width="54" height="${h}" rx="7" fill="url(#blue)" opacity="${0.72 + i * 0.05}"/>`).join("")}<rect x="44" y="308" width="512" height="5" fill="${C.ink}"/><path d="M44 313 H556 V420 H44z" fill="${C.red}" opacity=".09"/><polyline points="${cash.map((y, i) => `${91 + i * 82},${y + 40}`).join(" ")}" fill="none" stroke="#fff" stroke-width="17" stroke-linejoin="round" stroke-linecap="round"/><polyline points="${cash.map((y, i) => `${91 + i * 82},${y + 40}`).join(" ")}" fill="none" stroke="${C.gold}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/>${cash.map((y, i) => `<circle cx="${91 + i * 82}" cy="${y + 40}" r="${i > 3 ? 14 : 11}" fill="${y + 40 > 312 ? C.red : C.gold}" stroke="#fff" stroke-width="5"/>`).join("")}`, 14);
    const slip = (body) => paper(220, 300, body);
    const receipt = slip(`${bar(24, 28, 110, 18, C.navy)}${lines(24, 70, [120, 96, 130, 84], 34)}${lines(162, 70, [34, 34, 34, 34], 34, 11, C.line)}<rect x="24" y="212" width="172" height="2.5" fill="${C.line}"/><rect x="112" y="234" width="84" height="34" rx="7" fill="url(#gold)"/>`);
    const vat = slip(`${text(24, 60, "VAT", 38, { anchor: "start" })}${lines(24, 88, [150, 120, 160, 100], 34)}<rect x="22" y="228" width="120" height="46" rx="10" fill="none" stroke="${C.red}" stroke-width="7"/>${bar(42, 245, 80, 13, C.red)}`);
    return shadow(600, 556, 470) + at(125, 220, 220, 300, -9, receipt) + at(855, 220, 220, 300, 9, vat) + at(300, 80, 600, 450, 0, chart);
  },
};

export const drawHero = (name) => frame(HEROES[name](), Object.keys(HEROES).indexOf(name) + 1);
