/* PAGE-112 done — /admin/orders */

import { Search } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { ORDERS } from "@/components/admin-ops/admin-data";
import { OrdersConsole } from "./orders-console";

export const metadata = { title: "Orders console" };

export default function AdminOrdersPage() {
  const live = ORDERS.filter((o) => ["processing", "delivering", "failed", "under_review", "flagged"].includes(o.status)).length;
  return (
    <AdminShell
      title="Orders console"
      subtitle="Live order triage — statuses, channels, regions, saved views and flag badges."
      actions={
        <>
          <Badge tone="warn">{live} live</Badge>
          <Badge tone="neutral">{ORDERS.length} rows in window</Badge>
        </>
      }
    >
      <OrdersConsole orders={ORDERS} />

      <p className="mt-3 flex items-center gap-2 text-2xs text-ink-faint">
        <Search className="size-3.5" aria-hidden />
        Window is the last 48 h of demo data; click an order number to open its detail desk.
      </p>
    </AdminShell>
  );
}
