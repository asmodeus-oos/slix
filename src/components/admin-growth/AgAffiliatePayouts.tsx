"use client";

import { useState } from "react";
import { AlertTriangle, Banknote, Check, X } from "@/components/icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Tile } from "@/components/ui/tile";
import type { Affiliate, PayoutRow } from "./ag-demo";
import { AFFILIATES, GAME_LABELS, PAYOUT_QUEUE, fmtCents } from "./ag-demo";

/* PAGE-147 — affiliate review, commission tiers & monthly payout approvals.
   Tier %s clamp to [1, 30]; money is cents and always tnum.                */

function HandshakeIcon() {
  /* Local inline SVG ("partnership" mark) — no Handshake export in icon.tsx. */
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-4">
      <path d="M12 11a4 4 0 1 0-8 0" />
      <path d="M20 11a4 4 0 1 0-8 0" />
      <path d="m14.5 14 1.9-1.9a1.4 1.4 0 0 1 2 2l-4.4 4.4a3 3 0 0 1-4.2 0L8.6 17.3" />
    </svg>
  );
}

const TIER_TONE: Record<Affiliate["status"], "ok" | "warn" | "neutral"> = {
  approved: "ok",
  pending: "warn",
  paused: "neutral",
};

export function AgAffiliatePayouts() {
  const [tiers, setTiers] = useState<Affiliate[]>(AFFILIATES);
  const [payouts, setPayouts] = useState<PayoutRow[]>(PAYOUT_QUEUE);
  const [holdId, setHoldId] = useState<string | null>(null);
  const [reason, setReason] = useState<string>("");
  const [reasonError, setReasonError] = useState<string | null>(null);

  const setTierPct = (affiliateId: string, game: string, raw: number) =>
    setTiers((prev) =>
      prev.map((a) =>
        a.id === affiliateId
          ? { ...a, tiers: a.tiers.map((t) => (t.game === game ? { ...t, pct: Math.min(30, Math.max(1, Math.round(raw))) } : t)) }
          : a
      )
    );

  const approve = (id: string) =>
    setPayouts((prev) => prev.map((p) => (p.id === id ? { ...p, state: "approved" as const } : p)));

  const hold = (id: string) => {
    if (!reason.trim()) {
      setReasonError("A recorded reason is required to hold a payout.");
      if (holdId !== id) {
        setHoldId(id);
        setReason("");
      }
      return;
    }
    setReasonError(null);
    setPayouts((prev) => prev.map((p) => (p.id === id ? { ...p, state: "held" as const, reason: reason.trim() } : p)));
    setHoldId(null);
    setReason("");
  };

  const releaseHold = (id: string) =>
    setPayouts((prev) => prev.map((p) => (p.id === id ? { ...p, state: "awaiting" as const, reason: undefined } : p)));

  const awaiting = payouts.filter((p) => p.state === "awaiting");
  const held = payouts.filter((p) => p.state === "held");

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      {/* ── Affiliate review + tier editor ── */}
      <Tile tint="card" className="overflow-hidden border border-line">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
          <h2 className="flex items-center gap-2 font-display text-base font-bold text-ink">
            <HandshakeIcon /> Affiliate directory
          </h2>
          <span className="tnum text-2xs text-ink-soft">{tiers.length} accounts</span>
        </div>
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Affiliate directory table">
          <table className="w-full min-w-[640px] text-[13px]">
            <caption className="sr-only">Affiliate accounts with commission tier editors</caption>
            <thead>
              <tr className="text-start text-2xs uppercase tracking-widest text-ink-faint">
                <th scope="col" className="px-4 py-2 text-start font-semibold">Affiliate</th>
                <th scope="col" className="px-3 py-2 text-start font-semibold">Sep referrals</th>
                <th scope="col" className="px-3 py-2 text-start font-semibold">Earned</th>
                <th scope="col" className="px-3 py-2 text-start font-semibold">Commission tiers</th>
                <th scope="col" className="px-3 py-2 text-center font-semibold">State</th>
              </tr>
            </thead>
            <tbody>
              {tiers.map((a) => (
                <tr key={a.id} className="border-b border-line/60 last:border-0 hover:bg-card-muted/60">
                  <td className="h-11 px-4 py-2">
                    <p className="truncate font-semibold text-ink">{a.handle}</p>
                    <p className="truncate text-2xs text-ink-faint">{a.name} · since {a.joinedAt}</p>
                  </td>
                  <td className="tnum px-3 py-2 text-ink-soft">{a.monthlyReferrals === 0 ? "—" : a.monthlyReferrals.toLocaleString("en-US")}</td>
                  <td className="tnum px-3 py-2 font-semibold text-ink">{a.earnedCents === 0 ? "—" : fmtCents(a.earnedCents)}</td>
                  <td className="px-3 py-2">
                    <div className="flex flex-wrap gap-1.5">
                      {a.tiers.map((t) => (
                        <span
                          key={t.game}
                          className="flex items-center gap-1 rounded-pill bg-sage px-2 py-0.5 text-2xs font-semibold text-ink"
                        >
                          {GAME_LABELS[t.game] ?? t.game}
                          <span className="flex items-center">
                            <span className="tnum w-6 text-end text-ok">{t.pct}</span>
                          </span>
                          <input
                            type="number"
                            min={1}
                            max={30}
                            value={t.pct}
                            onChange={(e) => setTierPct(a.id, t.game, Number(e.target.value))}
                            aria-label={`Commission percent for ${a.handle} on ${GAME_LABELS[t.game] ?? t.game}`}
                            className="tnum w-10 cursor-text rounded-pill border border-line bg-card px-1 py-0.5 text-center text-2xs text-ink focus-visible:border-accent focus-visible:outline-hidden"
                          />
                          <span aria-hidden>%</span>
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex justify-center">
                      <Badge tone={TIER_TONE[a.status]}>{a.status}</Badge>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="border-t border-line px-4 py-2 text-2xs text-ink-faint">
          Commission percentages clamp to the <span className="tnum font-semibold text-ink">1–30</span> window;
          tier changes take effect on the next monthly cycle and are audit-logged.
        </p>
      </Tile>

      {/* ── Monthly payout queue ── */}
      <Tile tint="card" className="overflow-hidden border border-line">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
          <h2 className="flex items-center gap-2 font-display text-base font-bold text-ink">
            <Banknote className="size-4" aria-hidden /> Payout queue · Sep 2026
          </h2>
          <span className="tnum text-2xs text-ink-soft">
            {awaiting.length} awaiting · {held.length} held
          </span>
        </div>

        {payouts.length === 0 ? (
          <EmptyState icon={<Check className="size-8" />} title="Queue clear" body="Every commission cycle is settled." />
        ) : (
          <ul className="flex flex-col" aria-label="Monthly payout queue">
            {payouts.map((p) => (
              <li key={p.id} className="border-b border-line/60 px-4 py-3 last:border-0">
                <div className="flex h-9 items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-ink">{p.handle}</p>
                    <p className="tnum text-2xs text-ink-faint">{p.period}</p>
                  </div>
                  <span className="tnum font-mono text-[13px] font-semibold text-ink">{fmtCents(p.amountCents)}</span>
                  <div className="flex items-center gap-1.5">
                    {p.state === "awaiting" && (
                      <>
                        <button
                          type="button"
                          onClick={() => approve(p.id)}
                          className="cursor-pointer rounded-pill bg-ok-soft px-3 py-1.5 text-xs font-semibold text-ok hover:brightness-105"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setHoldId(p.id);
                            setReason("");
                            setReasonError(null);
                          }}
                          className="cursor-pointer rounded-pill bg-warn-soft px-3 py-1.5 text-xs font-semibold text-warn hover:brightness-105"
                        >
                          Hold
                        </button>
                      </>
                    )}
                    <Badge tone={p.state === "approved" ? "ok" : p.state === "held" ? "warn" : "neutral"}>
                      {p.state === "approved" ? "Approved" : p.state === "held" ? "Held" : "Awaiting"}
                    </Badge>
                    {p.state === "held" && (
                      <button
                        type="button"
                        onClick={() => releaseHold(p.id)}
                        aria-label={`Release hold on payout for ${p.handle}`}
                        className="cursor-pointer rounded-pill border border-line p-1.5 text-ink-soft hover:text-ink"
                      >
                        <X className="size-3" aria-hidden />
                      </button>
                    )}
                  </div>
                </div>
                {p.reason && (
                  <p className="mt-1 rounded-tile-md bg-warn-soft px-3 py-2 text-2xs text-warn">
                    <span className="font-bold uppercase tracking-wide">Hold reason:</span> {p.reason}
                  </p>
                )}
                {holdId === p.id && (
                  <div className="mt-2 flex flex-col gap-2 rounded-tile-md bg-card-muted p-3">
                    <label htmlFor={`reason-${p.id}`} className="text-2xs font-semibold text-ink">
                      Recorded reason (required)
                    </label>
                    <input
                      id={`reason-${p.id}`}
                      value={reason}
                      onChange={(e) => {
                        setReason(e.target.value);
                        setReasonError(null);
                      }}
                      placeholder="e.g. Tax profile re-validation outstanding"
                      className="h-11 w-full cursor-text rounded-tile-md border border-line bg-card px-3 text-[13px] text-ink focus-visible:border-accent focus-visible:outline-hidden"
                    />
                    {reasonError && (
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-danger">
                        <AlertTriangle className="size-3.5" aria-hidden /> {reasonError}
                      </p>
                    )}
                    <div className="flex justify-end gap-2">
                      <Button variant="secondary" size="sm" onClick={() => setHoldId(null)}>
                        Cancel
                      </Button>
                      <Button variant="danger" size="sm" onClick={() => hold(p.id)}>
                        Record hold
                      </Button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </Tile>
    </div>
  );
}
