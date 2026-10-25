/* PAGE-038 done — /orders/[orderNumber]/status */

import { Suspense } from "react";
import {
  Check,
  User,
  Truck,
  Gamepad,
  Zap,
  Bell,
  Globe,
  ArrowRight,
} from "@/components/icon";
import { Tile } from "@/components/ui/tile";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { StatusPill } from "@/components/ui/status-pill";
import { SectionHeader } from "@/components/ui/section";
import { formatUSD } from "@/components/ui/price";
import {
  orderStage,
  orderNickname,
  orderPlayerId,
  orderAmountCents,
  STAGE_OFFSET_SECONDS,
} from "@/components/checkout/derive";
import { ChLiveHint } from "@/components/checkout/live-hint";

export const metadata = { title: "Order status" };

/* Live fulfillment HUD (huge_plan PAGE-038).
   Demo derivations come from the order number itself so the page is
   deterministic; order numbers are per-customer tokens rendered on
   demand behind a Suspense shell (Cache Components rules).           */

const DEMO_ANCHOR_MS = Date.UTC(2026, 9, 25, 10, 0, 0);
const STAGES = ["pending", "paid", "delivering", "delivered"] as const;

const STEPS = [
  { label: "Payment confirmed", detail: "Gateway webhook received", icon: Check },
  { label: "Player ID re-verified", detail: "Nickname matched against catalogue", icon: User },
  { label: "Supplier API injected", detail: "Smile.One → secure vault → delivery", icon: Truck },
  { label: "Delivery complete", detail: "Top-up live on the account", icon: Gamepad },
] as const;

const timeFmt = new Intl.DateTimeFormat("en-US", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
  timeZone: "UTC",
});
const dateFmt = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });

export default function OrderStatusPage(props: PageProps<"/orders/[orderNumber]/status">) {
  return (
    <Suspense
      fallback={
        <div className="w-full min-h-96 rounded-tile bg-card-muted px-4 py-10" aria-hidden />
      }
    >
      <OrderStatusBody params={props.params} />
    </Suspense>
  );
}

