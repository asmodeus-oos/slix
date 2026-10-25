/* PAGE-107 done — /admin/inventory/suppliers/balances */

import { Coins } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { ScrollTable, Thead, TRow, TD_C } from "@/components/admin-ops/dense-table";
import { SUPPLIER_BALANCES, SUPPLIER_NAMES, type SupplierBalance } from "@/components/admin-ops/admin-data";
import { fmtDate, money, moneyCompact } from "@/components/admin-ops/format";

export const metadata = { title: "Supplier balances" };

export function Bar({ pct, tone }: { pct: number; tone: "ok" | "warn" | "danger" }) {
  return (
    <div className="h-2 w-40 overflow-hidden rounded-pill bg-card-muted">
      <div
        aria-hidden
        className={`h-full rounded-pill ${tone === "danger" ? "bg-danger" : tone === "warn" ? "bg-warn" : "bg-ok"}`}
        style={{ width: `${Math.min(pct, 100)}%` }}
      />
    </div>
  );
}

export default function AdminSupplierBalancesPage() {
  const nameOf = (id: SupplierBalance["id"]) => SUPPLIER_NAMES[id];
  const totalFloat = SUPPLIER_BALANCES.reduce((s, b) => s + b.balanceCents, 0);
  const burnTotal = SUPPLIER_BALANCES.reduce((s, b) => s + b.burn30dCents, 0);
  const belowThreshold = SUPPLIER_BALANCES.filter((b) => b.balanceCents < b.thresholdCents);

  return (
    <AdminShell
      title="Supplier balances"
      subtitle="Prepaid float, auto top-up posture and 30-day burn per fulfillment partner."
      actions={
        <>
          <Badge tone="accent" className="tnum">float {moneyCompact(totalFloat)}</Badge>
          <Badge tone={belowThreshold.length > 0 ? "warn" : "ok"}>{belowThreshold.length} below threshold</Badge>
        </>
      }
    >
      <p className="mb-3 flex items-center gap-2 text-[13px] text-ink-soft">
        <Coins className="size-4 text-accent" aria-hidden />
        Burn across suppliers (30 d): <strong className="tnum text-ink">{money(burnTotal)}</strong>
      </p>

      <ScrollTable label="Supplier prepaid balances" minWidth="72rem">
        <Thead columns={["Supplier", "Balance", "Threshold", "Top-up posture", "Fill toward target", "Burn 30 d", "Last top-up", "Contact"]} />
        <tbody>
          {SUPPLIER_BALANCES.map((b) => {
            const tone = b.balanceCents < b.thresholdCents ? "danger" : b.balanceCents < b.thresholdCents * 1.25 ? "warn" : "ok";
            const fillPct = (b.balanceCents / b.topUpTargetCents) * 100;
            return (
              <TRow key={b.id}>
                <td className={`${TD_C} font-semibold`}>{nameOf(b.id)}</td>
                <td className={`${TD_C} tnum font-semibold ${tone === "danger" ? "text-danger" : "text-ink"}`}>
                  {money(b.balanceCents)}
                </td>
                <td className={`${TD_C} tnum text-ink-soft`}>{money(b.thresholdCents)}</td>
                <td className={TD_C}>
                  {b.autoTopUp ? <Badge tone="ok">auto top-up on</Badge> : <Badge tone="warn">manual only</Badge>}
                </td>
                <td className={TD_C}>
                  <div className="flex items-center gap-2">
                    <Bar pct={fillPct} tone={tone} />
                    <span className="tnum text-2xs text-ink-faint">{Math.round(fillPct)}% / {moneyCompact(b.topUpTargetCents)}</span>
                  </div>
                </td>
                <td className={`${TD_C} tnum text-ink-soft`}>{money(b.burn30dCents)}</td>
                <td className={TD_C}>
                  {b.lastTopUp ? (
                    <span className="tnum text-ink-soft">
                      {fmtDate(b.lastTopUp.date)} <span className="font-semibold text-ink">+{money(b.lastTopUp.amountCents)}</span>
                    </span>
                  ) : (
                    <span className="text-ink-faint">no top-up yet</span>
                  )}
                </td>
                <td className={`${TD_C} text-2xs text-ink-faint`}>
                  {b.contact}
                </td>
              </TRow>
            );
          })}
        </tbody>
      </ScrollTable>
    </AdminShell>
  );
}
