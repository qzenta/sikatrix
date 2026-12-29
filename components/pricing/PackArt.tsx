import type { ReactNode } from "react";
import { SERVICE_IDS, type ServiceId } from "@/lib/pricing";

const NAVY = "#1B3A6B";
const SKY = "#8FB0E3";
const PALE = "#D5E2F4";
const GOLD = "#F0A823";

/* One drawn paper for each service, 88 by 112. The same drawing marks the service in
   the list and rises out of the folder when it is switched on. */
const PAPERS: Record<ServiceId, ReactNode> = {
  // A cash book: entries on the left, a tick against each
  bookkeeping: (
    <>
      <rect x="0" y="0" width="88" height="20" rx="7" fill={NAVY} />
      <rect x="0" y="12" width="88" height="8" fill={NAVY} />
      {[32, 47, 62, 77, 92].map((y, i) => (
        <g key={y}>
          <rect x="10" y={y} width={[30, 38, 26, 34, 30][i]} height="5" rx="2.5" fill={PALE} />
          <path d={`M66 ${y + 1} l3.5 4 l7 -8`} fill="none" stroke={GOLD} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ))}
    </>
  ),
  // A payslip: a name, earnings, and net pay in a box
  payroll: (
    <>
      <circle cx="19" cy="20" r="8" fill={SKY} />
      <rect x="34" y="12" width="40" height="6" rx="3" fill={NAVY} />
      <rect x="34" y="23" width="26" height="5" rx="2.5" fill={PALE} />
      {[42, 53, 64].map((y) => (
        <g key={y}>
          <rect x="10" y={y} width="30" height="5" rx="2.5" fill={PALE} />
          <rect x="58" y={y} width="20" height="5" rx="2.5" fill={SKY} />
        </g>
      ))}
      <rect x="10" y="80" width="68" height="20" rx="4" fill={GOLD} />
      <rect x="17" y="87" width="20" height="6" rx="3" fill={NAVY} />
      <rect x="54" y="87" width="17" height="6" rx="3" fill={NAVY} />
    </>
  ),
  // A bound set of statements: a cover with a column chart
  statements: (
    <>
      <rect x="0" y="0" width="88" height="112" rx="7" fill={NAVY} />
      <rect x="0" y="0" width="9" height="112" rx="4" fill="#0F2347" />
      <rect x="20" y="14" width="46" height="6" rx="3" fill="#fff" />
      <rect x="20" y="25" width="30" height="5" rx="2.5" fill={SKY} />
      {[20, 34, 28, 44].map((h, i) => (
        <rect key={i} x={21 + i * 14} y={96 - h} width="9" height={h} rx="2" fill={i === 3 ? GOLD : SKY} />
      ))}
      <rect x="20" y="98" width="54" height="2.5" rx="1" fill="#fff" />
    </>
  ),
  // A tax form: rows of boxes and a round stamp
  tax: (
    <>
      <rect x="10" y="11" width="40" height="7" rx="3" fill={NAVY} />
      {[28, 42, 56].map((y, row) =>
        [0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={`${y}-${i}`} x={10 + i * 11.6} y={y} width="9" height="9" rx="1.5" fill={i < 5 - row ? PALE : "#fff"} stroke={SKY} strokeWidth="1.2" />
        ))
      )}
      <circle cx="60" cy="87" r="15" fill="none" stroke={GOLD} strokeWidth="3.5" />
      <path d="M53 87 l5 6 l10 -11" fill="none" stroke={GOLD} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="10" y="78" width="24" height="5" rx="2.5" fill={PALE} />
      <rect x="10" y="89" width="18" height="5" rx="2.5" fill={PALE} />
    </>
  ),
  // A company certificate: a border and a ribboned seal
  secretarial: (
    <>
      <rect x="6" y="6" width="76" height="100" rx="4" fill="none" stroke={SKY} strokeWidth="2" />
      <rect x="20" y="19" width="48" height="7" rx="3" fill={NAVY} />
      <rect x="26" y="33" width="36" height="5" rx="2.5" fill={PALE} />
      <rect x="18" y="44" width="52" height="5" rx="2.5" fill={PALE} />
      <path d="M36 74 L31 98 L44 90 L57 98 L52 74 Z" fill={NAVY} />
      <circle cx="44" cy="70" r="14" fill={GOLD} />
      <circle cx="44" cy="70" r="8" fill="none" stroke="#fff" strokeWidth="2" />
    </>
  ),
  // Accounting software: a window, a cloud and a rising line
  cloud: (
    <>
      <rect x="0" y="0" width="88" height="16" rx="7" fill={NAVY} />
      <rect x="0" y="9" width="88" height="7" fill={NAVY} />
      <circle cx="11" cy="8" r="2.5" fill={GOLD} />
      <circle cx="20" cy="8" r="2.5" fill={SKY} />
      <path d="M26 52 a10 10 0 0 1 1 -20 a14 14 0 0 1 27 -2 a11 11 0 0 1 8 22 z" fill={SKY} />
      <path d="M12 98 L28 84 L42 91 L58 74 L76 66" fill="none" stroke={GOLD} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
};

