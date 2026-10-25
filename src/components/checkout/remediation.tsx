"use client";

import { useState } from "react";
import Link from "next/link";
import { Wallet, Refresh, User, ShieldCheck, ArrowRight, Gamepad } from "@/components/icon";
import { Tile } from "@/components/ui/tile";
import { Input } from "@/components/ui/input";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatUSD } from "@/components/ui/price";

/* ChRemediationPanel — self-service failure resolution (huge_plan PAGE-040).
   Four options: retry via alternate supplier route, correct player/server,
   convert to store wallet credit, instant automated gateway refund.        */

type Action = "retry" | "fix-id" | "wallet" | "refund" | null;

const OPTIONS = [
  {
    id: "retry" as const,
    icon: (cls: string) => <Refresh className={cls} />,
    t: "Retry delivery now via alternate route",
    x: "Re-dispatch through Smile.One backup → UniPin → Codashop, same item.",
  },
  {
    id: "fix-id" as const,
    icon: (cls: string) => <User className={cls} />,
    t: "Correct Player ID / Server",
    x: "Fix the ID or server region, then re-verify and dispatch again.",
  },
  {
    id: "wallet" as const,
    icon: (cls: string) => <Wallet className={cls} />,
    t: "Convert purchase to instant Store Wallet credit",
    x: "Full amount lands as usable Slix balance within seconds.",
  },
  {
    id: "refund" as const,
    icon: (cls: string) => <ShieldCheck className={cls} />,
    t: "Request immediate automated gateway refund",
    x: "Money returns to the original method automatically.",
  },
] as const;

export function ChRemediationPanel({
  orderNumber,
  amountCents,
  playerId,
}: {
  orderNumber: string;
  amountCents: number;
  playerId: string;
}) {
  const [action, setAction] = useState<Action>(null);
  const [pending, setPending] = useState(false);
  const [fixedId, setFixedId] = useState(playerId);
  const [resolved, setResolved] = useState<string | null>(null);

  const run = (id: Exclude<Action, null>) => {
    setPending(true);
    setTimeout(() => {
      setPending(false);
      if (id === "retry") setResolved(`Alternate route accepted — re-checking dispatch for ${orderNumber}.`);
      if (id === "wallet") setResolved(`${formatUSD(amountCents, { compact: true })} credited to your Store Wallet (demo).`);
      if (id === "refund") setResolved(`Refund of ${formatUSD(amountCents, { compact: true })} queued to the original method (demo).`);
      if (id === "fix-id") setResolved(`Player ID ${fixedId} verified — re-verification passed (demo).`);
    }, 900);
  };

  return (
    <div className="space-y-3">
      <div className="rounded-tile bg-danger-soft p-5 shadow-tile">
        <p className="text-2xs font-semibold tracking-widest text-danger uppercase">Why it failed</p>
        <p className="mt-1 font-display text-lg font-bold leading-snug text-ink">
          PUBG servers in your region are currently undergoing maintenance, so the supplier
          could not complete the dispatch.
        </p>
        <p className="mt-1.5 text-sm text-ink-soft">
          Nothing was lost: your payment is held and this item is refundable in full until
          resolved. Incident ref: <span className="font-mono">SUP-7{orderNumber.slice(-4)}</span>.
        </p>
      </div>

      <Tile tint="card" className="p-5">
        <h2 className="mb-1 font-display text-lg font-bold text-ink">Instant fallback options</h2>
        <p className="mb-4 text-sm text-ink-soft">Pick one — the other options stay available.</p>

        <div role="radiogroup" aria-label="Remediation options" className="grid gap-2 sm:grid-cols-2">
          {OPTIONS.map((o) => {
            const active = action === o.id;
            return (
              <label
                key={o.id}
                className={`flex cursor-pointer items-start gap-3 rounded-tile-md border p-4 transition-all duration-150 ease-expo ${
                  active ? "border-accent bg-accent-soft shadow-tile" : "border-line bg-card-muted hover:border-ink-soft"
                }`}
              >
                <input
                  type="radio"
                  name="remediation"
                  value={o.id}
                  checked={active}
                  onChange={() => setAction(o.id)}
                  className="peer sr-only"
                />
                <span
                  aria-hidden
                  className={`flex size-10 shrink-0 items-center justify-center rounded-tile-md bg-card ${active ? "text-accent" : "text-ink-soft"}`}
                >
                  {o.icon("size-5")}
                </span>
                <span>
                  <span className="block text-sm font-semibold text-ink">{o.t}</span>
                  <span className="block text-2xs text-ink-faint">{o.x}</span>
                </span>
              </label>
            );
          })}
        </div>

        {action === "fix-id" && (
          <div className="mt-4 max-w-sm">
            <Input
              id="remediation-player-id"
              label="Corrected player ID"
              defaultValue={playerId}
              onChange={(e) => setFixedId(e.target.value.trim())}
              className="tnum h-12 font-mono"
            />
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-3">
          {action && (
            <button
              type="button"
              onClick={() => run(action)}
              disabled={pending}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-pill bg-ink px-6 text-sm font-medium text-canvas transition-all duration-150 ease-expo hover:bg-ink/85 active:scale-[0.98] disabled:opacity-45"
            >
              {pending && (
                <span aria-hidden className="size-4 animate-spin rounded-pill border-2 border-current border-t-transparent" />
              )}
              {action === "retry" && "Retry via alternate route"}
              {action === "fix-id" && "Re-verify & dispatch"}
              {action === "wallet" && "Convert to wallet credit"}
              {action === "refund" && "Request automated refund"}
            </button>
          )}
          {!action && (
            <p className="text-2xs text-ink-faint">No action taken yet — your items stay held in escrow.</p>
          )}
          <ButtonLink href="/support" variant="secondary" size="md">
            Contact support for this order
          </ButtonLink>
        </div>
      </Tile>

      {resolved && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-tile bg-ok-soft p-4 shadow-tile">
          <p role="status" className="flex items-center gap-2 text-sm font-semibold text-ok">
            <Gamepad className="size-4" aria-hidden />
            {resolved}
          </p>
          <Badge tone="ok">Demo flow</Badge>
        </div>
      )}

      <Tile tint="sand" className="flex flex-wrap items-center justify-between gap-3 p-4">
        <p className="text-sm text-ink-soft">Want to watch dispatch again after a retry?</p>
        <Link
          href={`/orders/${orderNumber}/status`}
          className="group inline-flex cursor-pointer items-center gap-1 text-sm font-semibold text-accent"
        >
          Go to live fulfillment tracker
          <ArrowRight className="size-4 transition-transform duration-150 ease-expo group-hover:translate-x-0.5" aria-hidden />
        </Link>
      </Tile>
    </div>
  );
}
