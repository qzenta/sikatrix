"use client";

import { useState } from "react";
import { Pause, Play } from "lucide-react";

interface Props {
  children: React.ReactNode;
  className?: string;
  /** What is moving, for the button label, e.g. "reviews". */
  name: string;
  /** Sits on the same row as the button, so the button never leaves an empty strip. */
  beside: React.ReactNode;
  /** Put that row above the strip instead of below it. */
  rowAbove?: boolean;
}

// Wraps a moving strip and gives everyone a way to stop it. Hover already pauses
// the strips, but touch screens have no hover. Hidden under reduced motion,
// where the strips do not move at all (see .motion-toggle in globals.css).
export default function MotionToggle({ children, className = "", name, beside, rowAbove = false }: Props) {
  const [paused, setPaused] = useState(false);
  const Icon = paused ? Play : Pause;

  const row = (
    <div className={`container-page flex items-center justify-between gap-4 ${rowAbove ? "mb-2" : "mt-4"}`}>
      {beside}
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? `Play moving ${name}` : `Pause moving ${name}`}
        className="motion-toggle flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border border-neutral-300 bg-white text-neutral-600 hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        <Icon size={14} aria-hidden="true" />
      </button>
    </div>
  );

  return (
    <div className={className} data-motion-paused={paused ? "true" : undefined}>
      {rowAbove && row}
      {children}
      {!rowAbove && row}
    </div>
  );
}
