"use client";

/* notif-matrix.tsx — rows + per-row resend (demo state) + channel health chips. */

import { useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollTable, Thead, TRow, TD_C } from "@/components/admin-ops/dense-table";
import { fmtDateTime } from "@/components/admin-ops/format";
import type { NotifStatus } from "@/components/admin-ops/admin-data";

interface Row {
  orderNumber: string;
  event: string;
  channel: string;
  provider: string;
  status: string;
  detail: string;
  at: string;
  nextRetry: string | null;
}

function statusChip(status: NotifStatus | string) {
  const map: Record<string, "ok" | "warn" | "danger" | "neutral"> = {
    delivered: "ok",
    sent: "ok",
    retrying: "warn",
    failed: "danger",
  };
  return <Badge tone={map[status] ?? "neutral"}>{status}</Badge>;
}

export function NotificationMatrix({ rows }: { rows: Row[] }) {
  const [overrides, setOverrides] = useState<Record<number, NotifStatus>>({});
  const patch = (i: number, s: NotifStatus) => setOverrides((prev) => ({ ...prev, [i]: s }));

  const channels = Array.from(new Set(rows.map((r) => r.channel)));
  const health = (ch: string) => {
    const rs = rows.filter((r) => r.channel === ch && r.status !== "delivered" && r.status !== "sent");
    if (rs.length === 0) return <Badge tone="ok">{ch} healthy</Badge>;
    return <Badge tone="warn">{ch} · {rs.length} pending</Badge>;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {channels.map((ch) => (
          <span key={ch}>{health(ch)}</span>
        ))}
      </div>

      <ScrollTable label="Notification delivery rows" minWidth="80rem">
        <Thead columns={["Order", "Event", "Channel", "Provider", "Status", "Detail", "When (UTC)", "Next retry", "Resend"]} />
        <tbody>
          {rows.map((r, i) => {
            const status = overrides[i] ?? (r.status as NotifStatus);
            const resendable = status === "failed" || status === "retrying";
            return (
              <TRow key={`${r.orderNumber}-${i}`} className={overrides[i] ? "bg-card-muted/60" : ""}>
                <td className={TD_C}>
                  <Link href={`/admin/orders/${r.orderNumber}`} className="tnum font-mono text-2xs text-accent underline-offset-2 hover:underline">
                    {r.orderNumber}
                  </Link>
                </td>
                <td className={`${TD_C} text-ink-soft`}>{r.event.replace(/_/g, " ")}</td>
                <td className={TD_C}><Badge tone="neutral">{r.channel}</Badge></td>
                <td className={`${TD_C} text-ink-soft`}>{r.provider}</td>
                <td className={TD_C}>{statusChip(status)}</td>
                <td className={`${TD_C} max-w-[24rem] truncate`} title={r.detail}>{r.detail}</td>
                <td className={`${TD_C} tnum font-mono text-2xs text-ink-faint`}>{fmtDateTime(r.at)}</td>
                <td className={`${TD_C} tnum font-mono text-2xs ${r.nextRetry ? "text-warn" : "text-ink-faint"}`}>
                  {overrides[i] === "sent" ? "scheduled" : r.nextRetry ? fmtDateTime(r.nextRetry) : "—"}
                </td>
                <td className={TD_C}>
                  {resendable || overrides[i] === "sent" ? (
                    overrides[i] === "sent" ? (
                      <Badge tone="ok">re-queued</Badge>
                    ) : (
                      <Button size="sm" variant="secondary" onClick={() => patch(i, "sent")}>
                        Resend
                      </Button>
                    )
                  ) : (
                    <span className="text-ink-faint">—</span>
                  )}
                </td>
              </TRow>
            );
          })}
        </tbody>
      </ScrollTable>
    </div>
  );
}
