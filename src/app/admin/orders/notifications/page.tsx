/* PAGE-120 done — /admin/orders/notifications */

import { Refresh } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { NOTIF_ROWS } from "@/components/admin-ops/admin-data";
import { NotificationMatrix } from "./notif-matrix";

export const metadata = { title: "Notifications hub" };

export default function AdminNotificationsPage() {
  const failed = NOTIF_ROWS.filter((r) => r.status === "failed").length;
  const retrying = NOTIF_ROWS.filter((r) => r.status === "retrying").length;
  return (
    <AdminShell
      title="Notifications hub"
      subtitle="Receipts, code deliveries, refund notices — per-channel delivery health."
      actions={
        <>
          {failed > 0 && <Badge tone="danger">{failed} failed</Badge>}
          {retrying > 0 && <Badge tone="warn">{retrying} retrying</Badge>}
          <Badge tone="neutral">{NOTIF_ROWS.length} rows</Badge>
        </>
      }
    >
      <NotificationMatrix rows={NOTIF_ROWS} />

      <div className="mt-4 flex items-start gap-2 rounded-tile bg-card-muted p-4 text-[13px] text-ink-soft">
        <Refresh className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
        <p>
          Failed carrier deliveries (sanctioned regions, relay outages) stay failed until an operator retries —
          the resend button re-queues without touching order state. Webhook health is monitored by the same
          alerting fan-out as stock rules.
        </p>
      </div>
    </AdminShell>
  );
}
