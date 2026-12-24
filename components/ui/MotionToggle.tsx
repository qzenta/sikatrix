"use client";

import { useState } from "react";
import { Pause, Play } from "lucide-react";

interface Props {
  children: React.ReactNode;
  className?: string;
  /** What is moving, for the button label, e.g. "reviews". */
  name: string;
}

// Wraps a moving strip and gives everyone a way to stop it. Hover already pauses
// the strips, but touch screens have no hover. Hidden under reduced motion,
// where the strips do not move at all (see .motion-toggle in globals.css).
export default function MotionToggle({ children, className = "", name }: Props) {
  const [paused, setPaused] = useState(false);
  const Icon = paused ? Play : Pause;

  return (
    <div className={className} data-motion-paused={paused ? "true" : undefined}>
      {children}
      <div className="motion-toggle container-page flex justify-end mt-2">
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? `Play moving ${name}` : `Pause moving ${name}`}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-neutral-300 bg-white text-neutral-600 hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <Icon size={13} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
