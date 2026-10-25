/* PAGE-116 done — /admin/orders/batch */

import { Refresh, Zap } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { ORDERS } from "@/components/admin-ops/admin-data";
import { BatchConsole } from "./batch-console";

export const metadata = { title: "Batch operations" };

export default function AdminBatchPage() {
  const failed = ORDERS.filter((o) => o.status === "failed").length;
  const deliverable = ORDERS.filter((o) => o.status === "delivered").length;
  return (
    <AdminShell
      title="Batch operations"
      subtitle="Bulk refunds, mass receipt resends and CSV exports — dry-run always comes first."
      actions={
        <>
          <Badge tone="danger">{failed} failed</Badge>
          <Badge tone="ok">{deliverable} resendable</Badge>
        </>
      }
    >
      <BatchConsole orders={ORDERS} />

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <div className="flex items-start gap-2 rounded-tile bg-card-muted p-4 text-[13px] text-ink-soft">
          <Zap className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
          <p>
            Refund batches run ledger-first: every row gets a matching D/C journal line and the batch totals
            must balance before commit. Partial + already-refunded amounts are pre-deducted per order.
          </p>
        </div>
        <div className="flex items-start gap-2 rounded-tile bg-card-muted p-4 text-[13px] text-ink-soft">
          <Refresh className="mt-0.5 size-4 shrink-0 text-warn" aria-hidden />
          <p>
            Resend batches are keyed on item_number so a repeat pass stays idempotent. Exports mask PII at
            build time — e-mails ship obfuscated, addresses and device signals are excluded by policy.
          </p>
        </div>
      </div>
    </AdminShell>
  );
}
