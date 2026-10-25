"use client";

import { useState, type FormEvent } from "react";
import { Input } from "@/components/ui/input";
import { buttonClass } from "@/components/ui/button";
import { AuAlert } from "@/components/auth/alert";
import { AuPasswordStrength } from "@/components/auth/password-strength";

/* Reset form — new password + confirm + "revoke all other sessions"
   checkbox. State machine: idle / submitting / error / success.
   Demo rule: 8+ characters with at least one letter and one digit.       */

type State = "idle" | "submitting" | "error" | "success";

function passwordValid(p: string): boolean {
  return p.length >= 8 && /[A-Za-z]/.test(p) && /\d/.test(p);
}

export function AuResetForm() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [revoke, setRevoke] = useState(true);
  const [state, setState] = useState<State>("idle");

  function submit(e: FormEvent) {
    e.preventDefault();
    if (state === "submitting") return;
    setState("submitting");
    window.setTimeout(() => {
      if (passwordValid(password) && password === confirm) {
        setState("success");
      } else {
        setState("error");
      }
    }, 750);
  }

  if (state === "success") {
    return (
      <div className="space-y-4">
        <AuAlert tone="ok" title="Password updated">
          {"Your new credentials are active and the burned token can never sign in again. Everything on the account stayed put — only your password changed."}
        </AuAlert>
        {revoke && (
          <p role="status" className="flex items-center gap-2 rounded-tile-md bg-ok-soft px-4 py-3 text-xs leading-relaxed text-ink-soft">
            <span aria-hidden className="size-2 shrink-0 rounded-pill bg-ok" />
            <span>
              <span className="font-semibold text-ink">Every other session was revoked.</span>{" "}
              Other browsers and devices were signed out within a minute — they will need the new password.
            </span>
          </p>
        )}
        <a href="/auth/login" className={buttonClass("primary", "sm")}>
          Continue to sign in
        </a>
      </div>
    );
  }

  const pwBad = state === "error" && !passwordValid(password);
  const confirmBad = state === "error" && passwordValid(password) && password !== confirm;

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-4">
      {state === "error" && (
        <AuAlert tone="danger" title="The reset could not go through">
          {password !== confirm
            ? "The two password fields do not match — check them side by side and try again."
            : "Weak password: use at least 8 characters with letters and a number."}
        </AuAlert>
      )}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="au-reset-password" className="text-sm font-medium text-ink-soft">
          New password
        </label>
        <div className="relative">
          <input
            id="au-reset-password"
            type={showPw ? "text" : "password"}
            autoComplete="new-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (state === "error") setState("idle");
            }}
            aria-invalid={pwBad || undefined}
            aria-describedby="au-reset-strength"
            placeholder="••••••••"
            className={`h-12 w-full cursor-text rounded-tile-md border px-4 pr-20 text-ink placeholder:text-ink-faint focus-visible:border-accent focus-visible:outline-hidden ${
              pwBad ? "border-danger" : "border-line bg-card"
            }`}
          />
          <button
            type="button"
            onClick={() => setShowPw((v) => !v)}
            aria-pressed={showPw}
            className="absolute end-2 top-1/2 -translate-y-1/2 cursor-pointer rounded-pill px-3 py-1.5 text-xs font-semibold text-accent transition-colors hover:bg-accent-soft"
          >
            {showPw ? "Hide" : "Show"}
          </button>
        </div>
      </div>

      <AuPasswordStrength password={password} className="rounded-tile-md bg-card-muted p-3.5" />

      <Input
        id="au-reset-confirm"
        label="Confirm new password"
        type={showPw ? "text" : "password"}
        autoComplete="new-password"
        value={confirm}
        onChange={(e) => {
          setConfirm(e.target.value);
          if (state === "error") setState("idle");
        }}
        error={confirmBad ? "The two passwords do not match." : undefined}
      />

      <label className="flex cursor-pointer select-none items-start gap-2.5 text-sm text-ink-soft">
        <input
          type="checkbox"
          checked={revoke}
          onChange={(e) => setRevoke(e.target.checked)}
          className="mt-0.5 size-5 shrink-0 cursor-pointer accent-accent"
        />
        <span>
          <span className="font-semibold text-ink">Revoke all other active sessions</span> — recommended
          when you suspect someone used the old password.
        </span>
      </label>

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
        {state === "submitting" ? "Updating password…" : "Set new password"}
      </button>
    </form>
  );
}
