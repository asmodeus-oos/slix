"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ShieldCheck, Zap, Refresh, Bell } from "@/components/icon";
import { Tile } from "@/components/ui/tile";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

/* ChProcessingTimeline — 3DS2 / crypto processing interstitial
   (huge_plan PAGE-037). 5 stages tick every ~1.2s; with
   prefers-reduced-motion the sequence completes instantly. On finish
   it redirects to the live fulfillment HUD for a fresh demo order.       */

const STAGES = [
  { id: "gateway", label: "Contacting gateway", detail: "Stripe is authorizing your card" },
  { id: "3ds", label: "3D Secure 2.0", detail: "Issuing a bank challenge if required" },
  { id: "settle", label: "Settlement & webhook", detail: "Waiting for the paid confirmation" },
  { id: "allocate", label: "Supplier allocation", detail: "Reserving stock from Smile.One" },
  { id: "dispatch", label: "Dispatch initiated", detail: "Fulfillment worker kicks off" },
] as const;

const TICK_MS = 1200;

function makeOrderNumber(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789";
  let suffix = "";
  for (let i = 0; i < 6; i++) suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  return `SLX-${suffix}`;
}

export function ChProcessingTimeline({ express = false }: { express?: boolean }) {
  const router = useRouter();
  const [stage, setStage] = useState(0); // 0..5, 5 = all done
  const orderRef = useRef<string>("");

  useEffect(() => {
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduce) {
      /* Reduced motion: land the stage synchronously next frame so the
         first paint still matches the animated start state (no hydration
         mismatch, no setState directly inside the effect). */
      const r = window.setTimeout(() => setStage(STAGES.length), 0);
      return () => window.clearTimeout(r);
    }

    const timer = setInterval(() => {
      setStage((s) => s + 1);
    }, TICK_MS);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (stage < STAGES.length) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wait = reduce ? 0 : 1600;
    if (!orderRef.current) orderRef.current = makeOrderNumber();
    const order = orderRef.current;
    const t = setTimeout(() => router.replace(`/orders/${order}/status?just_paid=1`), wait);
    return () => clearTimeout(t);
  }, [stage, router]);

  const done = stage >= STAGES.length;

  return (
    <Tile tint="card" className="p-6 md:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            aria-hidden
            className={`flex size-11 shrink-0 items-center justify-center rounded-tile-md bg-warn-soft ${done ? "bg-ok-soft" : ""}`}
          >
            {done ? (
              <ShieldCheck className="size-5 text-ok" />
            ) : (
              <Refresh className={`size-5 text-warn ${stage % 2 === 1 ? "rotate-180" : ""} transition-transform duration-500 ease-expo`} />
            )}
          </span>
          <div>
            {express && (
              <p className="text-2xs font-semibold tracking-widest text-ink-faint uppercase">
                Express checkout
              </p>
            )}
            <h2 className="font-display text-xl font-bold text-ink">
              {done ? "Payment confirmed" : "Securing your payment"}
            </h2>
          </div>
        </div>
        <Badge tone={done ? "ok" : "accent"}>
          {done ? "3DS2 passed" : `Stage ${Math.min(stage + 1, STAGES.length)} of ${STAGES.length}`}
        </Badge>
      </div>

      {done ? (
        <p role="status" className="mb-6 flex items-center gap-2 rounded-tile-md bg-ok-soft px-4 py-3 text-sm font-semibold text-ok">
          <Zap className="size-4" aria-hidden />
          Approved — opening your live fulfillment tracker…
        </p>
      ) : (
        <p role="status" aria-live="polite" className="mb-6 text-sm font-medium text-warn">
          Do not refresh or close this window — the order is mid-flight.
        </p>
      )}

      {/* HUD pipeline */}
      <ol className="space-y-1.5">
        {STAGES.map((s, i) => {
          const state = stage > i ? "done" : stage === i ? "active" : "todo";
          return (
            <li
              key={s.id}
              aria-current={state === "active" ? "step" : undefined}
              className={`flex items-center gap-3 rounded-tile-md px-3.5 py-3 transition-colors duration-200 ease-expo ${
                state === "done"
                  ? "bg-ok-soft text-ok"
                  : state === "active"
                    ? "bg-accent-soft text-accent"
                    : "text-ink-faint"
              }`}
            >
              <span
                aria-hidden
                className={`flex size-8 shrink-0 items-center justify-center rounded-pill border-2 ${
                  state === "done"
                    ? "border-current bg-transparent"
                    : state === "active"
                      ? "border-current bg-transparent"
                      : "border-dashed border-line bg-transparent"
                }`}
              >
                {state === "done" ? (
                  <Check className="size-4" aria-hidden />
                ) : state === "active" ? (
                  <span className="tnum block size-3 rounded-pill bg-current" />
                ) : (
                  <span className="tnum block size-3" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="tnum flex items-center gap-2 text-sm font-semibold">
                  0{i + 1} · <span className={state === "todo" ? "text-ink-faint" : ""}>{s.label}</span>
                </span>
                <span className={`block text-2xs ${state === "todo" ? "text-ink-faint" : "opacity-80"}`}>
                  {s.detail}
                </span>
              </span>
              <span className="tnum font-mono text-2xs">
                {state === "done" ? "✓ done" : state === "active" ? "running" : "queued"}
              </span>
            </li>
          );
        })}
      </ol>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <p className="flex items-center gap-1.5 text-2xs text-ink-faint">
          <Bell className="size-3.5" aria-hidden />
          Live listener attached — we push the result the moment the gateway webhook lands.
        </p>
        <ButtonLink href="/checkout" variant="secondary" size="sm">
          Back to checkout
        </ButtonLink>
      </div>
    </Tile>
  );
}
