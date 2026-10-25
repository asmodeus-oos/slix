"use client";

import { useEffect, useRef, useState } from "react";

/* AuPips — presentational cooldown pip row. Parent owns any timer;
   fill color follows the text color of the wrapping element (bg-current). */
export function AuPips({
  filled,
  total = 12,
  className = "",
}: {
  filled: number;
  total?: number;
  className?: string;
}) {
  const shown = Math.max(0, Math.min(total, filled));
  return (
    <span className={`inline-flex items-center gap-1 ${className}`} aria-hidden>
      {Array.from({ length: total }).map((_, i) => (
        <span
          key={i}
          className={`h-1.5 w-3.5 rounded-pill transition-colors duration-300 ${
            i < shown ? "bg-current" : "bg-line"
          }`}
        />
      ))}
    </span>
  );
}

/* AuResendButton — resend/third-channel trigger with anti-enumeration copy
   and a cooldown period marked by pips + tabular seconds.                  */
export function AuResendButton({
  label = "Resend code",
  cooldown = 60,
  sendingDuration = 900,
  channelNote = "If an account exists on that address, the message went out. If it does not, nothing is delivered and nothing is revealed.",
  pips = 12,
  className = "",
}: {
  label?: string;
  cooldown?: number;
  sendingDuration?: number;
  channelNote?: string;
  pips?: number;
  className?: string;
}) {
  const [phase, setPhase] = useState<"idle" | "sending" | "cooldown">("idle");
  const [remaining, setRemaining] = useState(0);
  const timeouts = useRef<number[]>([]);
  const interval = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      timeouts.current.forEach((t) => window.clearTimeout(t));
      if (interval.current !== undefined) window.clearInterval(interval.current);
    },
    []
  );

  function run() {
    if (phase !== "idle") return;
    setPhase("sending");
    timeouts.current.push(
      window.setTimeout(() => {
        setPhase("cooldown");
        setRemaining(cooldown);
        if (interval.current !== undefined) window.clearInterval(interval.current);
        interval.current = window.setInterval(() => {
          setRemaining((r) => {
            if (r <= 1) {
              if (interval.current !== undefined) window.clearInterval(interval.current);
              setPhase("idle");
              return 0;
            }
            return r - 1;
          });
        }, 1000);
      }, sendingDuration)
    );
  }

  const busy = phase === "sending";
  const cooling = phase === "cooldown";

  return (
    <div className={className}>
      <button
        type="button"
        onClick={run}
        disabled={busy || cooling}
        aria-busy={busy || undefined}
        className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-pill border border-line bg-card px-5 text-sm font-semibold text-ink transition-all duration-150 ease-expo hover:shadow-tile active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
      >
        {busy && (
          <span
            aria-hidden
            className="size-4 animate-spin rounded-pill border-2 border-current border-t-transparent"
          />
        )}
        {busy ? "Sending…" : cooling ? (
          <span className="tnum">Resend available in {remaining}s</span>
        ) : (
          label
        )}
      </button>
      {cooling && (
        <div className="mt-2 flex items-center gap-2 text-warn">
          <AuPips filled={Math.ceil((remaining / cooldown) * pips)} total={pips} />
          <span className="tnum text-2xs font-semibold">cooldown active</span>
        </div>
      )}
      {phase !== "idle" && (
        <p role="status" className="mt-2 text-2xs leading-relaxed text-ink-faint">
          {channelNote}
        </p>
      )}
    </div>
  );
}
