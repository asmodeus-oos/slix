"use client";

/* refund-wizard.tsx — method radio, partial amount validation, D/C preview (demo). */

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { money } from "@/components/admin-ops/format";
import { Zap } from "@/components/icon";

type Method = "wallet" | "gateway";

const REASONS = [
  "defective / dead code",
  "wrong purchase",
  "unresolved delivery issue",
  "chargeback settlement",
  "goodwill credit",
];

export function RefundWizard({
  orderId,
  refundableCents,
  gatewayFeeCents,
  gateway,
}: {
  orderId: string;
  refundableCents: number;
  gatewayFeeCents: number;
  gateway: string;
}) {
  const [method, setMethod] = useState<Method>("gateway");
  const [amountStr, setAmountStr] = useState((refundableCents / 100).toFixed(2));
  const [reason, setReason] = useState(REASONS[0]);
  const [stage, setStage] = useState<"form" | "done">("form");

  const amountCents = useMemo(() => {
    const n = Math.round(parseFloat(amountStr || "0") * 100);
    return Number.isFinite(n) ? Math.max(n, 0) : -1;
  }, [amountStr]);

  const valid = amountCents > 0 && amountCents <= refundableCents && refundableCents > 0;
  const error =
    refundableCents <= 0 ? "This order has no captured money left to refund."
    : amountCents <= 0 ? "Enter an amount above zero."
    : amountCents > refundableCents ? `Exceeds the refundable remainder (${money(refundableCents)}).` : null;

  const feeNote = method === "gateway" ? `gateway void · fee ${money(gatewayFeeCents)} stays with ${gateway} settlement` : "wallet credit · zero gateway loss, codes re-claimed to vault";

  const journal = useMemo(() => `J-${orderId.replace("SLX-2026-", "")}${method === "wallet" ? "W" : "G"}`, [orderId, method]);

  const preview = [
    method === "gateway"
      ? { d: "gateway_liability:" + gateway, c: "customer_card", line: amountCents }
      : { d: "revenue:gaming", c: "customer_wallet", line: amountCents },
  ];

  return (
    <div>
      <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink">
        <Zap className="size-4 text-accent" aria-hidden /> Refund builder
      </h2>

      {stage === "done" ? (
        <div className="rounded-tile bg-sage p-6 text-center">
          <Badge tone="ok">refund posted</Badge>
          <p className="tnum mt-2 font-display text-xl font-bold text-ink">{money(amountCents)} · {journal}</p>
          <p className="mt-1 text-[13px] text-ink-soft">{feeNote} — journal {journal} balanced (D = C).</p>
        </div>
      ) : (
        <>
          <fieldset className="mb-4">
            <legend className="mb-2 text-2xs font-semibold uppercase tracking-wider text-ink-soft">Method</legend>
            <div className="flex flex-col gap-2">
              <label className={`flex cursor-pointer items-center gap-3 rounded-tile-md border px-4 py-3 text-[13px] ${method === "gateway" ? "border-accent bg-accent/5" : "border-line"}`}>
                <input type="radio" name="refund-method" checked={method === "gateway"} onChange={() => setMethod("gateway")} className="accent-accent" />
                <span className="font-semibold text-ink">Gateway void</span>
                <span className="text-ink-soft">money returns to the card via {gateway}</span>
              </label>
              <label className={`flex cursor-pointer items-center gap-3 rounded-tile-md border px-4 py-3 text-[13px] ${method === "wallet" ? "border-accent bg-accent/5" : "border-line"}`}>
                <input type="radio" name="refund-method" checked={method === "wallet"} onChange={() => setMethod("wallet")} className="accent-accent" />
                <span className="font-semibold text-ink">Wallet credit</span>
                <span className="text-ink-soft">instant Slix balance, no gateway round-trip</span>
              </label>
            </div>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="flex items-center justify-between text-sm font-medium text-ink-soft">
                Amount
                <button type="button" onClick={() => setAmountStr((refundableCents / 100).toFixed(2))} className="cursor-pointer text-2xs font-semibold text-accent hover:underline">
                  use full {money(refundableCents)}
                </button>
              </span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={amountStr}
                onChange={(e) => setAmountStr(e.target.value)}
                aria-invalid={Boolean(error)}
                className={`h-11 w-full rounded-tile-md border bg-card px-3 text-[13px] text-ink focus-visible:outline-hidden ${error ? "border-danger" : "border-line focus-visible:border-accent"}`}
              />
              {error && <p className="text-xs font-medium text-danger">{error}</p>}
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-ink-soft">Reason</span>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="h-11 w-full rounded-tile-md border border-line bg-card px-3 text-[13px] text-ink focus-visible:border-accent focus-visible:outline-hidden"
              >
                {REASONS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="mt-4 rounded-tile bg-card-muted p-4">
            <p className="text-2xs font-semibold uppercase tracking-wider text-ink-soft">Ledger preview</p>
            {preview.map((l, i) => (
              <p key={i} className="tnum mt-1.5 font-mono text-[13px] text-ink">
                <span className="text-danger">D</span> {l.d} <span className="text-accent">{money(l.line)}</span>
                <br />
                <span className="text-ok">C</span> {l.c} <span className="text-accent">{money(l.line)}</span>
              </p>
            ))}
            <p className="mt-2 text-2xs text-ink-faint">{feeNote}</p>
          </div>

          <Button
            className="mt-4"
            variant="danger"
            disabled={!valid}
            onClick={() => setStage("done")}
          >
            Post {valid ? money(amountCents) : "refund"}
          </Button>
          <p className="mt-2 text-2xs text-ink-faint">Reason recorded: “{reason}” — audited under order.refund.posted.</p>
        </>
      )}
    </div>
  );
}