function Paper({ id }: { id: ServiceId }) {
  return (
    <>
      <rect x="0.75" y="0.75" width="86.5" height="110.5" rx="7" fill="#fff" stroke="#B9CAE4" strokeWidth="1.5" />
      {PAPERS[id]}
    </>
  );
}

/** The small drawing beside a service in the list. */
export function PaperIcon({ id, className }: { id: ServiceId; className?: string }) {
  return (
    <svg viewBox="0 0 88 112" aria-hidden="true" className={className}>
      <Paper id={id} />
    </svg>
  );
}

const W = 400;

/**
 * A folder that fills with a paper for each service the visitor switches on. It only
 * repeats what the list beside it says, so screen readers skip it. The movement is one
 * CSS transition per paper, which globals.css switches off under reduced motion.
 */
export default function PackArt({ on, employees }: { on: ServiceId[]; employees: number }) {
  const shown = SERVICE_IDS.filter((id) => on.includes(id));
  const gap = shown.length > 1 ? Math.min(78, 262 / (shown.length - 1)) : 0;
  const start = (W - 88 - gap * (shown.length - 1)) / 2;

  return (
    <svg viewBox={`0 0 ${W} 196`} aria-hidden="true" className="block w-full">
      <path d="M22 196 V78 a10 10 0 0 1 10 -10 h92 l16 16 h228 a10 10 0 0 1 10 10 V196 z" fill="#2452A4" />
      {SERVICE_IDS.map((id) => {
        const place = shown.indexOf(id);
        const visible = place >= 0;
        const lean = visible && shown.length > 1 ? (place / (shown.length - 1) - 0.5) * 12 : 0;
        const x = visible ? start + gap * place : (W - 88) / 2;
        const y = visible ? 20 + Math.abs(lean) * 1.6 : 150;
        return (
          <g
            key={id}
            className="pack-paper"
            style={{ transform: `translate(${x}px, ${y}px) rotate(${lean}deg)`, opacity: visible ? 1 : 0 }}
          >
            {id === "payroll" &&
              [2, 1].map((n) =>
                employees > n * 10 - 9 ? (
                  <rect key={n} x={n * 4} y={-n * 4} width="88" height="112" rx="7" fill="#fff" stroke="#B9CAE4" strokeWidth="1.5" />
                ) : null
              )}
            <Paper id={id} />
          </g>
        );
      })}
      <path d="M12 196 V136 a10 10 0 0 1 10 -10 H378 a10 10 0 0 1 10 10 V196 z" fill={NAVY} />
      <rect x="12" y="190" width="376" height="6" fill={GOLD} />
      <text x="34" y="166" fill="#fff" fontSize="17" fontWeight="600">
        Your pack
      </text>
      <text x="366" y="166" fill={PALE} fontSize="15" textAnchor="end">
        {shown.length === 1 ? "1 service" : `${shown.length} services`}
      </text>
    </svg>
  );
}
