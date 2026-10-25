"use client";

/* override-form.tsx — candidate → route → playerId → justification → dry-run → dispatch. */

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollTable, Thead, TRow, TD_C } from "@/components/admin-ops/dense-table";

interface OverrideCandidate {
  itemNumber: string;
  orderNumber: string;
  sku: string;
  supplier: string;
  errorClass: string;
  attempt: number;
}

export function OverrideForm({ candidates, routes }: { candidates: OverrideCandidate[]; routes: string[] }) {
  const [itemId, setItemId] = useState(candidates[0]?.itemNumber ?? "");
  const [route, setRoute] = useState(routes[0]);
  const [playerId, setPlayerId] = useState("");
  const [justification, setJustification] = useState("");
  const [stage, setStage] = useState<"form" | "dry-run" | "done">("form");

  const candidate = candidates.find((c) => c.itemNumber === itemId);
  const justOk = justification.trim().length >= 20;

  if (!candidate) {
    return <p className="text-[13px] text-ink-soft">Queue has no stuck items — clear to close the desk.</p>;
  }

  if (stage === "done") {
    return (
      <div className="rounded-tile bg-sage p-6 text-center shadow-tile">
        <Badge tone="ok">dispatched</Badge>
        <p className="tnum mt-2 font-display text-xl font-bold text-ink">j-override-{candidate.itemNumber.slice(-5)}</p>
        <p className="mt-1 text-[13px] text-ink-soft">
          {candidate.sku} → {route} under staff override. Lease claimed; you can watch it on the queue board.
        </p>
        <Button size="sm" variant="secondary" className="mt-4" onClick={() => setStage("form")}>
          Override another item
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <ScrollTable label="Override candidates" minWidth="52rem">
        <Thead columns={["Item", "Order", "SKU", "Current supplier", "Error", "Attempt"]} />
        <tbody>
          {candidates.map((c) => (
            <TRow key={c.itemNumber} className={c.itemNumber === itemId ? "bg-card-muted/60" : ""}>
              <td className={TD_C}>
                <button
                  type="button"
                  onClick={() => { setItemId(c.itemNumber); setStage("form"); }}
                  className="cursor-pointer font-mono text-2xs font-semibold text-accent underline-offset-2 hover:underline"
                >
                  {c.itemNumber}
                </button>
              </td>
              <td className={`${TD_C} tnum font-mono text-2xs text-ink-soft`}>{c.orderNumber}</td>
              <td className={`${TD_C} font-semibold`}>{c.sku}</td>
              <td className={`${TD_C} text-ink-soft`}>{c.supplier}</td>
              <td className={`${TD_C} font-mono text-2xs text-warn`}>{c.errorClass}</td>
              <td className={`${TD_C} tnum`}>{c.attempt}/5</td>
            </TRow>
          ))}
        </tbody>
      </ScrollTable>

      <div className="rounded-tile bg-card p-5 shadow-tile">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-ink-soft">Supplier route</span>
            <select
              value={route}
              onChange={(e) => setRoute(e.target.value)}
              className="h-11 w-full rounded-tile-md border border-line bg-card px-3 text-[13px] text-ink focus-visible:border-accent focus-visible:outline-hidden"
            >
              {routes.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-ink-soft">Player ID <span aria-hidden>(optional)</span></span>
            <input
              value={playerId}
              onChange={(e) => setPlayerId(e.target.value)}
              placeholder="leave blank to reuse the failed payload"
              className="h-11 w-full rounded-tile-md border border-line bg-card px-3 text-[13px] text-ink placeholder:text-ink-faint focus-visible:border-accent focus-visible:outline-hidden"
            />
          </label>
        </div>
        <label className="mt-4 flex flex-col gap-1.5">
          <span className="flex items-center justify-between text-sm font-medium text-ink-soft">
            Justification
            <span className={`tnum text-2xs ${justOk ? "text-ok" : "text-warn"}`}>{justification.trim().length}/20 min</span>
          </span>
          <textarea
            required
            value={justification}
            onChange={(e) => setJustification(e.target.value)}
            rows={3}
            className={`w-full rounded-tile-md border bg-card px-3 py-2 text-[13px] text-ink focus-visible:outline-hidden ${justOk ? "border-line focus-visible:border-accent" : "border-warn/50"}`}
            placeholder="Why manual override — incident link, customer impact, approvals…"
          />
        </label>

        {stage === "form" ? (
          <Button className="mt-4" disabled={!justOk} onClick={() => setStage("dry-run")}>
            Run dry-run preview
          </Button>
        ) : (
          <div className="mt-4 rounded-tile bg-card-muted p-4">
            <p className="tnum text-[13px] text-ink-soft">
              Dry-run OK · idempotency key <span className="font-mono font-semibold text-ink">{itemId}</span> ·
              route <span className="font-semibold text-ink">{route}</span>
            </p>
            {playerId.trim() !== "" && (
              <p className="tnum mt-1 text-[13px] text-ink-soft">player_id override: <span className="font-mono text-ink">{playerId.trim()}</span></p>
            )}
            <div className="mt-3 flex gap-2">
              <Button size="sm" onClick={() => setStage("done")}>Dispatch</Button>
              <Button size="sm" variant="secondary" onClick={() => setStage("form")}>Back</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