async function OrderStatusBody({ params }: { params: PageProps<"/orders/[orderNumber]/status">["params"] }) {
  const { orderNumber } = await params;
  const stage = orderStage(orderNumber);
  const nick = orderNickname(orderNumber);
  const playerId = orderPlayerId(orderNumber);
  const amountCents = orderAmountCents(orderNumber);
  const delivered = stage === 3;

  const etaSeconds = delivered ? 0 : STAGE_OFFSET_SECONDS[3] - STAGE_OFFSET_SECONDS[stage];
  const orderedAt = DEMO_ANCHOR_MS;
  const stageTime = (i: number) =>
    timeFmt.format(new Date(orderedAt + STAGE_OFFSET_SECONDS[i] * 1_000)) + " UTC";

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-10 pt-6 md:pt-10">
      <h1 className="font-display text-3xl font-bold tracking-tight text-ink md:text-4xl">
        Order <span className="font-mono tnum">{orderNumber}</span>
      </h1>
      <p className="mt-1 max-w-xl text-base text-ink-soft">
        Live fulfillment tracker — the status below refreshes as the supplier chain advances.
      </p>

      <div className="mt-6 grid gap-3 md:gap-4 lg:grid-cols-12">
        {/* Stepper */}
        <Tile tint="card" className="p-6 lg:col-span-7">
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <StatusPill status={STAGES[stage]} />
            <Badge tone={delivered ? "ok" : "neutral"}>
              <Zap className="size-3.5" aria-hidden />
              {delivered ? "Fulfilled in 14.2s" : `ETA ~${etaSeconds}s`}
            </Badge>
          </div>
          <ol className="space-y-0">
            {STEPS.map((step, i) => {
              const done = stage > i;
              const active = stage === i;
              return (
                <li key={step.label} className="relative flex gap-4 pb-6 last:pb-0">
                  {/* connector */}
                  {i < STEPS.length - 1 && (
                    <span
                      aria-hidden
                      className={`absolute left-4 top-9 h-[calc(100%-2.25rem)] w-px ${
                        done ? "bg-ok" : "bg-line"
                      }`}
                    />
                  )}
                  <span
                    aria-hidden
                    className={`relative z-10 flex size-8 shrink-0 items-center justify-center rounded-tile-md ${
                      done || active ? (done ? "bg-ok text-card" : "bg-accent text-card") : "bg-card-muted text-ink-faint"
                    }`}
                  >
                    {active && (
                      <span
                        className="motion-safe:animate-ping absolute left-1/2 top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-card opacity-60"
                      />
                    )}
                    <step.icon className="relative size-4" />
                  </span>
                  <div className="min-w-0 flex-1 pt-0.5">
                    <p
                      className={`text-sm font-semibold ${
                        done || active ? "text-ink" : "text-ink-faint"
                      }`}
                    >
                      {step.label}
                      {active && <span className="ml-2 text-warn">· in progress…</span>}
                    </p>
                    <p className="text-sm text-ink-soft">{step.detail}</p>
                    {(done || active) && (
                      <p className="tnum font-mono text-2xs text-ink-faint">
                        {stageTime(i)}
                      </p>
                    )}
                  </div>
                  {done && <Check className="mt-0.5 size-4 shrink-0 text-ok" aria-hidden />}
                </li>
              );
            })}
          </ol>
        </Tile>

        {/* Rail */}
        <div className="space-y-3 lg:col-span-5">
          <Tile tint="sand" className="p-5">
            <SectionHeader eyebrow="Order" title="Details" className="mb-2" />
            <dl className="tnum space-y-1.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-soft">Ordered</dt>
                <dd className="font-medium text-ink">{dateFmt.format(new Date(orderedAt))}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-soft">Recipient</dt>
                <dd className="font-medium text-ink">{nick}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-soft">Player ID</dt>
                <dd className="font-mono font-medium text-ink">{playerId}</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-1.5">
                <dt className="font-semibold text-ink">Amount</dt>
                <dd className="font-display font-bold text-ink">
                  {formatUSD(amountCents, { compact: true })}
                </dd>
              </div>
            </dl>
          </Tile>

          <Tile tint={delivered ? "sage" : "butter"} className="p-5">
            <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink">
              {delivered ? (
                <>
                  <Gamepad className="size-4 text-ok" aria-hidden /> Live delivery telemetry
                </>
              ) : (
                <>
                  <Zap className="size-4 text-accent" aria-hidden /> Current ETA
                </>
              )}
            </p>
            <p className="tnum font-mono text-sm text-ink-soft">
              {delivered
                ? `Delivered to ${nick} in 14.2 seconds`
                : `Dispatch expected in ~${etaSeconds} seconds`}
            </p>
            {delivered ? (
              <ButtonLink
                href={`/orders/${orderNumber}/reveal-keys`}
                size="md"
                className="mt-4 w-full"
              >
                Open the reveal chamber
                <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
            ) : (
              <div className="mt-3 flex items-start gap-2 text-sm text-ink-soft">
                <Bell className="mt-0.5 size-3.5 text-warn" aria-hidden />
                We push the moment codes reach the secure vault — leave this page open.
              </div>
            )}
          </Tile>

          <Tile tint="card-muted" className="p-5">
            <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink">
              <Globe className="size-4 text-ink-soft" aria-hidden /> Fulfillment chain
            </p>
            <p className="text-sm text-ink-soft">
              Supplier <span className="font-semibold text-ink">Smile.One</span> → secure vault →
              personal delivery. Payment verified under PCI scope; codes AES-256 encrypted at
              rest.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <ButtonLink href="/cart" variant="secondary" size="sm">
                Recharge again
              </ButtonLink>
              <ButtonLink href={`/orders/${orderNumber}/remediation`} variant="secondary" size="sm">
                Resolve an issue
              </ButtonLink>
              <ButtonLink href="/chat" variant="secondary" size="sm">
                Contact support
              </ButtonLink>
            </div>
            <p className="mt-2 text-2xs text-ink-faint">
              Invoice PDF e-mailed after dispatch (demo) · share this page via its signed-link
              token.
            </p>
          </Tile>
        </div>
      </div>

      <ChLiveHint active={stage < 3} />
    </div>
  );
}
