/* PAGE-124 done — /admin/finance/ledger/adjustments */

import { Scale, ShieldCheck } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Tile } from "@/components/ui/tile";
import { Badge } from "@/components/ui/badge";
import { AhCard } from "@/components/admin-heat/ah-ui";
import { AhAdjustmentForm } from "@/components/admin-heat/ah-adjustment-form";
import { AhLedgerRules } from "@/components/admin-heat/admin-data";

export const metadata = { title: "Adjustments" };

/* Manual journal entry & balance adjustment (huge_plan PAGE-124).
   The centerpiece is the live Σdebit = Σcredit balance meter: the exact
   enforce-at-submit invariant mirrored from src/lib/ledger.ts (LedgerError on
   unbalanced specs). Submit stays disabled until the meter turns green.    */

export default function AdjustmentsPage() {
  return (
    <AdminShell
      title="Manual adjustments"
      subtitle="Supplier pre-funds, write-offs and reconciliation corrections — dual-control posting"
      actions={
        <>
          <Badge tone="warn" dot={false}>
            Dual approval required
          </Badge>
          <Badge tone="accent" dot={false}>
            SCOPE: FINANCE_DIRECTOR
          </Badge>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid gap-3 md:grid-cols-3">
          <Tile tint="sand" className="p-4">
            <p className="flex items-center gap-2 text-sm font-bold text-ink">
              <Scale className="size-4" aria-hidden />
              The invariant
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">
              Every journal balances atomically: <span className="tnum font-mono text-ink">ΣD = ΣC</span>. The
              meter below recomputes on each keystroke; the submit gate mirrors{" "}
              <code className="font-mono text-xs">assertBalanced()</code>.
            </p>
          </Tile>
          <Tile tint="sky" className="p-4">
            <p className="text-sm font-bold text-ink">One currency per journal</p>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">
              Cross-currency effects post explicit FX gain / loss lines instead — a mixed-currency draft is
              rejected server-side.
            </p>
          </Tile>
          <Tile tint="blush" className="p-4">
            <p className="text-sm font-bold text-ink">Append-only</p>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">
              Posted corrections become reversing entries; nothing is ever edited or deleted. Drafts here
              expire after 48 h unapproved.
            </p>
          </Tile>
        </div>

        <AhCard
          title="New journal entry"
          icon={<ShieldCheck className="size-4" />}
          note="amounts in integer minor units (cents)"
        >
          <AhAdjustmentForm />
        </AhCard>

        <AhCard title="Ledger house rules" icon={<Scale className="size-4" />}>
          <ul className="flex flex-col gap-2.5">
            {AhLedgerRules.map((r) => (
              <li key={r} className="flex gap-2.5 text-[13px] leading-relaxed text-ink-soft">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-pill bg-accent" aria-hidden />
                {r}
              </li>
            ))}
          </ul>
        </AhCard>
      </div>
    </AdminShell>
  );
}
