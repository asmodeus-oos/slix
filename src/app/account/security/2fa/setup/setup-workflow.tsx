"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { AuAlert } from "@/components/auth/alert";
import { AuCodeInput } from "@/components/auth/code-input";
import { Copy, Check } from "@/components/icon";

/* Setup workflow — 4 steps: scan QR / copy secret → confirm a live code →
   store recovery codes → finish. Demo: the code 000000 verifies, and the
   manual key + 10 codes are hardcoded constants (SLIX-XXXX-XXXX).        */

const TOTP_SECRET = "K7TY 4PQW 2MZQ 5PNB 3XDJ 6FHK";
const RECOVERY_CODES = [
  "SLIX-8Q2F-WK9R",
  "SLIX-4MJT-P2QK",
  "SLIX-NTD7-9BLX",
  "SLIX-PR63-VK5M",
  "SLIX-HW29-CQNF",
  "SLIX-5KXA-BTR7",
  "SLIX-MF4J-Z8QC",
  "SLIX-QE7L-D2SW",
  "SLIX-B3NV-U6AH",
  "SLIX-YT95-GKFM",
];

type VerifyState = "idle" | "submitting" | "ok" | "bad";

function StepShard({ n, label, done }: { n: number; label: string; done: boolean }) {
  return (
    <li className="flex items-center gap-2.5">
      <span
        aria-hidden
        className={`tnum flex size-7 shrink-0 items-center justify-center rounded-tile-md text-xs font-bold ${
          done ? "bg-ok-soft text-ok" : "bg-card-muted text-ink-faint"
        }`}
      >
        {done ? <Check className="size-4" /> : n}
      </span>
      <span className={`text-sm font-semibold ${done ? "text-ink-soft line-through" : "text-ink"}`}>
        {label}
      </span>
    </li>
  );
}

