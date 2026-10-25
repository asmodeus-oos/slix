/* PAGE-111 done — /admin/inventory/expirations */

import { Flame, Clock } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { ScrollTable, Thead, TRow, StatTile, TD_C } from "@/components/admin-ops/dense-table";
import { EXPIRY_BATCHES, type ExpiryBatch } from "@/components/admin-ops/admin-data";
import { fmtDate, money, moneyCompact } from "@/components/admin-ops/format";
import Link from "next/link";

export const metadata = { title: "Expirations watch" };

function dispositionChip(d: ExpiryBatch["disposition"]) {
  const map: Record<ExpiryBatch["disposition"], { tone: "ok" | "warn" | "danger" | "neutral"; label: string }> = {
    maturing: { tone: "ok", label: "maturing" },
    "clearance-live": { tone: "warn", label: "clearance live" },
    catch: { tone: "warn", label: "needs catch-up" },
    "burn-scheduled": { tone: "danger", label: "burn scheduled" },
  };
  const c = map[d];
  return <Badge tone={c.tone}>{c.label}</Badge>;
}

export default function AdminExpirationsPage() {
  const bucket = (d: 7 | 30 | 90) => EXPIRY_BATCHES.filter((b) => b.bucketDays <= d);
  const d7 = bucket(7);
  const d30 = bucket(30);
  const sumCount = (rows: ExpiryBatch[]) => rows.reduce((s, b) => s + b.count, 0);
  const sumValue = (rows: ExpiryBatch[]) => rows.reduce((s, b) => s + b.valueCents, 0);
  const rows = [...EXPIRY_BATCHES].sort((a, b) => a.bucketDays - b.bucketDays);

  return (
    <AdminShell
      title="Expirations watch"
      subtitle="Codes decay in 7/30/90-day ledgers — clearance before burn, never surprise loss."
      actions={<Badge tone="danger" className="tnum">value at risk {moneyCompact(sumValue(rows))}</Badge>}
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <StatTile
          label="≤ 7 days"
          value={`${sumCount(d7).toLocaleString("en-US")} codes`}
          sub={`${moneyCompact(sumValue(d7))} at risk · ${d7.length} batches`}
          tint="blush"
        />
        <StatTile
          label="≤ 30 days"
          value={`${sumCount(d30).toLocaleString("en-US")} codes`}
          sub={`${moneyCompact(sumValue(d30))} at risk · ${d30.length} batches`}
          tint="butter"
        />
        <StatTile
          label="≤ 90 days"
          value={`${sumCount(rows).toLocaleString("en-US")} codes`}
          sub={`${moneyCompact(sumValue(rows))} at risk · ${rows.length} batches`}
          tint="card"
        />
      </div>

      <div className="mt-5">
        <ScrollTable label="Expiring voucher batches" minWidth="76rem">
          <Thead columns={["Batch", "SKU", "Product", "Codes", "Region", "Expires (UTC)", "Bucket", "Value at risk", "Supplier", "Disposition"]} />
          <tbody>
            {rows.map((b, i) => (
              <TRow key={`${b.id}-${b}-${i}`}>
                <td className={`${TD_C} font-mono font-semibold`}>{b.id}</td>
                <td className={`${TD_C} font-semibold`}>{b.sku}</td>
                <td className={TD_C}>{b.product}</td>
                <td className={`${TD_C} tnum`}>{b.count.toLocaleString("en-US")}</td>
                <td className={`${TD_C} text-ink-soft`}>{b.region}</td>
                <td className={`${TD_C} tnum font-mono text-2xs text-ink-soft`}>{fmtDate(b.expiresAt)}</td>
                <td className={`${TD_C} tnum`}>{b.bucketDays} d</td>
                <td className={`${TD_C} tnum font-semibold text-danger`}>{money(b.valueCents)}</td>
                <td className={TD_C}>
                  <Link href="/admin/inventory/suppliers" className="text-accent underline-offset-2 hover:underline">
                    {b.supplier}
                  </Link>
                </td>
                <td className={TD_C}>{dispositionChip(b.disposition)}</td>
              </TRow>
            ))}
          </tbody>
        </ScrollTable>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <div className="flex items-start gap-2 rounded-tile bg-card-muted p-4 text-[13px] text-ink-soft">
          <Clock className="mt-0.5 size-4 shrink-0 text-warn" aria-hidden />
          <p>
            Clearance codes move through the catalogue at a marker price (marked clearance, no margin) before
            burn day. Batches flagged <strong className="text-ink">needs catch-up</strong> missed their clearance
            window and need a manual pricing pass.
          </p>
        </div>
        <div className="flex items-start gap-2 rounded-tile bg-sand p-4 text-[13px] text-ink-soft">
          <Flame className="mt-0.5 size-4 shrink-0 text-danger" aria-hidden />
          <p>
            <strong className="text-ink">Burn schedule:</strong> nightly 02:00 UTC job shreds expired envelopes
            (AES key destroyed, blind index retained). Suppliers settle losses against next top-up within the
            30-day burn window.
          </p>
        </div>
      </div>
    </AdminShell>
  );
}
