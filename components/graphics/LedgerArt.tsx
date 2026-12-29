/**
 * Drawn accounting graphic (ledger lines, monthly bars, a trend line) for navy
 * areas that would otherwise sit empty. Decoration only: it carries no figures,
 * so it is hidden from screen readers. Inline SVG, nothing to download.
 */
const BARS = [46, 62, 54, 78, 70, 96, 88, 118, 108, 136, 128, 156];

export default function LedgerArt({ className = "" }: { className?: string }) {
  const points = BARS.map((h, i) => `${30 + i * 38},${176 - h}`).join(" ");
  return (
    <svg viewBox="0 0 480 200" fill="none" aria-hidden="true" focusable="false" className={className}>
      {[36, 71, 106, 141, 176].map((y) => (
        <line key={y} x1="0" x2="480" y1={y} y2={y} stroke="#FFFFFF" strokeOpacity={y === 176 ? 0.35 : 0.12} />
      ))}
      {BARS.map((h, i) => (
        <rect
          key={i}
          x={20 + i * 38}
          y={176 - h}
          width="20"
          height={h}
          rx="3"
          fill={i === BARS.length - 1 ? "#D4920A" : "#FFFFFF"}
          fillOpacity={i === BARS.length - 1 ? 0.9 : 0.14}
        />
      ))}
      <polyline points={points} stroke="#F0A823" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {BARS.map((h, i) => (
        <circle key={i} cx={30 + i * 38} cy={176 - h} r="3.5" fill="#0F2347" stroke="#F0A823" strokeWidth="2" />
      ))}
    </svg>
  );
}

/** The same graphic in the empty right side of a navy page heading. Needs a `relative` container. */
export function HeroArt() {
  return (
    <LedgerArt className="pointer-events-none absolute right-6 top-1/2 hidden w-[29rem] -translate-y-1/2 opacity-70 xl:block" />
  );
}
