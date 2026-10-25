"use client";

import { useState, type FormEvent } from "react";
import { ButtonLink } from "@/components/ui/button";
import { AuAlert } from "@/components/auth/alert";
import { AuCodeInput } from "@/components/auth/code-input";
import { AuResendButton } from "@/components/auth/cooldown";

/* Verify panel — 6-digit code entry (demo passes 000000) w/ send cooldown. */

type State = "idle" | "submitting" | "ok" | "bad";

export function AuVerifyPanel() {
  const [code, setCode] = useState("");
  const [state, setState] = useState<State>("idle");

  function submit(e: FormEvent) {
    e.preventDefault();
    if (state === "submitting" || code.length < 6) return;
    setState("submitting");
    window.setTimeout(() => {
      setState(code === "000000" ? "ok" : "bad");
    }, 700);
  }

  if (state === "ok") {
    return (
      <div className="space-y-4">
        <AuAlert tone="ok" title="Email confirmed — you are verified">
          Ownership of the address is now proven for this session. Orders, wallet actions and Tier 1 KYC flow unlock right away.
        </AuAlert>
        <ButtonLink href="/account/security/2fa/setup" size="sm">
          Continue: set up 2FA
        </ButtonLink>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-4">
      {state === "bad" && (
        <AuAlert tone="danger" title="That code did not match">
          Codes are 6 digits and expire after 10 minutes. Request a fresh one below — retrying the same code never works.
        </AuAlert>
      )}
      <div className="flex flex-col items-start gap-2">
        <p className="text-sm font-medium text-ink-soft">
          Enter the 6-digit code from your inbox
        </p>
        <AuCodeInput
          value={code}
          onChange={(v) => {
            setCode(v);
            if (state === "bad") setState("idle");
          }}
          invalid={state === "bad"}
          describedBy="au-verify-help"
          disabled={state === "submitting"}
        />
        <p id="au-verify-help" className="text-2xs text-ink-faint">
          {"Demo: enter 000000 to pass. Any other 6 digits fail like a real wrong code."}
        </p>
      </div>

      <button
        type="submit"
        disabled={state === "submitting" || code.length < 6}
        aria-busy={state === "submitting" || undefined}
        className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-pill bg-ink px-7 text-sm font-semibold text-canvas transition-all duration-150 ease-expo hover:bg-ink/85 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
      >
        {state === "submitting" && (
          <span
            aria-hidden
            className="size-4 animate-spin rounded-pill border-2 border-current border-t-transparent"
          />
        )}
        {state === "submitting" ? "Checking…" : "Confirm email"}
      </button>

      <AuResendButton
        label="Resend verification code"
        channelNote="If an account exists on that address, a fresh message was sent. If not, nothing goes out and nothing is revealed."
      />
    </form>
  );
}
