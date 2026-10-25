"use client";

import { useEffect, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ShieldCheck, Clock } from "@/components/icon";

/* AcAuthLogin — PAGE-083 interactive shell: hardened gateway form.
   No social logins, no remember-me cookies; failures show ONE shared
   error tile (no username/pw enumeration) and 3 consecutive failures
   trip a 30 s rate-limit cooldown previewed by draining pips.          */

type Phase = "idle" | "checking" | "failed" | "cooldown";

const COOLDOWN_S = 30;
const COOLDOWN_PIPS = 6;

function strengthOf(pw: string): number {
  if (pw.length === 0) return 0;
  let score = 1;
  if (pw.length >= 12) score += 1;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score += 1;
  if (/\d/.test(pw) && /[^\w\s]/.test(pw)) score += 1;
  return Math.min(4, score);
}

const STRENGTH_COPY = [
  { label: "Too short", body: "Perimeter policy asks for 12+ characters with mixed classes." },
  { label: "Weak", body: "Add length and a symbol — breaches crack short passwords in seconds." },
  { label: "Fair", body: "Solid shape; push past 12 characters for perimeter-grade entropy." },
  { label: "Strong", body: "Good. Rotations are enforced every 90 days — see credential rotation." },
  { label: "Perimeter-grade", body: "Hashed with argon2id (m=64 MiB) at rest; Slix can never read it." },
];

export function AcAuthLogin() {
  const [org, setOrg] = useState("slix-ops.internal");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [attempts, setAttempts] = useState(0);
  const [cooldownLeft, setCooldownLeft] = useState(0);

  const score = useMemo(() => strengthOf(pw), [pw]);

  useEffect(() => {
    if (cooldownLeft <= 0) return;
    const t = setInterval(() => {
      setCooldownLeft((s) => Math.max(0, s - 1));
      if (cooldownLeft === 1) setPhase("idle"); // last tick also reopens the form
    }, 1000);
    return () => clearInterval(t);
  }, [cooldownLeft]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (phase === "cooldown" || phase === "checking") return;
    setPhase("checking");
    // Demo gateway: every attempt is rejected without distinguishing
    // unknown-user vs wrong-password (zero-trust, no enumeration).
    window.setTimeout(() => {
      setAttempts((a) => a + 1);
      if (attempts + 1 >= 3) {
        setCooldownLeft(COOLDOWN_S);
        setPhase("cooldown");
      } else {
        setPhase("failed");
      }
    }, 800);
  }

  const copy = STRENGTH_COPY[score];

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <div>
        <h1 className="font-display text-xl font-bold tracking-tight text-ink md:text-2xl">
          Admin perimeter sign-in
        </h1>
        <p className="mt-1 text-sm text-ink-soft">
          Customer accounts never pass through this gateway. IP and device fingerprint are logged
          with every attempt.
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="ac-org" className="text-sm font-medium text-ink-soft">
          Organization domain
        </label>
        <select
          id="ac-org"
          value={org}
          onChange={(e) => setOrg(e.target.value)}
          className="h-12 cursor-pointer rounded-tile-md border border-line bg-card px-4 text-ink"
        >
          <option value="slix-ops.internal">slix-ops.internal — platform team</option>
          <option value="trust-svc.internal">trust-svc.internal — risk &amp; compliance</option>
        </select>
      </div>

      <Input
        id="ac-email"
        type="email"
        label="Corporate email"
        placeholder="you@slix-ops.internal"
        autoComplete="username"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <div>
        <Input
          id="ac-pw"
          type="password"
          label="High-entropy password"
          placeholder="12+ characters, mixed classes"
          autoComplete="current-password"
          required
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          error={phase === "failed" || phase === "cooldown" ? "Sign-in attempt rejected." : undefined}
        />
        <div className="mt-2 flex gap-1" aria-hidden>
          {[1, 2, 3, 4].map((seg) => (
            <span
              key={seg}
              className={`h-1.5 flex-1 rounded-pill transition-colors duration-150 ${
                score >= seg ? (score >= 4 ? "bg-ok" : score >= 3 ? "bg-accent" : "bg-warn") : "bg-line"
              }`}
            />
          ))}
        </div>
        <p className="mt-1.5 text-2xs text-ink-faint">
          <span className="font-semibold text-ink-soft">{copy.label}.</span> {copy.body}
        </p>
      </div>

      {phase === "failed" && (
        <div
          role="alert"
          className="rounded-tile-md border border-danger/40 bg-danger-soft px-4 py-3 text-xs text-danger"
        >
          This sign-in attempt was rejected and logged with its device fingerprint. The reason is
          intentionally not shown. Contact your security owner if you expected access — new keys go
          through enrollment, not this form.
        </div>
      )}

      {phase === "cooldown" && (
        <div
          role="alert"
          className="rounded-tile-md border border-warn/40 bg-warn-soft px-4 py-3"
        >
          <p className="flex items-center gap-1.5 text-xs font-semibold text-warn">
            <Clock className="size-3.5" aria-hidden /> Sign-in locked — wait {cooldownLeft}s
          </p>
          <div className="mt-2 flex gap-1" aria-hidden>
            {Array.from({ length: COOLDOWN_PIPS }).map((_, i) => (
              <span
                key={i}
                className={`h-1.5 flex-1 rounded-pill transition-opacity duration-150 ${
                  (i + 1) * (COOLDOWN_S / COOLDOWN_PIPS) <= cooldownLeft ? "bg-warn" : "bg-line"
                }`}
              />
            ))}
          </div>
          <p className="mt-1.5 text-2xs text-ink-faint">
            Rate limiter holds for {COOLDOWN_S}s per device fingerprint. Repeated lockouts page the
            security on-call.
          </p>
        </div>
      )}

      <Button type="submit" variant="accent" size="lg" loading={phase === "checking"} disabled={phase === "cooldown" || phase === "checking"} className="w-full">
        Attempt sign-in
      </Button>

      <label className="flex items-start gap-2 text-xs text-ink-soft">
        <input type="checkbox" checked disabled readOnly className="mt-0.5 size-4 accent-[var(--accent)]" />
        <span>
          Session ends when the browser closes — persistent <em>remember me</em> cookies are banned
          on the perimeter.
        </span>
      </label>

      <p className="flex items-start gap-2 border-t border-line pt-4 text-2xs text-ink-faint">
        <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-ok" aria-hidden />
        Signature only: passwords alone never unlock the console — the next step is your hardware
        security key.
      </p>
    </form>
  );
}
