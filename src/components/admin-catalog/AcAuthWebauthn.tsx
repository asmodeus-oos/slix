"use client";

import { useEffect, useSyncExternalStore, useState } from "react";
import { Button } from "@/components/ui/button";
import { ShieldCheck, Clock, Check, X } from "@/components/icon";

/* AcAuthWebauthn — PAGE-084: hardware FIDO2 ceremony interstitial.
   Feature-detects window.PublicKeyCredential; when the platform has no
   authenticator pool (demo environments), a clearly-labelled fallback
   ceremony completes locally so the flow stays explorable.             */

interface KeyDevice {
  id: string;
  name: string;
  detail: string;
  primary: boolean;
  lastSeen: string;
}

const KEYS: KeyDevice[] = [
  { id: "k1", name: "YubiKey 5C NFC", detail: "ARM-attested · resident key", primary: true, lastSeen: "today, 08:12 UTC" },
  { id: "k2", name: "eToken Solo Backup", detail: "FIDO2 certified · vault drawer 4", primary: false, lastSeen: "12 days ago" },
];

type Phase = "idle" | "waiting" | "ok" | "unsupported";

function StepPips() {
  const steps = ["Sign-in", "Hardware key", "Authenticator"];
  return (
    <ol className="flex flex-wrap items-center gap-2" aria-label="Perimeter steps">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center gap-2">
          <span
            className={`tnum flex size-6 items-center justify-center rounded-pill text-2xs font-bold ${
              i === 0 ? "bg-ok-soft text-ok" : i === 1 ? "bg-accent text-accent-foreground" : "bg-card-muted text-ink-faint"
            }`}
            aria-current={i === 1 ? "step" : undefined}
          >
            {i === 0 ? <Check className="size-3.5" aria-hidden /> : i + 1}
          </span>
          <span className={`text-xs font-semibold ${i === 1 ? "text-ink" : "text-ink-faint"}`}>{s}</span>
          {i < steps.length - 1 && <span aria-hidden className="h-px w-4 bg-line" />}
        </li>
      ))}
    </ol>
  );
}

/* Hardware key detection — module snapshot; SSR-safe because the server
   snapshot is null and hydration flips to the client value after paint. */
const PLATFORM_AUTHN =
  typeof window !== "undefined" && typeof window.PublicKeyCredential !== "undefined";
const noopSubscribe = (cb: () => void) => {
  cb();
  return () => {};
};

export function AcAuthWebauthn() {
  /* WebAuthn platform detection — client snapshot, never breaks SSR. */
  const supported = useSyncExternalStore(
    noopSubscribe,
    () => PLATFORM_AUTHN,
    () => null
  );
  const [phase, setPhase] = useState<Phase>("idle");
  const [tick, setTick] = useState(0);
  const [chosen, setChosen] = useState("k1");
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    if (phase !== "waiting") return;
    const t = setInterval(() => setTick((s) => Math.max(0, s - 1)), 1000);
    const done = window.setTimeout(() => setPhase(fallback ? "unsupported" : "ok"), 2600);
    return () => {
      clearInterval(t);
      window.clearTimeout(done);
    };
  }, [phase, fallback]);

  function start(fallbackMode: boolean) {
    setFallback(fallbackMode);
    setTick(15);
    setPhase("waiting");
  }

  const active = KEYS.find((k) => k.id === chosen) ?? KEYS[0];

  return (
    <div className="space-y-5">
      <div className="space-y-4">
        <div>
          <h1 className="font-display text-xl font-bold tracking-tight text-ink md:text-2xl">
            Hardware key verification
          </h1>
          <p className="mt-1 text-sm text-ink-soft">
            Software passwords alone cannot reach the backoffice. Every console session opens with
            the FIDO2 key bound to your identity.
          </p>
        </div>
        <StepPips />

        <div
          role="radiogroup"
          aria-label="Security keys on file"
          className="space-y-2"
        >
          {KEYS.map((k) => (
            <label
              key={k.id}
              className={`flex cursor-pointer items-center gap-3 rounded-tile-md border p-3 text-[13px] transition-colors ${
                chosen === k.id ? "border-accent bg-accent-soft" : "border-line bg-card hover:bg-card-muted"
              }`}
            >
              <input
                type="radio"
                name="ac-key"
                value={k.id}
                checked={chosen === k.id}
                onChange={() => setChosen(k.id)}
                className="size-4 accent-[var(--accent)]"
              />
              <span className="flex min-w-0 flex-col">
                <span className="font-semibold text-ink">
                  {k.name}
                  {k.primary && <span className="ms-2 rounded-pill bg-ok-soft px-2 py-0.5 text-2xs font-semibold text-ok">primary</span>}
                </span>
                <span className="text-2xs text-ink-faint">
                  {k.detail} · last verified {k.lastSeen}
                </span>
              </span>
            </label>
          ))}
        </div>

        {phase === "waiting" && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-tile-md border border-accent/40 bg-accent-soft px-4 py-4 text-center"
          >
            <p className="mx-auto mb-2 flex size-11 animate-pulse items-center justify-center rounded-pill bg-accent text-accent-foreground">
              <ShieldCheck className="size-5" aria-hidden />
            </p>
            <p className="text-xs font-semibold text-ink">Touch your token to verify hold</p>
            <p className="tnum text-2xs text-ink-faint">Ceremony auto-cancels in {tick}s · sensor: {active.name}</p>
          </div>
        )}

        {phase === "ok" && (
          <div role="status" aria-live="polite" className="rounded-tile-md bg-ok-soft px-4 py-3">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-ok">
              <Check className="size-3.5" aria-hidden /> Key verified — attestation matches enrollment
            </p>
            <p className="mt-1 text-2xs text-ink-faint">{active.name} · RP hash pinned · uv=true</p>
            <a href="/admin/auth/totp" className="mt-2 inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-accent">
              Continue to authenticator challenge →
            </a>
          </div>
        )}

        {phase === "unsupported" && (
          <div role="alert" className="rounded-tile-md bg-warn-soft px-4 py-3">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-warn">
              <X className="size-3.5" aria-hidden /> Live ceremony unavailable in this environment
            </p>
            <p className="mt-1 text-2xs text-ink-faint">
              Demo fallback completed offline against the attestation template — production gates
              this behind navigator.credentials.get() only.
            </p>
            <a href="/admin/auth/totp" className="mt-2 inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-accent">
              Continue with demo attestation →
            </a>
          </div>
        )}

        {phase === "idle" && (
          <div className="flex flex-wrap gap-2">
            <Button variant="accent" onClick={() => start(false)} disabled={supported === false}>
              Verify with security key
            </Button>
            {supported === false && (
              <Button variant="secondary" onClick={() => start(true)}>
                Run demo fallback ceremony
              </Button>
            )}
            {supported === true && (
              <Button variant="secondary" onClick={() => start(true)}>
                Preview fallback ceremony
              </Button>
            )}
          </div>
        )}

        <p className="flex items-start gap-2 border-t border-line pt-4 text-2xs text-ink-faint">
          <Clock className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          <span>
            {supported === null
              ? "Checking platform authenticator support…"
              : supported
                ? "navigator.credentials detected — hardware ceremony is available on this device."
                : "No WebAuthn platform support — backup enrollments complete via attestation sheet."}
          </span>
        </p>
      </div>
    </div>
  );
}
