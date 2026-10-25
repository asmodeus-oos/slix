"use client";

import { useState } from "react";
import { Ticket } from "@/components/icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatUSD } from "@/components/ui/price";

/* ChPromoField — fake validator per huge_plan PAGE-033: any unknown code
   warns with the WELCOME10 hint; WELCOME10 itself unlocks a 10% cut.      */

export const WELCOME10_DISCOUNT_PCT = 10;

export function ChPromoField({ onDiscount }: { onDiscount?: (applied: boolean) => void }) {
  const [code, setCode] = useState("");
  const [state, setState] = useState<"idle" | "applied">("idle");

  const apply = () => {
    const normalized = code.trim().toUpperCase();
    if (!normalized) return;
    if (normalized === "WELCOME10") {
      setState("applied");
      onDiscount?.(true);
    } else {
      setState("idle");
      onDiscount?.(false);
    }
  };

  return (
    <div className="rounded-tile-md bg-card-muted p-3.5">
      <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-ink">
        <Ticket className="size-4 text-accent" aria-hidden />
        Promo code
      </p>
      {state === "applied" ? (
        <div className="flex items-center justify-between gap-2">
          <Badge tone="ok">WELCOME10 — 10% off applied</Badge>
          <button
            type="button"
            onClick={() => {
              setCode("");
              setState("idle");
              onDiscount?.(false);
            }}
            className="cursor-pointer text-xs font-semibold text-ink-soft underline-offset-2 hover:text-ink hover:underline"
          >
            Remove
          </button>
        </div>
      ) : (
        <>
          <div className="flex items-end gap-2">
            <Input
              id="promo-code"
              label={undefined}
              placeholder="Enter code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), apply())}
              className="h-11"
              autoComplete="off"
            />
            <Button variant="secondary" size="md" onClick={apply} className="shrink-0">
              Apply
            </Button>
          </div>
          {code.trim().length > 0 && (
            <p role="status" className="mt-2 text-xs font-medium text-warn">
              Code not recognized — check the code or try WELCOME10
            </p>
          )}
          <p className="mt-1.5 text-2xs text-ink-faint">Hint: WELCOME10 takes 10% off a first order.</p>
        </>
      )}
    </div>
  );
}

/** Convenience for pages that only need the discount maths. */
export function discountedCents(cents: number, applied: boolean): number {
  return applied ? Math.round(cents * (1 - WELCOME10_DISCOUNT_PCT / 100)) : cents;
}

export function formatLineTotal(cents: number) {
  return formatUSD(cents, { compact: true });
}
