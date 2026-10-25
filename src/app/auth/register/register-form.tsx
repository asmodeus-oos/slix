"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuAlert } from "@/components/auth/alert";
import { AuPasswordStrength } from "@/components/auth/password-strength";
import { KYC_COUNTRIES } from "@/components/auth/kyc-data";

/* Register form — email + international phone picker + live strength meter +
   referral lookup + legal consent. Demo state machine mirrors login.       */

type State = "idle" | "submitting" | "error" | "success";

const REFERRAL_CODE = "SLIX50";

export function RegisterForm() {
  const [state, setState] = useState<State>("idle");
  const [email, setEmail] = useState("");
  const [dial, setDial] = useState(KYC_COUNTRIES[0].dial);
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [referral, setReferral] = useState("");
  const [referralNote, setReferralNote] = useState<ReactNode>(null);
  const [consent, setConsent] = useState(false);

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const phoneOk = phone.replace(/\D/g, "").length >= 7;
  const confirmBad = confirm.length > 0 && confirm !== password;
  const consentOk = consent;

  function lookupReferral(raw: string) {
    const code = raw.trim().toUpperCase();
    if (code.length < 4) {
      setReferralNote(null);
      return;
    }
    if (code === REFERRAL_CODE) {
      setReferralNote(
        <>
          <span className="font-semibold text-ok">Referred by Nova —</span>
          <span className="text-ink-soft"> you get 50 bonus loyalty points on your first order.</span>
        </>
      );
    } else {
      setReferralNote(
        <span className="text-warn">Code not recognized (demo) — double-check the spelling or continue without.</span>
      );
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (state === "submitting" || state === "success") return;
    if (!emailOk || !phoneOk || confirm.length === 0 || confirm !== password || !consentOk) {
      setState("error");
      return;
    }
    setState("submitting");
    window.setTimeout(() => setState("success"), 850);
  }

  if (state === "success") {
    return (
      <div className="mt-8 space-y-4">
        <AuAlert tone="ok" title="Account created (demo)">
          A verification email is on its way to {email}. Confirming your inbox is safe either way — nothing about the address is revealed to anyone asking.
        </AuAlert>
        <div className="flex flex-wrap gap-2">
          <ButtonLink href="/auth/verify-email" size="sm">
            Verify email now
          </ButtonLink>
          <ButtonLink href="/auth/login" variant="secondary" size="sm">
            Go to sign-in
          </ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={submit} className="mt-8 flex flex-col gap-4">
      {state === "error" && (
        <AuAlert tone="danger" title="Almost there — a few fields need a look">
          <span className="block">
            Fix the highlighted fields and submit again. Nothing here identifies you until the checks pass.
          </span>
        </AuAlert>
      )}

      <Input
        id="au-reg-email"
        label="Email address"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={state === "error" && !emailOk ? "Enter a complete address, like you@slix.gg." : undefined}
      />

      <div className="flex flex-col gap-1.5">
        <label htmlFor="au-reg-phone" className="text-sm font-medium text-ink-soft">
          Phone number (optional but unlocks Tier 1)
        </label>
        <div className="flex gap-2">
          <select
            id="au-reg-dial"
            aria-label="Country dial code"
            value={dial}
            onChange={(e) => setDial(e.target.value)}
            className="h-12 w-28 shrink-0 cursor-pointer rounded-tile-md border border-line bg-card px-2 text-sm font-medium tnum text-ink focus-visible:border-accent focus-visible:outline-hidden"
          >
            {KYC_COUNTRIES.map((c) => (
              <option key={c.code} value={c.dial}>
                {c.code} {c.dial}
              </option>
            ))}
          </select>
          <input
            id="au-reg-phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            aria-invalid={state === "error" && !phoneOk ? true : undefined}
            placeholder="7492 908 312"
            className={`h-12 w-full cursor-text rounded-tile-md border px-4 text-sm tnum text-ink placeholder:text-ink-faint focus-visible:border-accent focus-visible:outline-hidden ${
              state === "error" && !phoneOk ? "border-danger" : "border-line bg-card"
            }`}
          />
        </div>
        {state === "error" && !phoneOk && (
          <p className="text-xs font-medium text-danger">Enter at least 7 digits after the dial code.</p>
        )}
      </div>

      <Input
        id="au-reg-password"
        label="Password"
        type="password"
        autoComplete="new-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <AuPasswordStrength password={password} />

      <Input
        id="au-reg-confirm"
        label="Confirm password"
        type="password"
        autoComplete="new-password"
        value={confirm}
        onChange={(e) => setConfirm(e.target.value)}
        error={confirmBad ? "Passwords do not match yet." : undefined}
        hint="Same characters, same order, no trailing spaces."
      />

      <Input
        id="au-referral"
        label="Referral or promo code"
        placeholder="SLIX50"
        autoComplete="off"
        value={referral}
        onChange={(e) => {
          setReferral(e.target.value);
          lookupReferral(e.target.value);
        }}
        hint={`Try the demo code ${REFERRAL_CODE} for a live lookup.`}
      />
      {referralNote && (
        <p role="status" className="-mt-2 text-xs leading-relaxed">
          {referralNote}
        </p>
      )}

      <div className="rounded-tile-md bg-card-muted p-4">
        <div className="flex items-start gap-2.5">
          <input
            id="au-reg-consent"
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            aria-invalid={state === "error" && !consentOk ? true : undefined}
            className="mt-0.5 size-5 shrink-0 cursor-pointer accent-accent"
          />
          <label htmlFor="au-reg-consent" className="text-sm leading-relaxed text-ink-soft">
            I agree to the Terms of Service and Privacy Policy, and confirm I am 13 or older. Consent is required to create an account.
          </label>
        </div>
        {state === "error" && !consentOk && (
          <p className="mt-2 text-xs font-medium text-danger">Consent must be given before the account can be created.</p>
        )}
        <p className="mt-2 text-2xs text-ink-faint">
          <Link href="/legal/terms" className="font-semibold text-accent">
            Terms
          </Link>
          {" · "}
          <Link href="/legal/privacy" className="font-semibold text-accent">
            Privacy
          </Link>
        </p>
      </div>

      <Button type="submit" size="lg" loading={state === "submitting"} disabled={state === "submitting"}>
        {state === "submitting" ? "Creating account…" : "Create account"}
      </Button>

      <p className="text-center text-sm text-ink-soft">
        Already registered?{" "}
        <Link href="/auth/login" className="font-semibold text-accent">
          Sign in
        </Link>
      </p>
    </form>
  );
}
