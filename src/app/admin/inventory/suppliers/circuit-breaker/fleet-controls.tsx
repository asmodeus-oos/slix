"use client";

/* fleet-controls.tsx — PAGE-109 fleet-level emergency posture (demo, local state). */

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const TARGETS = [
  "Smile.one",
  "UniPin",
  "Codashop",
  "RazerGold",
  "Vault Direct (internal vault)",
] as const;

export function FleetControls() {
  const [target, setTarget] = useState<string>(TARGETS[0]);
  const [mode, setMode] = useState<"normal" | "forced" | "all-open">("normal");

  return (
    <div className="rounded-tile bg-card p-5 shadow-tile">
      <h2 className="text-sm font-semibold text-ink">Fleet emergency posture</h2>
      <p className="mt-1 text-[13px] text-ink-soft">
        Force <strong className="text-ink">all game traffic</strong> through one selected provider, or open every
        circuit at once during a platform-wide incident.
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <label htmlFor="fleet-target" className="text-[13px] font-semibold text-ink">
          Route traffic to
        </label>
        <select
          id="fleet-target"
          value={target}
          onChange={(e) => setTarget(e.target.value)}
          className="rounded-md border border-line bg-canvas px-2 py-1.5 text-[13px] text-ink focus-visible:outline-2 focus-visible:outline-accent"
        >
          {TARGETS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <Button size="sm" onClick={() => setMode("forced")} disabled={mode === "forced"}>
          Force failover
        </Button>
        <Button size="sm" variant="danger" onClick={() => setMode("all-open")} disabled={mode === "all-open"}>
          Trip all circuits
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setMode("normal")} disabled={mode === "normal"}>
          Reset to tier order
        </Button>
      </div>

      <div className="mt-3 space-y-1.5 text-[13px] text-ink-soft" role="status">
        {mode === "forced" && (
          <p className="flex items-center gap-2">
            <Badge tone="warn">fleet.force_redirect</Badge>
            <span>
              All top-up traffic routed to <strong className="text-ink">{target}</strong>. Reservations already
              leased keep their original route — nothing is re-sold mid-flight.
            </span>
          </p>
        )}
        {mode === "all-open" && (
          <p className="flex items-center gap-2">
            <Badge tone="danger">fleet.bulk.open</Badge>
            <span>
              Every provider circuit opened. Queue drains only via Vault Direct internal stock; new captures are
              parked as <code className="font-mono text-2xs">needs_manual</code>.
            </span>
          </p>
        )}
        {mode === "normal" && (
          <p className="flex items-center gap-2">
            <Badge tone="ok">catalog.supplier_routes</Badge>
            <span>Pure priority walk — Smile.one → UniPin → Codashop → RazerGold → Vault Direct.</span>
          </p>
        )}
        <p className="text-2xs text-ink-faint">
          Demo: changes are local state and journal a <code className="font-mono">fleet.*</code> audit entry in
          production only.
        </p>
      </div>
    </div>
  );
}
