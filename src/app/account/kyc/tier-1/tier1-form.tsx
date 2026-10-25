"use client";

import { useState, type FormEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { buttonClass } from "@/components/ui/button";
import { AuAlert } from "@/components/auth/alert";
import { AuCodeInput } from "@/components/auth/code-input";
import { AuResendButton } from "@/components/auth/cooldown";
import { KYC_COUNTRIES } from "@/components/auth/kyc-data";

/* Tier 1 form — phone OTP (demo passes 000000) + residence fields and a
   final submit that hands everything to the review queue (demo).         */

type OtpState = "idle" | "verifying" | "bad" | "ok";
type SubmitState = "idle" | "submitting" | "success";

function addrValid(values: { country: string; city: string; postal: string; street: string }): boolean {
  return values.city.trim().length >= 2 && values.postal.trim().length >= 3 && values.street.trim().length >= 4;
}

export function AuTier1Form() {
  const [otpState, setOtpState] = useState<OtpState>("idle");
  const [otp, setOtp] = useState("");
  const [submit, setSubmit] = useState<SubmitState>("idle");
  const [addr, setAddr] = useState({ country: "DE", city: "", postal: "", street: "" });
  const [addrTouched, setAddrTouched] = useState(false);

  function verifyOtp(e: FormEvent) {
    e.preventDefault();
    if (otpState === "verifying" || otp.length < 6) return;
    setOtpState("verifying");
    window.setTimeout(() => {
      setOtpState(otp === "000000" ? "ok" : "bad");
    }, 700);
  }

  function submitAll(e: FormEvent) {
    e.preventDefault();
    if (submit === "submitting" || otpState !== "ok") return;
    setSubmit("submitting");
    window.setTimeout(() => {
      if (addrValid(addr)) {
        setSubmit("success");
      } else {
        setAddrTouched(true);
        setSubmit("idle");
      }
    }, 800);
  }

  if (submit === "success") {
    return (
      <div className="space-y-4">
        <AuAlert tone="ok" title="Under review — usually decided in minutes">
          {"Your phone ownership and address are checked by the anti-fraud pipeline. Tier 1 approval unlocks $500 in monthly purchases, and a notification confirms the decision."}
        </AuAlert>
        <p role="status" className="text-2xs leading-relaxed text-ink-faint">
          {"Demo: no personal data left this page — the review queue would receive it over an encrypted channel in production."}
        </p>
        <button type="button" onClick={() => { setSubmit("idle"); }} className={buttonClass("secondary", "sm")}>
          Reset the demo
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stage A — SMS OTP */}
      <section aria-labelledby="au-t1-phone" className="rounded-tile-md border border-line bg-card-muted p-4 md:p-5">
        <div className="flex items-center justify-between gap-3">
          <p id="au-t1-phone" className="tnum text-2xs font-bold tracking-widest text-ink-faint uppercase">
            Step 1 · Confirm the phone on file
          </p>
          {otpState === "ok" && <Badge tone="ok">Verified</Badge>}
        </div>
        <div className="mt-2 flex items-center gap-2">
          <p className="font-mono text-sm font-semibold text-ink">+49 •••• ••• 312</p>
          <Badge tone="neutral" dot={false}>on file</Badge>
        </div>

        {otpState === "ok" ? (
          <p role="status" className="mt-3 rounded-tile-md bg-ok-soft px-4 py-3 text-2xs leading-relaxed text-ink-soft">
            {"Code accepted — number ownership is proven for this account. Change the number later from security settings (a fresh SMS check follows)."}
          </p>
        ) : (
          <form noValidate onSubmit={verifyOtp} className="mt-4 flex flex-col items-start gap-3">
            {otpState === "bad" && (
              <AuAlert tone="danger" title="That code did not match">
                {"The SMS code lives 5 minutes and each resend rotates it — old codes die instantly."}
              </AuAlert>
            )}
            <AuCodeInput
              value={otp}
              onChange={(v) => {
                setOtp(v.toUpperCase());
                if (otpState === "bad") setOtpState("idle");
              }}
              numeric={false}
              invalid={otpState === "bad"}
              describedBy="au-t1-otp-help"
              disabled={otpState === "verifying"}
            />
            <p id="au-t1-otp-help" className="text-2xs text-ink-faint">
              {"Demo: enter 000000 to verify. Anything else fails like a real expired code."}
            </p>
            <button
              type="submit"
              disabled={otpState === "verifying" || otp.length < 6}
              aria-busy={otpState === "verifying" || undefined}
              className={buttonClass("primary", "md")}
            >
              {otpState === "verifying" && (
                <span aria-hidden className="size-4 animate-spin rounded-pill border-2 border-current border-t-transparent" />
              )}
              {otpState === "verifying" ? "Checking code…" : "Confirm phone number"}
            </button>
            <AuResendButton
              label="Resend SMS code"
              cooldown={60}
              channelNote="If a phone number is linked to this account, a fresh code went out. Otherwise nothing is delivered and nothing is revealed."
            />
          </form>
        )}
      </section>

      {/* Stage B — residence */}
      <form noValidate onSubmit={submitAll} className="space-y-4 rounded-tile-md border border-line bg-card-muted p-4 md:p-5">
        <p className="tnum text-2xs font-bold tracking-widest text-ink-faint uppercase">
          Step 2 · Residential address
        </p>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="au-t1-country" className="text-sm font-medium text-ink-soft">
            Country of residence
          </label>
          <select
            id="au-t1-country"
            value={addr.country}
            onChange={(e) => {
              setAddr({ ...addr, country: e.target.value });
              if (addrTouched) setAddrTouched(false);
            }}
            className="h-12 w-full cursor-pointer rounded-tile-md border border-line bg-card px-3 text-sm font-medium text-ink focus-visible:border-accent focus-visible:outline-hidden"
          >
            {KYC_COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name} ({c.dial})
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            id="au-t1-city"
            label="City"
            autoComplete="address-level2"
            value={addr.city}
            onChange={(e) => setAddr({ ...addr, city: e.target.value })}
            error={addrTouched && addr.city.trim().length < 2 ? "Enter your city or town." : undefined}
          />
          <Input
            id="au-t1-postal"
            label="Postal code"
            autoComplete="postal-code"
            inputMode="numeric"
            className="tnum"
            value={addr.postal}
            onChange={(e) => setAddr({ ...addr, postal: e.target.value })}
            error={addrTouched && addr.postal.trim().length < 3 ? "Enter the full postal code." : undefined}
          />
        </div>
        <Input
          id="au-t1-street"
          label="Street and number"
          autoComplete="street-address"
          value={addr.street}
          onChange={(e) => setAddr({ ...addr, street: e.target.value })}
          error={addrTouched && addr.street.trim().length < 4 ? "Enter the street with a house number." : undefined}
        />

        <button
          type="submit"
          disabled={otpState !== "ok" || submit === "submitting"}
          aria-busy={submit === "submitting" || undefined}
          className={buttonClass("primary", "lg")}
        >
          {submit === "submitting" && (
            <span aria-hidden className="size-4 animate-spin rounded-pill border-2 border-current border-t-transparent" />
          )}
          {submit === "submitting" ? "Submitting for review…" : otpState === "ok" ? "Submit for review" : "Verify the phone first"}
        </button>
        {otpState !== "ok" && (
          <p className="text-2xs text-ink-faint">{"Submit unlocks once the SMS code is confirmed."}</p>
        )}
      </form>
    </div>
  );
}
