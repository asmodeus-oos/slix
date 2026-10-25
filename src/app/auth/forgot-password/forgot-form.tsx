"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { buttonClass } from "@/components/ui/button";
import { AuAlert } from "@/components/auth/alert";
import { AuResendButton } from "@/components/auth/cooldown";

/* Forgot form — request a reset link. State machine: idle / submitting /
   error (bad format) / sent. The "sent" reply is intentionally generic.  */

type State = "idle" | "submitting" | "error" | "sent";

function identityValid(v: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || /^\+?[0-9][0-9 -]{6,}$/.test(v);
}

export function AuForgotForm() {
  const [identity, setIdentity] = useState("");
  const [state, setState] = useState<State>("idle");

  function submit(e: FormEvent) {
    e.preventDefault();
    if (state === "submitting") return;
    if (!identityValid(identity)) {
      setState("error");
      return;
    }
    setState("submitting");
    window.setTimeout(() => {
      setState("sent"); // the real backend would dispatch here — demo stops short
    }, 800);
  }

  if (state === "sent") {
    return (
      <div className="space-y-4">
        <AuAlert tone="info" title="Check your inbox — and your spam folder just in case">
          {"If an account exists, we sent a link. It expires after 15 minutes, can be opened once, and links this request to nothing but itself."}
        </AuAlert>
        <AuResendButton
          label="Resend reset link"
          cooldown={60}
          channelNote="If an account exists, a fresh link went out and the previous one is replaced. Unknown addresses stay silent — the reply deliberately never differs."
        />
        <p className="text-sm text-ink-soft">
          {"Remembered it after all? "}
          <Link href="/auth/login" className="font-semibold text-accent">
            Back to sign in
          </Link>
        </p>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-4">
      {state === "error" && (
        <AuAlert tone="danger" title="That does not look like an email or phone number">
          {"Use the address or the number registered to your Slix account — international format works, like +49 7492 908 312."}
        </AuAlert>
      )}

      <Input
        id="au-forgot-identity"
        label="Email or phone number"
        autoComplete="username"
        inputMode="email"
        value={identity}
        onChange={(e) => {
          setIdentity(e.target.value);
          if (state === "error") setState("idle");
        }}
        error={state === "error" ? "Enter an email address or a phone number." : undefined}
        hint="Demo: any well-formed address or phone number reaches the sent state."
      />

      <button
        type="submit"
        disabled={state === "submitting"}
        aria-busy={state === "submitting" || undefined}
        className={buttonClass("primary", "lg")}
      >
        {state === "submitting" && (
          <span
            aria-hidden
            className="size-4 animate-spin rounded-pill border-2 border-current border-t-transparent"
          />
        )}
        {state === "submitting" ? "Requesting link…" : "Send reset link"}
      </button>

      <p className="text-sm text-ink-soft">
        {"Remembered it after all? "}
        <Link href="/auth/login" className="font-semibold text-accent">
          Back to sign in
        </Link>
      </p>
    </form>
  );
}
