"use client";

import { useState, type FormEvent } from "react";
import { ButtonLink, buttonClass } from "@/components/ui/button";
import { AuAlert } from "@/components/auth/alert";
import { AuCodeInput } from "@/components/auth/code-input";

/* Challenge form — three states around a single gate:
   TOTP code (demo: 000000) or recovery code (demo: SLIX-XXXX-XXXX).
   State machine: idle / submitting / ok / bad.                          */

type State = "idle" | "submitting" | "ok" | "bad";
type Mode = "code" | "recovery";

const RECOVERY_PATTERN = /^SLIX-[0-9A-Z]{4}-[0-9A-Z]{4}$/;

export function AuChallengeForm() {
  const [mode, setMode] = useState<Mode>("code");
  const [code, setCode] = useState("");
  const [state, setState] = useState<State>("idle");

  function submit(e: FormEvent) {
    e.preventDefault();
    if (state === "submitting") return;
    setState("submitting");
    window.setTimeout(() => {
      const pass = mode === "code" ? code === "000000" : RECOVERY_PATTERN.test(code);
      setState(pass ? "ok" : "bad");
    }, 700);
  }

  if (state === "ok") {
    return (
      <div className="space-y-4">
        <AuAlert tone="ok" title="Two-factor check passed">
          {"Sign-in is complete. This session remembers the trusted status on this device; unexpected new hardware would be asked again."}
        </AuAlert>
        <ButtonLink href="/account" size="sm">
          Continue to your account
        </ButtonLink>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-4">
      {state === "bad" && (
        <AuAlert tone="danger" title="That code did not pass">
          {mode === "code"
            ? "Codes rotate every 30 seconds — re-read the app and try the newest one. A recovery code below also works."
            : "Recovery codes look like SLIX-8Q2F-WK9R and each one works once. Check for mistyped characters."}
        </AuAlert>
      )}

      {mode === "code" ? (
        <div className="flex flex-col items-start gap-2">
          <p className="text-sm font-medium text-ink-soft">
            Enter the 6-digit code from your authenticator app
          </p>
          <AuCodeInput
            value={code}
            onChange={(v) => {
              setCode(v);
              if (state === "bad") setState("idle");
            }}
            invalid={state === "bad"}
            describedBy="au-2fa-help"
            disabled={state === "submitting"}
          />
          <p id="au-2fa-help" className="text-2xs text-ink-faint">
            {"Demo: enter 000000 to pass. Any other 6 digits fail like a real stale code."}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-1.5">
          <label htmlFor="au-2fa-recovery" className="text-sm font-medium text-ink-soft">
            Backup recovery code
          </label>
          <input
            id="au-2fa-recovery"
            type="text"
            autoComplete="off"
            spellCheck={false}
            value={code}
            onChange={(e) => {
              setCode(e.target.value.toUpperCase());
              if (state === "bad") setState("idle");
            }}
            aria-invalid={state === "bad" || undefined}
            aria-describedby="au-2fa-recovery-help"
            placeholder="SLIX-8Q2F-WK9R"
            className={`h-12 w-full cursor-text rounded-tile-md border px-4 font-mono text-sm tracking-wide text-ink placeholder:text-ink-faint focus-visible:border-accent focus-visible:outline-hidden ${
              state === "bad" ? "border-danger" : "border-line bg-card"
            }`}
          />
          <p id="au-2fa-recovery-help" className="text-2xs text-ink-faint">
            {"Demo: any code in the SLIX-XXXX-XXXX format passes — it is spent on use in production."}
          </p>
        </div>
      )}

      <button
        type="submit"
        disabled={state === "submitting" || code.length < 6}
        aria-busy={state === "submitting" || undefined}
        className={buttonClass("primary", "lg")}
      >
        {state === "submitting" && (
          <span
            aria-hidden
            className="size-4 animate-spin rounded-pill border-2 border-current border-t-transparent"
          />
        )}
        {state === "submitting" ? "Checking…" : mode === "code" ? "Confirm code" : "Use recovery code"}
      </button>

      <button
        type="button"
        onClick={() => {
          setMode((m) => (m === "code" ? "recovery" : "code"));
          setCode("");
          setState("idle");
        }}
        className="cursor-pointer text-left text-sm font-semibold text-accent transition-colors hover:text-accent/80"
      >
        {mode === "code" ? "Lost your phone? Use a backup recovery code" : "Back to the authenticator code"}
      </button>
    </form>
  );
}
