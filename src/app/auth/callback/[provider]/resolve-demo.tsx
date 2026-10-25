"use client";

import { useEffect, useState } from "react";
import { ButtonLink } from "@/components/ui/button";
import { AuAlert } from "@/components/auth/alert";

/* Callback resolver — the demo state machine: two CSS ping rings spin
   under the h1 while a fake exchange runs, then either the success
   panel (default) or the failure panel appears.                        */

export function AuCallbackResolver({ provider, intent }: { provider: string; intent?: string }) {
  const [phase, setPhase] = useState<"loading" | "ok">("loading");

  useEffect(() => {
    const t = window.setTimeout(() => setPhase("ok"), 1900);
    return () => window.clearTimeout(t);
  }, []);

  if (phase === "loading") {
    return (
      <div role="status" aria-live="polite" className="flex flex-col items-start gap-5">
        <span aria-hidden className="relative inline-flex size-12">
          <span className="absolute inset-0 animate-ping rounded-pill bg-accent opacity-30" />
          <span className="absolute inset-1.5 animate-ping rounded-pill bg-accent opacity-50" />
          <span className="absolute inset-3.5 rounded-pill bg-accent" />
        </span>
        <p className="text-sm font-medium text-ink-soft">
          {"Exchanging the handshake with "}
          {provider}
          {" — do not leave this page."}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <AuAlert tone="ok" title={`${provider} sign-in succeeded`}>
        {"State token validated, CSRF check passed and the account session was minted — the demo stops short of storing a real session."}
      </AuAlert>
      {intent && intent.startsWith("/") && (
        <div className="flex flex-col gap-3">
          <p className="text-sm leading-relaxed text-ink-soft">
            <span className="font-semibold text-ink">Deep-link kept safe:</span> you were heading to{" "}
            <code className="tnum rounded-tile-md bg-card-muted px-1.5 py-0.5 font-mono text-xs">{intent}</code> —
            the sign-in did not lose it.
          </p>
          <ButtonLink href={intent} size="sm">
            Continue where you left off
          </ButtonLink>
        </div>
      )}
      <ButtonLink
        href={intent && intent.startsWith("/") ? "/account" : "/account"}
        variant={intent && intent.startsWith("/") ? "secondary" : "primary"}
        size="sm"
      >
        Go to your account
      </ButtonLink>
    </div>
  );
}
