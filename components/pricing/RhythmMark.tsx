import type { Rhythm } from "@/lib/pricing";

/**
 * How often a price is charged, drawn as a year of twelve months: every month filled,
 * one month filled, or a single block for once-off work. Always sits beside the words.
 */
export default function RhythmMark({ rhythm, dark = false, className }: { rhythm: Rhythm; dark?: boolean; className?: string }) {
  const empty = dark ? "rgba(213,226,244,0.22)" : "#D5E2F4";
  const full = dark ? "#F0A823" : "#D4920A";
  return (
    <svg viewBox="0 0 46 34" aria-hidden="true" className={className}>
      {rhythm === "once" ? (
        <>
          <rect x="0" y="0" width="34" height="34" rx="6" fill={full} />
          <path d="M9 17.5 l6 6.5 l11 -13" fill="none" stroke={dark ? "#0F2347" : "#fff"} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : (
        Array.from({ length: 12 }, (_, i) => (
          <rect
            key={i}
            x={(i % 4) * 12}
            y={Math.floor(i / 4) * 12}
            width="10"
            height="10"
            rx="2.5"
            fill={rhythm === "month" || i === 11 ? full : empty}
          />
        ))
      )}
    </svg>
  );
}
