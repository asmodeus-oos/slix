"use client";

/* SfIdVerify — PAGE-004 Section 1: in-game ID input with the
   idle → validating → verified/invalid state machine from the spec.
   Phase 0: lookup is simulated on-device from the typed digits
   deterministically (no network, no enumeration risk); Phase 1 wires
   the upstream nickname API behind a per-IP 10/min rate limit.          */

import { useEffect, useRef, useState } from "react";
import { Search, Check, Clock } from "@/components/icon";
import { Input } from "@/components/ui/input";

type State =
  | { s: "idle" }
  | { s: "validating" }
  | { s: "ok"; nick: string; ms: number }
  | { s: "invalid"; msg: string };

export function SfIdVerify({
  field,
  patternHint,
  serverLabel,
}: {
  field: string;
  patternHint: string;
  serverLabel?: string;
}) {
  const [value, setValue] = useState("");
  const [state, setState] = useState<State>({ s: "idle" });
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function verify(e: React.FormEvent) {
    e.preventDefault();
    const id = value.trim();
    if (!id) {
      setState({ s: "invalid", msg: "Enter your ID before verifying — we’ll double-check the rest." });
      return;
    }
    setState({ s: "validating" });
    timer.current = window.setTimeout(() => {
      if (!/^\d+$/.test(id) && field !== "username") {
        setState({ s: "invalid", msg: `${field} must be numeric. Double-check the digits from your profile screen.` });
        return;
      }
      if (id.length < 4) {
        setState({ s: "invalid", msg: "That ID looks too short. Please double-check." });
        return;
      }
      // deterministic Phase-0 nickname derivation
      const nick = `Player ${id.slice(0, 3)}·${id.slice(-2)}`;
      setState({ s: "ok", nick, ms: 380 });
    }, 900);
  }

  return (
    <div className="rounded-tile-md bg-card-muted p-5">
      <form onSubmit={verify} className="flex flex-col gap-3" noValidate>
        <Input
          id="slix-id"
          name="playerId"
          label={field === "username" ? `${serverLabel ?? "Account"} username` : `${field} + server region`}
          hint={`Format: ${patternHint}. We never ask for your password.`}
          error={state.s === "invalid" ? state.msg : undefined}
          value={value}
          inputMode={field === "username" ? "text" : "numeric"}
          autoComplete="off"
          placeholder={field === "username" ? "e.g. snackgoblin_tv" : "e.g. 5123456789"}
          onChange={(e) => {
            setValue(e.target.value);
            if (state.s === "invalid") setState({ s: "idle" });
          }}
          className="tnum"
        />
        <button
          type="submit"
          disabled={state.s === "validating"}
          aria-busy={state.s === "validating" || undefined}
          className="h-11 cursor-pointer rounded-pill bg-accent px-6 text-sm font-semibold text-accent-foreground transition-all duration-150 hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-accent"
        >
          {state.s === "validating" ? (
            <span className="inline-flex items-center gap-2">
              <span aria-hidden className="size-4 animate-spin rounded-pill border-2 border-current border-t-transparent" />
              Verifying…
            </span>
          ) : (
            <span className="inline-flex items-center gap-2">
              <Search className="size-4" aria-hidden />
              Verify ID
            </span>
          )}
        </button>
      </form>

      {/* State machine display: idle → validating → success / invalid */}
      <div role="status" aria-live="polite" className="mt-3 min-h-11">
        {state.s === "ok" && (
          <p className="flex flex-wrap items-center gap-2 rounded-tile-md border border-ok/40 bg-ok-soft px-4 py-3 text-sm font-medium text-ok">
            <Check className="size-4" aria-hidden />
            {"Verified — this order targets "}
            <span className="font-bold">&quot;{state.nick}&quot;</span>
            <span className="tnum flex items-center gap-1 text-2xs text-ok/80">
              <Clock className="size-3" aria-hidden />
              {(state.ms / 1000).toFixed(1)}s lookup
            </span>
          </p>
        )}
        {state.s === "idle" && (
          <p className="px-1 text-2xs text-ink-faint">
            Verifying before paying is why mistyped IDs never burn an order at Slix.
          </p>
        )}
        {state.s === "invalid" && /* error text rendered by Input */ null}
      </div>
    </div>
  );
}
