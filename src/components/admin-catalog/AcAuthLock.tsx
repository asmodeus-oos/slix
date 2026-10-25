"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Shield, Check, Clock } from "@/components/icon";

/* AcAuthLock — PAGE-088: inactivity screen lock. The console never loses
   state; the PIN (or fallback biometric) just restores visibility. Demo
   accepts any 6-digit code after 900 ms.                                */

type Phase = "locked" | "checking" | "ok";

export function AcAuthLock() {
  const [digits, setDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [phase, setPhase] = useState<Phase>("locked");
  const [seconds, setSeconds] = useState(742);

  const pending = useRef<number | null>(null);

  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => () => {
    if (pending.current != null) window.clearTimeout(pending.current);
  }, []);

  function setDigit(i: number, raw: string) {
    const clean = raw.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[i] = clean;
    setDigits(next);
    if (clean && i < 5) document.getElementById(`pin-${i + 1}`)?.focus();
    /* Last digit flips the machine — event-driven, not an effect watcher */
    if (next.every((d) => d !== "")) {
      setPhase("checking");
      if (pending.current != null) window.clearTimeout(pending.current);
      pending.current = window.setTimeout(() => setPhase("ok"), 900);
    }
  }

  const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <span className="flex size-10 items-center justify-center rounded-tile-md bg-warn-soft text-warn">
            <Shield className="size-5" aria-hidden />
          </span>
          <h1 className="font-display text-xl font-bold tracking-tight text-ink md:text-2xl">
            Console locked
          </h1>
        </div>
        <p className="mt-1 text-sm text-ink-soft">
          Inactivity lock after <span className="tnum font-semibold text-ink">15 minutes</span>{" "}
          away. Your in-flight work is exactly where you left it — the PIN only restores visibility.
        </p>
      </div>

      <div className="flex items-center justify-between rounded-tile-md bg-card-muted px-4 py-3 text-xs">
        <span className="flex items-center gap-1.5 text-ink-soft">
          <Clock className="size-3.5" aria-hidden />
          Away <span className="tnum font-semibold text-ink">{mmss(seconds)}</span>
        </span>
        <span className="tnum text-ink-faint">freeze snapshot live · state preserved</span>
      </div>

      {phase === "ok" ? (
        <div role="status" className="rounded-tile-md bg-ok-soft px-4 py-3 text-xs text-ok">
          <p className="flex items-center gap-1.5 font-semibold">
            <Check className="size-3.5" aria-hidden /> Unlocked — 3 order drafts and 1 payout review
            restored
          </p>
          <a href="/admin/catalog" className="mt-1 inline-flex cursor-pointer font-semibold text-accent">
            Resume console →
          </a>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-1.5 md:gap-2">
            {digits.map((d, i) => (
              <span key={i} className="contents">
                <input
                  id={`pin-${i}`}
                  type="password"
                  inputMode="numeric"
                  aria-label={`PIN digit ${i + 1} of 6`}
                  value={d === "" ? "" : "•"}
                  onChange={(e) => setDigit(i, e.target.value)}
                  className="tnum h-14 w-full max-w-12 cursor-text rounded-tile-md border border-line bg-card text-center font-mono text-xl font-semibold text-ink focus-visible:border-accent"
                />
                {i === 2 && <span aria-hidden className="h-px w-2 shrink-0 bg-line md:w-3" />}
              </span>
            ))}
          </div>

          {phase === "checking" && (
            <p role="status" className="text-xs font-medium text-accent">
              Re-authenticating session…
            </p>
          )}
          {phase === "locked" && (
            <p className="text-2xs text-ink-faint">
              5 attempts / 10 min. Third failure rotates the session key and snapshots the screen to
              the audit trail.
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            <Button variant="accent" onClick={() => document.getElementById("pin-0")?.focus()}>
              Enter PIN with keyboard
            </Button>
            <Button variant="secondary" onClick={() => setPhase("checking")}>
              Use biometric instead
            </Button>
          </div>
          <p className="text-2xs text-ink-faint">
            Biometric lane is unavailable on this workstation in demo — the PIN is the only way
            back in.
          </p>
        </>
      )}
    </div>
  );
}
