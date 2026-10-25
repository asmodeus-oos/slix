"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";

/* Liveness widget placeholder — the real build embeds a secure vendor
   SDK in a sandboxed iframe. This demo simulates the scan cadence:
   frame → turn → blink, then a signed liveness token stands in.        */

const STEPS = [
  { t: "Center your face in the oval", x: "Neutral expression, good light — the mask covers the room's privacy like a sticker, no recording begins yet." },
  { t: "Turn your head slightly left", x: "A live face moves; a photo or a printed mask cannot answer this at all." },
  { t: "Blink twice", x: "Micro-motion check against screens and printed photos shown to the camera." },
];

export function AuLivenessDemo({ onDone, className = "" }: { onDone: () => void; className?: string }) {
  const [phase, setPhase] = useState<"intro" | "scanning" | "done">("intro");
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (phase !== "scanning") return;
    const t = window.setTimeout(() => {
      if (step < STEPS.length - 1) setStep(step + 1);
      else {
        setPhase("done");
        onDone();
      }
    }, 1600);
    return () => window.clearTimeout(t);
  }, [phase, step, onDone]);

  if (phase === "intro") {
    return (
      <div className={className}>
        <div className="flex flex-col items-start gap-3 rounded-tile-md border border-line bg-card p-4">
          <div aria-hidden className="mx-auto flex h-32 w-32 items-center justify-center rounded-pill border-2 border-dashed border-line">
            <svg viewBox="0 0 24 24" className="size-10 text-ink-faint" fill="none" stroke="currentColor" strokeWidth="1.6">
              <circle cx="12" cy="9" r="3.4" />
              <path d="M5 19c1.4-3 4-4.4 7-4.4S17.6 16 19 19" strokeLinecap="round" />
            </svg>
          </div>
          <p className="text-sm leading-relaxed text-ink-soft">
            {"A recording-protected frame opens inside the secure widget. About twenty seconds — face forward, one turn, two blinks."}
          </p>
          <button
            type="button"
            onClick={() => {
              setStep(0);
              setPhase("scanning");
            }}
            className={buttonClass("accent", "md", "w-full")}
          >
            Start the liveness check
          </button>
        </div>
      </div>
    );
  }

  if (phase === "scanning") {
    return (
      <div role="status" aria-live="polite" className={className}>
        <div className="rounded-tile-md border border-line bg-card p-4">
          <div aria-hidden className="mx-auto flex h-32 w-32 items-center justify-center rounded-pill border-2 border-accent/60">
            <span className="size-full animate-pulse rounded-pill bg-accent-soft" />
          </div>
          <p className="mt-3 text-sm font-semibold text-ink">
            <span className="tnum">Step {step + 1} of {STEPS.length}</span> · {STEPS[step].t}
          </p>
          <p className="mt-1 text-2xs leading-relaxed text-ink-soft">{STEPS[step].x}</p>
        </div>
      </div>
    );
  }

  return (
    <div role="status" aria-live="polite" className={`space-y-3 ${className}`}>
      <div className="flex items-center gap-3">
        <Badge tone="ok">Liveness token issued</Badge>
        <span className="tnum text-2xs text-ink-faint">valid for 10 minutes · demo stands in for the secure widget</span>
      </div>
      <button type="button" onClick={() => setPhase("intro")} className={buttonClass("secondary", "sm")}>
        Redo the liveness check
      </button>
    </div>
  );
}
