/* breaker-viz.tsx — closed → open → half-open state machine visual (server component). */

import { Badge } from "@/components/ui/badge";
import type { CircuitState } from "@/components/admin-ops/admin-data";

const NODES: { key: "closed" | "open" | "half-open" | "cooldown"; label: string; sub: string }[] = [
  { key: "closed", label: "CLOSED", sub: "normal traffic" },
  { key: "open", label: "OPEN", sub: "error-rate > 5%" },
  { key: "cooldown", label: "COOLDOWN", sub: "45–90 s hold" },
  { key: "half-open", label: "HALF-OPEN", sub: "limited probes" },
];

export function BreakerStateViz({ state }: { state: CircuitState }) {
  const activeOn = (key: string) =>
    key === state || (state === "half-open" && key === "cooldown");

  return (
    <div>
      <h2 className="mb-3 text-2xs font-semibold uppercase tracking-wider text-ink-soft">State machine</h2>
      <ol className="flex flex-wrap items-center gap-2" aria-label="Circuit breaker state machine">
        {NODES.map((n, i) => (
          <li key={n.key} className="flex items-center gap-2">
            <div
              aria-current={activeOn(n.key) ? "step" : undefined}
              className={`tnum rounded-tile-md border px-4 py-3 text-center ${
                activeOn(n.key)
                  ? "border-accent bg-accent text-accent-foreground shadow-tile"
                  : "border-line bg-card-muted text-ink-faint"
              }`}
            >
              <p className="text-xs font-bold tracking-wide">{n.label}</p>
              <p className={`mt-0.5 text-2xs ${activeOn(n.key) ? "opacity-80" : ""}`}>{n.sub}</p>
            </div>
            {i < NODES.length - 1 && (
              <span aria-hidden className="text-ink-faint text-xs font-bold">→</span>
            )}
          </li>
        ))}
      </ol>
      <p className="mt-3 text-[13px] text-ink-soft">
        Current posture: {state === "closed" ? (
          <Badge tone="ok">closed — passing all traffic</Badge>
        ) : state === "open" ? (
          <Badge tone="danger">open — traffic re-routed downstream</Badge>
        ) : (
          <Badge tone="warn">half-open — probing with limited concurrency</Badge>
        )}
      </p>
    </div>
  );
}
