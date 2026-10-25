"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Check, Clock, Refresh, ShieldCheck } from "@/components/icon";

/* AcAuthTotp — PAGE-085: 6-digit segmented authenticator input with a
   recovery-code fallback tab. Segments auto-advance, accept paste, and
   the ring rotates every 30 s. Demo accepts any complete code.         */

type Phase = "idle" | "checking" | "ok" | "error";
type Tab = "code" | "recovery";

/* Gateway mimic delay before the verdict badge appears. */
const GATEWAY_MS = 700;

export function AcAuthTotp() {
  const [tab, setTab] = useState<Tab>("code");
  const [digits, setDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [rotatesIn, setRotatesIn] = useState(24);
  const [phase, setPhase] = useState<Phase>("idle");
  const [recovery, setRecovery] = useState("");
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const pending = useRef<number | null>(null);

  useEffect(() => {
    const t = setInterval(() => setRotatesIn((s) => (s <= 0 ? 30 : s - 1)), 1000);
    return () => clearInterval(t);
  }, []);

  /* One verdict ticker — the last entered digit flips the machine here
     (event-driven, not an effect watcher). */
  function beginCheck() {
    setPhase("checking");
    if (pending.current != null) window.clearTimeout(pending.current);
    pending.current = window.setTimeout(() => setPhase("ok"), GATEWAY_MS);
  }

  useEffect(
    () => () => {
      if (pending.current != null) window.clearTimeout(pending.current);
    },
    []
  );

  function setDigit(i: number, raw: string) {
    const clean = raw.replace(/\D/g, "");
    if (clean.length > 1) {
      // multi-char (paste or autofill): distribute
      const next = [...digits];
      for (let k = 0; k < clean.length && i + k < 6; k += 1) next[i + k] = clean[k];
      setDigits(next);
      if (next.every((d) => d !== "")) beginCheck();
      focusEnd(Math.min(5, i + clean.length));
      return;
    }
    const next = [...digits];
    next[i] = clean;
    setDigits(next);
    if (clean && i < 5) refs.current[i + 1]?.focus();
    if (next.every((d) => d !== "")) beginCheck();
  }

  function focusEnd(i: number) {
    window.requestAnimationFrame(() => {
      const el = refs.current[i];
      if (el) el.focus();
    });
  }

  const complete = digits.every((d) => d !== "");

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-xl font-bold tracking-tight text-ink md:text-2xl">
          Authenticator challenge
        </h1>
        <p className="mt-1 text-sm text-ink-soft">
          Second layer of the pair. Codes are time-synchronized — a stolen password plus this device
          still means nothing if you type nothing.
        </p>
      </div>

      <div role="tablist" aria-label="Challenge method">
        <div className="inline-flex rounded-pill bg-card-muted p-1">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "code"}
            onClick={() => setTab("code")}
            className={`cursor-pointer rounded-pill px-4 py-1.5 text-xs font-semibold transition-colors ${
              tab === "code" ? "bg-card text-ink shadow-tile" : "text-ink-soft"
            }`}
          >
            Live code
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "recovery"}
            onClick={() => setTab("recovery")}
            className={`cursor-pointer rounded-pill px-4 py-1.5 text-xs font-semibold transition-colors ${
              tab === "recovery" ? "bg-card text-ink shadow-tile" : "text-ink-soft"
            }`}
          >
            Recovery codes
          </button>
        </div>
      </div>

      {tab === "code" ? (
        <div className="space-y-4">
          <div className="flex items-center gap-1.5 md:gap-2">
            {digits.map((d, i) => (
              <span key={i} className="contents">
                <input
                  ref={(el) => {
                    refs.current[i] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  aria-label={`Digit ${i + 1} of 6`}
                  value={d}
                  onChange={(e) => setDigit(i, e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Backspace" && digits[i] === "" && i > 0) {
                      refs.current[i - 1]?.focus();
                      const next = [...digits];
                      next[i - 1] = "";
                      setDigits(next);
                    }
                  }}
                  className="tnum h-14 w-full max-w-12 cursor-text rounded-tile-md border border-line bg-card text-center font-mono text-xl font-semibold text-ink focus-visible:border-accent"
                />
                {i === 2 && <span aria-hidden className="h-px w-2 shrink-0 bg-line md:w-3" />}
              </span>
            ))}
          </div>

          <div className="flex items-center justify-between gap-3 text-xs">
            <span className="tnum flex items-center gap-1.5 text-ink-soft">
              <Clock className="size-3.5" aria-hidden />
              {rotatesIn < 8 ? (
                <span className="text-warn">code rotates in {rotatesIn}s</span>
              ) : (
                <>code rotates in {rotatesIn}s</>
              )}
            </span>
            <Refresh className="size-3.5 text-ink-faint" aria-hidden />
          </div>

          {phase === "checking" && (
            <p role="status" className="text-xs font-medium text-accent">
              Verifying code…
            </p>
          )}
          {phase === "ok" && (
            <div role="status" aria-live="polite" className="rounded-tile-md bg-ok-soft px-4 py-3 text-xs text-ok">
              <p className="flex items-center gap-1.5 font-semibold">
                <Check className="size-3.5" aria-hidden /> Factor passed — opening the console
              </p>
              <a href="/admin/catalog" className="mt-1 inline-flex cursor-pointer font-semibold text-accent">
                Enter Slix Ops →
              </a>
            </div>
          )}
          {phase === "idle" && !complete && (
            <p className="text-2xs text-ink-faint">
              Retry limit: 5 codes / 15 min. New device bindings need a hardware-key re-attestation.
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-tile-md bg-card-muted px-4 py-3 text-2xs text-ink-soft">
            Recovery codes are single-use and burned on success — 5 remaining of 8 printed at
            enrollment. A fresh sheet is issued at every 90-day rotation.
          </div>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-ink-soft">Recovery code</span>
            <input
              type="text"
              autoComplete="off"
              placeholder="XXXX-XXXX-XXXX"
              value={recovery}
              onChange={(e) => setRecovery(e.target.value.toUpperCase())}
              className="tnum h-12 w-full cursor-text rounded-tile-md border border-line bg-card px-4 font-mono text-ink placeholder:text-ink-faint"
            />
          </label>
          <p className="text-2xs text-ink-faint">
            Lost your sheet? Recovery is officer-mediated — open a break-glass request; never share
            codes in chat.
          </p>
          <Button
            variant="accent"
            className="w-full"
            disabled={recovery.length < 8}
            onClick={() => setPhase("ok")}
          >
            Use recovery code
          </Button>
          {phase === "ok" && (
            <div role="status" className="rounded-tile-md bg-ok-soft px-4 py-3 text-xs text-ok">
              <p className="flex items-center gap-1.5 font-semibold">
                <ShieldCheck className="size-3.5" aria-hidden /> Recovery code accepted
              </p>
              <a href="/admin/catalog" className="mt-1 inline-flex cursor-pointer font-semibold text-accent">
                Enter Slix Ops →
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
