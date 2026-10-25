"use client";

/* fraud-queue.tsx — verdict desk: approve (release), block (freeze), reject (false alarm). */

import { useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tile } from "@/components/ui/tile";
import { money } from "@/components/admin-ops/format";
import type { FraudCase } from "@/components/admin-ops/admin-data";

type Decision = "approved" | "blocked" | "rejected";

function severityTone(rule: { rule: string; label: string; severity: string }) {
  if (rule.severity === "block") return "danger" as const;
  if (rule.severity === "high") return "danger" as const;
  if (rule.severity === "medium") return "warn" as const;
  return "neutral" as const;
}

export function FraudQueue({ cases }: { cases: FraudCase[] }) {
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});
  const set = (id: string, d: Decision) => setDecisions((prev) => ({ ...prev, [id]: d }));

  return (
    <div className="space-y-3">
      {cases.map((c) => {
        const d = decisions[c.id] ?? null;
        const sevTone = c.verdict === "block" ? "danger" : "warn";
        return (
          <Tile key={c.id} tint="card" className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
                  {c.id}
                  <Badge tone={sevTone}>{c.verdict}</Badge>
                </h2>
                <p className="tnum mt-1 text-[13px] text-ink-soft">
                  <Link href={`/admin/orders/${c.orderNumber}`} className="font-mono text-2xs text-accent underline-offset-2 hover:underline">
                    {c.orderNumber}
                  </Link>{" "}
                  · {c.emailMasked} · {money(c.amountCents)} · {c.age}
                </p>
              </div>
              <div className="text-right">
                <p className="text-2xs font-semibold uppercase tracking-wider text-ink-soft">Score</p>
                <p className={`tnum font-display text-2xl font-bold ${c.score >= 85 ? "text-danger" : c.score >= 70 ? "text-warn" : "text-ink"}`}>
                  {c.score}
                </p>
              </div>
            </div>

            <div className="mt-3 space-y-1.5">
              <div className="tnum h-1.5 w-full overflow-hidden rounded-pill bg-card-muted">
                <div aria-hidden className={`h-full rounded-pill ${c.score >= 85 ? "bg-danger" : c.score >= 70 ? "bg-warn" : "bg-ok"}`} style={{ width: `${c.score}%` }} />
              </div>
              <p className="text-[13px] text-ink-soft">{c.deviceSummary}</p>
              <p className="flex flex-wrap gap-1.5">
                {c.reasons.map((r) => (
                  <Badge key={r} tone={sevTone}>{r}</Badge>
                ))}
              </p>
              <p className="flex flex-wrap gap-1.5">
                {c.ruleHits.map((h) => (
                  <Badge key={h.rule} tone={severityTone(h)}>{h.rule} · {h.label}</Badge>
                ))}
              </p>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-3">
              {d === null ? (
                <>
                  <Button size="sm" onClick={() => set(c.id, "approved")}>Approve — release codes</Button>
                  <Button size="sm" variant="danger" onClick={() => set(c.id, "blocked")}>Block — freeze codes</Button>
                  <Button size="sm" variant="secondary" onClick={() => set(c.id, "rejected")}>Reject — false alarm</Button>
                </>
              ) : (
                <>
                  {d === "approved" && <Badge tone="ok">released · codes unfrozen, delivery resumed</Badge>}
                  {d === "blocked" && (
                    <Badge tone="danger">frozen · codes quarantined, customer notified — refund wizard open</Badge>
                  )}
                  {d === "rejected" && <Badge tone="neutral">dismissed · false alarm, score down-weighted</Badge>}
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setDecisions((prev) => { const copy = { ...prev }; delete copy[c.id]; return copy; })}
                  >
                    Undo
                  </Button>
                </>
              )}
            </div>
          </Tile>
        );
      })}
    </div>
  );
}
