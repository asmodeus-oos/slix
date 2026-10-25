"use client";

/* breaker-controls.tsx — manual trip / force-restore demos with local state. */

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function BreakerControls({ state, supplierName }: { state: string; supplierName: string }) {
  const openByDefault = state !== "closed";
  const [tripped, setTripped] = useState(openByDefault);
  const [restored, setRestored] = useState(false);

  const effective = restored ? "half-open (probing)" : tripped ? "open — all traffic re-routed" : "closed — normal traffic";

  return (
    <div className="rounded-tile bg-card p-5 shadow-tile">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-ink">Manual controls · {supplierName}</h2>
          <p className="text-[13px] text-ink-soft">Effective posture: <strong className="text-ink">{effective}</strong></p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="danger" onClick={() => { setTripped(true); setRestored(false); }} disabled={tripped && !restored}>
            Trip breaker
          </Button>
          <Button size="sm" variant="secondary" onClick={() => { setRestored(true); setTripped(false); }} disabled={!tripped}>
            Force restore
          </Button>
        </div>
      </div>
      <div className="mt-3 space-y-1.5 text-[13px] text-ink-soft">
        {tripped && !restored && (
          <p className="flex items-center gap-2">
            <Badge tone="danger">circuit.manual.open</Badge>
            <span>Demo action logged. Automatic cooldown expires before the next half-open probe cycle.</span>
          </p>
        )}
        {restored && (
          <p className="flex items-center gap-2">
            <Badge tone="warn">half-open probe</Badge>
            <span>Probe traffic capped at 10% of normal concurrency until error rate confirms recovery.</span>
          </p>
        )}
        {!tripped && !restored && (
          <p className="flex items-center gap-2">
            <Badge tone="ok">closed</Badge>
            <span>No manual overrides active on this provider.</span>
          </p>
        )}
        <p className="text-2xs text-ink-faint">
          Included for plan-route parity: in this demo the toggles are local state and do not mutate the
          server-side breaker ledger.
        </p>
      </div>
    </div>
  );
}
