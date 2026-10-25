/* PAGE-114 done — /admin/fulfillment/queue */

import { Clock, Refresh } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { QUEUE_JOBS, QUEUE_WORKERS } from "@/components/admin-ops/admin-data";
import { QueueBoard } from "./queue-board";

export const metadata = { title: "Fulfillment queue" };

export default function AdminQueuePage() {
  const live = QUEUE_JOBS.filter((j) => j.state === "running" || j.state === "retrying").length;
  const held = QUEUE_JOBS.filter((j) => j.state === "needs_manual").length;
  return (
    <AdminShell
      title="Fulfillment queue"
      subtitle="BullMQ-backed item queue — leases, retries, dead-letters and worker fleet."
      actions={
        <>
          <Badge tone="warn">{held} held</Badge>
          <Badge tone="accent">{live} in flight</Badge>
        </>
      }
    >
      <QueueBoard jobs={QUEUE_JOBS} />

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Workers", value: `${QUEUE_WORKERS.active} active · ${QUEUE_WORKERS.idle} idle`, sub: QUEUE_WORKERS.bullVersion, icon: Refresh },
          { label: "Concurrency", value: String(QUEUE_WORKERS.concurrency), sub: "max parallel leases", icon: Refresh },
          { label: "Queue depth", value: String(QUEUE_WORKERS.queueDepth), sub: "waiting items", icon: Clock },
          { label: "Delivery p50", value: `${QUEUE_WORKERS.p50LatencyMs} ms`, sub: `Redis ${QUEUE_WORKERS.redisMemory}`, icon: Clock },
        ].map((t) => (
          <div key={t.label} className="rounded-tile bg-card p-4 shadow-tile">
            <p className="flex items-center gap-1.5 text-2xs font-semibold uppercase tracking-wider text-ink-soft">
              <t.icon className="size-3.5" aria-hidden /> {t.label}
            </p>
            <p className="tnum font-display mt-1 text-2xl font-bold text-ink">{t.value}</p>
            <p className="text-2xs text-ink-faint">{t.sub}</p>
          </div>
        ))}
      </div>
    </AdminShell>
  );
}
