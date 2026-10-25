/* PAGE-102 done — /admin/inventory/vault */

import Link from "next/link";
import { ShieldCheck, Flame, Clock } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import {
  ScrollTable,
  Thead,
  TRow,
  StatTile,
  TD_C,
} from "@/components/admin-ops/dense-table";
import { VAULT_STOCK, VAULT_LOW_STOCK_THRESHOLD, type VaultStockRow } from "@/components/admin-ops/admin-data";
import { money, moneyCompact } from "@/components/admin-ops/format";
import type { ReactNode } from "react";

export const metadata = { title: "Vault inventory" };

/* Stock heat per docs/CONVENTIONS.md §Voucher Vault — supply-pressure lanes. */

function heatChip(daysOfSupply: number): ReactNode {
  if (daysOfSupply < 6) return <Badge tone="danger">Critical stock</Badge>; /* burn lane */
  if (daysOfSupply < 12) return <Badge tone="warn">Low stock</Badge>; /* buffer 1–2×/wk */
  return <Badge tone="ok">Buffered</Badge>;
}

function expiryCell(row: VaultStockRow): ReactNode {
  if (row.daysToExpiry === null) return <span className="text-ink-faint">—</span>;
  if (row.daysToExpiry < 30) return <Badge tone="danger">{row.daysToExpiry} d</Badge>;
  if (row.daysToExpiry < 90) return <Badge tone="warn">{row.daysToExpiry} d</Badge>;
  return <Badge tone="neutral">{row.daysToExpiry} d</Badge>;
}

const totalAvailable = VAULT_STOCK.reduce((s, r) => s + r.available, 0);
const lowStock = VAULT_STOCK.filter((r) => r.available < VAULT_LOW_STOCK_THRESHOLD);
const expiringSoon = VAULT_STOCK.filter((r) => r.daysToExpiry !== null && r.daysToExpiry < 30);
const totalValue = VAULT_STOCK.reduce((s, r) => s + r.available * r.sellCents, 0);

export default function AdminVaultInventoryPage() {
  return (
    <AdminShell
      title="Vault inventory"
      subtitle="Encrypted code vault — real-time stock lanes, supply heat and expiry watch."
      actions={<Badge tone="accent">INVENTORY_MANAGER</Badge>}
    >
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Codes available" value={totalAvailable.toLocaleString("en-US")} sub="across 17 SKUs · reserved excluded" tint="card" />
        <StatTile label="Low-stock alerts" value={String(lowStock.length)} sub={`under ${VAULT_LOW_STOCK_THRESHOLD} codes on hand`} tint="blush" />
        <StatTile label="Expiring < 30 days" value={String(expiringSoon.length)} sub="burn-scheduled or clearance" tint="butter" />
        <StatTile label="Vault value" value={moneyCompact(totalValue)} sub="available × sell price (excluding reserved)" tint="sage" />
      </div>

      <div className="mt-5">
        <ScrollTable label="Vault stock by SKU">
          <Thead
            columns={[
              "SKU", "Product", "Tier", "Region", "Supplier",
              "Available", "Reserved", "Delivered", "Quarantined",
              "Sell", "Supply burn", "Stock health", "Expiry",
            ]}
          />
          <tbody>
            {VAULT_STOCK.map((r) => (
              <TRow key={r.sku}>
                <td className={`${TD_C} font-mono font-semibold`}>{r.sku}</td>
                <td className={TD_C}>{r.product}</td>
                <td className={TD_C}>{r.label}</td>
                <td className={`${TD_C} text-ink-soft`}>{r.region}</td>
                <td className={TD_C}>
                  <Link
                    href={`/admin/inventory/suppliers/${r.supplier}/circuit-breaker`}
                    className="text-accent underline-offset-2 hover:underline"
                  >
                    {r.supplier}
                  </Link>
                </td>
                <td className={`${TD_C} tnum font-semibold`}>{r.available.toLocaleString("en-US")}</td>
                <td className={`${TD_C} tnum text-ink-soft`}>{r.reserved.toLocaleString("en-US")}</td>
                <td className={`${TD_C} tnum text-ink-faint`}>{r.delivered.toLocaleString("en-US")}</td>
                <td className={`${TD_C} tnum ${r.quarantined > 0 ? "text-warn" : "text-ink-faint"}`}>
                  {r.quarantined.toLocaleString("en-US")}
                </td>
                <td className={`${TD_C} tnum`}>{money(r.sellCents)}</td>
                <td className={`${TD_C} tnum`}>{r.daysOfSupply.toFixed(1)} d</td>
                <td className={TD_C}>{heatChip(r.daysOfSupply)}</td>
                <td className={TD_C}>{expiryCell(r)}</td>
              </TRow>
            ))}
          </tbody>
        </ScrollTable>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <div className="flex items-start gap-2 rounded-tile bg-card-muted p-4 text-[13px] text-ink-soft">
          <Flame className="mt-0.5 size-4 shrink-0 text-warn" aria-hidden />
          <p>
            Heat chips follow the burn lane: <strong className="text-ink">Critical stock</strong> under 6 days of
            supply, <strong className="text-ink">Low stock</strong> 6–11 d, buffered beyond. Replenishment targets are
            owned by {lowStock.length} open rows today.
          </p>
        </div>
        <div className="flex items-start gap-2 rounded-tile bg-card-muted p-4 text-[13px] text-ink-soft">
          <Clock className="mt-0.5 size-4 shrink-0 text-warn" aria-hidden />
          <p>
            Every row shows a precomputed days-to-expiry signal; anything under 30 d is surfaced on{" "}
            <Link href="/admin/inventory/expirations" className="text-accent underline-offset-2 hover:underline">
              expirations watch
            </Link>
            . Serials are sealed — audit previews pin HMAC blind indexes only.
          </p>
        </div>
      </div>

      <p className="mt-3 flex items-center gap-2 text-2xs text-ink-faint">
        <ShieldCheck className="size-3.5" aria-hidden />
        Raw voucher payloads never leave the vault — counts on this page are state aggregates from voucher_states.
      </p>
    </AdminShell>
  );
}