export function AuSetupWorkflow({ qr }: { qr: ReactNode }) {
  const [step, setStep] = useState(1);
  const [verify, setVerify] = useState<VerifyState>("idle");
  const [code, setCode] = useState("");
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [enabled, setEnabled] = useState(false);

  async function copySecret() {
    try {
      await navigator.clipboard.writeText(TOTP_SECRET.replace(/ /g, ""));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      /* clipboard may be unavailable — the manual key is visible anyway */
    }
  }

  function verifyCode(e: FormEvent) {
    e.preventDefault();
    if (verify === "submitting" || code.length < 6) return;
    setVerify("submitting");
    window.setTimeout(() => {
      if (code === "000000") {
        setVerify("ok");
        setStep(3);
      } else {
        setVerify("bad");
      }
    }, 700);
  }

  function downloadCodes() {
    const blob = new Blob(
      ["Slix two-factor recovery codes — one time use each\n\n", RECOVERY_CODES.join("\n"), "\n"],
      { type: "text/plain" }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "slix-recovery-codes.txt";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <ol className="flex flex-wrap gap-x-6 gap-y-2">
        <StepShard n={1} label="Scan or copy the key" done={step > 1} />
        <StepShard n={2} label="Confirm a live code" done={step > 2} />
        <StepShard n={3} label="Store recovery codes" done={step > 3} />
        <StepShard n={4} label="Finish" done={enabled} />
      </ol>

      {enabled && (
        <div className="rounded-tile-md border border-line bg-card-muted p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-ink">Two-factor authentication</p>
            <Badge tone="ok">Active</Badge>
          </div>
          <p role="status" className="mt-1.5 text-2xs leading-relaxed text-ink-soft">
            {"Enabled just now — future sign-ins from this account ask for the rotating 6-digit code. Recovery codes cover you when the phone is not."}
          </p>
        </div>
      )}

      {/* Step 1 — QR + manual key */}
      <section aria-labelledby="au-tfa-step1" className="rounded-tile-md border border-line bg-card-muted p-4 md:p-5">
        <p id="au-tfa-step1" className="tnum text-2xs font-bold tracking-widest text-ink-faint uppercase">
          Step 1 · Add the account
        </p>
        <div className="mt-3 flex flex-col items-start gap-5 sm:flex-row sm:items-center">
          {qr}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-ink">Scan with your authenticator app</p>
            <p className="mt-1 text-2xs leading-relaxed text-ink-soft">
              {"Camera blocked or scanning failed? Type this manual key instead — apps like Google Authenticator accept it under \"Enter setup key\"."}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <code className="font-mono text-sm font-semibold tracking-wide text-ink">{TOTP_SECRET}</code>
              <button
                type="button"
                onClick={copySecret}
                aria-label="Copy the manual key to the clipboard"
                className={buttonClass("secondary", "sm")}
              >
                {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
                {copied ? "Copied" : "Copy key"}
              </button>
            </div>
            <p role="status" aria-live="polite" className="mt-1.5 text-2xs text-ink-faint">
              {copied ? "Manual key on your clipboard." : "Key is shown in plain text — never photograph it or send it in chat."}
            </p>
          </div>
        </div>
      </section>

      {/* Step 2 — confirm code */}
      <form noValidate onSubmit={verifyCode} className="rounded-tile-md border border-line bg-card-muted p-4 md:p-5">
        <p className="tnum text-2xs font-bold tracking-widest text-ink-faint uppercase">
          Step 2 · Confirm it worked
          {verify === "ok" && (
            <span className="ml-2 rounded-pill bg-ok-soft px-2 py-0.5 text-2xs font-semibold text-ok normal-case">
              Verified
            </span>
          )}
        </p>
        {verify === "bad" && (
          <AuAlert tone="danger" title="That code did not match" className="mt-3">
            {"Codes rotate every 30 seconds and accept only what your app shows right now. Re-type it or wait for the next rotation."}
          </AuAlert>
        )}
        <div className="mt-3 flex flex-col items-start gap-3">
          <AuCodeInput
            value={code}
            onChange={(v) => {
              setCode(v);
              if (verify === "bad") setVerify("idle");
            }}
            invalid={verify === "bad"}
            describedBy="au-tfa-code-help"
            disabled={verify === "submitting" || verify === "ok"}
          />
          <p id="au-tfa-code-help" className="text-2xs text-ink-faint">
            {"Demo: enter 000000 to verify. Anything else fails exactly like a stale code."}
          </p>
        </div>
        <button
          type="submit"
          disabled={verify === "submitting" || code.length < 6}
          aria-busy={verify === "submitting" || undefined}
          className={`${buttonClass("primary", "md")} mt-4`}
        >
          {verify === "submitting" && (
            <span
              aria-hidden
              className="size-4 animate-spin rounded-pill border-2 border-current border-t-transparent"
            />
          )}
          {verify === "submitting" ? "Verifying…" : "Verify and continue"}
        </button>
      </form>

      {/* Step 3 — recovery codes */}
      <section aria-labelledby="au-tfa-step3" className="rounded-tile-md border border-line bg-card-muted p-4 md:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p id="au-tfa-step3" className="tnum text-2xs font-bold tracking-widest text-ink-faint uppercase">
            Step 3 · Ten one-time recovery codes
          </p>
          <div className="flex gap-2">
            <button type="button" onClick={downloadCodes} className={buttonClass("secondary", "sm")}>
              Download .txt
            </button>
            <button type="button" onClick={() => window.print()} className={buttonClass("secondary", "sm")}>
              Print
            </button>
          </div>
        </div>
        <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 font-mono text-xs font-semibold text-ink sm:grid-cols-2 md:grid-cols-2">
          {RECOVERY_CODES.map((c) => (
            <li key={c} className="tnum">
              {c}
            </li>
          ))}
        </ul>
        <label className="mt-4 flex cursor-pointer select-none items-center gap-2.5 text-sm text-ink-soft">
          <input
            type="checkbox"
            checked={saved}
            onChange={(e) => setSaved(e.target.checked)}
            className="size-5 shrink-0 cursor-pointer accent-accent"
          />
          I stored these somewhere safe — password manager or printed paper, never a screenshot.
        </label>
        <button
          type="button"
          onClick={() => setEnabled(true)}
          disabled={!saved}
          className={`${buttonClass("primary", "md")} mt-4`}
        >
          Finish and enable 2FA
        </button>
        {!saved && (
          <p className="mt-1.5 text-2xs text-ink-faint">
            {"Enable unlocks after you confirm the codes are stored — there is no second display."}
          </p>
        )}
      </section>
    </div>
  );
}
