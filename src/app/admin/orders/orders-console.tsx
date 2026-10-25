"use client";

/* orders-console.tsx — filterable order table with saved views (demo, client-side). */

import { useMemo, useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { StatusPill } from "@/components/ui/status-pill";
import { ScrollTable, Thead, TRow, TD_C } from "@/components/admin-ops/dense-table";
import { money } from "@/components/admin-ops/format";
import type { OrderRow, OrderStatus } from "@/components/admin-ops/admin-data";

interface View {
  name: string;
  status: "all" | OrderStatus;
  channel: "all" | OrderRow["channel"];
  region: "all" | string;
}

const PRESET_VIEWS: View[] = [
  { name: "Ops triage", status: "failed", channel: "all", region: "all" },
  { name: "Fraud watch", status: "flagged", channel: "all", region: "all" },
  { name: "Live delivery", status: "delivering", channel: "all", region: "all" },
  { name: "Refund zone", status: "refunded", channel: "all", region: "all" },
];

const STATUSES: (OrderStatus | "all")[] = [
  "all", "pending", "awaiting_payment", "processing", "delivering", "delivered",
  "failed", "refunded", "under_review", "flagged",
];

function selectCls() {
  return "h-9 rounded-tile-md border border-line bg-card px-3 text-[13px] text-ink focus-visible:border-accent focus-visible:outline-hidden";
}

export function OrdersConsole({ orders }: { orders: OrderRow[] }) {
  const [view, setView] = useState<View>({ name: "", status: "all", channel: "all", region: "all" });
  const [saved, setSaved] = useState<View[]>(PRESET_VIEWS);
  const [query, setQuery] = useState("");

  const regions = useMemo(() => ["all", ...Array.from(new Set(orders.map((o) => o.region)))], [orders]);

  const filtered = orders.filter((o) => {
    if (view.status !== "all" && o.status !== view.status) return false;
    if (view.channel !== "all" && o.channel !== view.channel) return false;
    if (view.region !== "all" && o.region !== view.region) return false;
    if (query) {
      const hay = `${o.id} ${o.email} ${o.itemLabel} ${o.gateway} ${o.playerId}`.toLowerCase();
      if (!hay.includes(query.toLowerCase())) return false;
    }
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3 rounded-tile bg-card p-4 shadow-tile">
        <label className="flex flex-col gap-1">
          <span className="text-2xs font-semibold uppercase tracking-wider text-ink-soft">Status</span>
          <select value={view.status} onChange={(e) => setView((v) => ({ ...v, status: e.target.value as View["status"] }))} className={selectCls()}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s === "all" ? "All statuses" : s.replace(/_/g, " ")}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-2xs font-semibold uppercase tracking-wider text-ink-soft">Channel</span>
          <select value={view.channel} onChange={(e) => setView((v) => ({ ...v, channel: e.target.value as View["channel"] }))} className={selectCls()}>
            <option value="all">All channels</option>
            <option value="web">web</option>
            <option value="app">app</option>
            <option value="api">api</option>
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-2xs font-semibold uppercase tracking-wider text-ink-soft">Region</span>
          <select value={view.region} onChange={(e) => setView((v) => ({ ...v, region: e.target.value }))} className={selectCls()}>
            {regions.map((r) => (
              <option key={r} value={r}>{r === "all" ? "All regions" : r}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-1 flex-col gap-1">
          <span className="text-2xs font-semibold uppercase tracking-wider text-ink-soft">Search</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="order no, e-mail, SKU, gateway…"
            className={`h-9 w-full min-w-[16rem] rounded-tile-md border border-line bg-card px-3 text-[13px] text-ink placeholder:text-ink-faint focus-visible:border-accent focus-visible:outline-hidden`}
          />
        </label>
        <p className="tnum pb-1 text-2xs text-ink-faint">{filtered.length}/{orders.length} orders</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-2xs font-semibold uppercase tracking-wider text-ink-soft">Saved views:</span>
        {saved.map((s, i) => (
          <button
            key={`${s.name}-${i}`}
            type="button"
            onClick={() => setView({ ...s })}
            className="cursor-pointer"
          >
            <Badge tone="neutral" className="transition-colors hover:bg-accent-soft hover:text-accent">{s.name}</Badge>
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            const name = view.name || `View ${saved.length + 1}`;
            setSaved((prev) => [...prev, { ...view, name }]);
          }}
          className="cursor-pointer text-[13px] font-semibold text-accent underline-offset-2 hover:underline"
        >
          + Save current filters
        </button>
      </div>

      <ScrollTable label="Orders" minWidth="82rem">
        <Thead columns={["Order", "Status", "Customer", "Item", "Channel", "Region", "Amount", "Risk", "Flags", "Age"]} />
        <tbody>
          {filtered.map((o) => (
            <TRow key={o.id}>
              <td className={TD_C}>
                <Link href={`/admin/orders/${o.id}`} className="font-mono font-semibold text-accent underline-offset-2 hover:underline">
                  {o.id}
                </Link>
              </td>
              <td className={TD_C}><StatusPill status={o.status} /></td>
              <td className={`${TD_C} max-w-[16rem] truncate`} title={o.email}>{o.email}</td>
              <td className={`${TD_C} max-w-[18rem] truncate`} title={o.itemLabel}>{o.itemLabel}</td>
              <td className={`${TD_C} text-ink-soft`}>{o.channel}</td>
              <td className={`${TD_C} text-ink-soft`}>{o.region}</td>
              <td className={`${TD_C} tnum font-semibold`}>{money(o.amountCents)}</td>
              <td className={`${TD_C} tnum ${o.risk >= 80 ? "text-danger font-semibold" : o.risk >= 40 ? "text-warn" : "text-ink-faint"}`}>
                {o.risk}
              </td>
              <td className={TD_C}>
                {o.flags.length === 0 ? (
                  <span className="text-ink-faint">—</span>
                ) : (
                  <span className="flex flex-wrap gap-1">
                    {o.flags.map((f) => (
                      <Badge key={f} tone={o.risk >= 80 ? "danger" : "warn"}>{f}</Badge>
                    ))}
                  </span>
                )}
              </td>
              <td className={`${TD_C} tnum text-ink-soft`}>{o.age}</td>
            </TRow>
          ))}
          {filtered.length === 0 && (
            <tr>
              <td className={`${TD_C} text-center text-ink-faint`} colSpan={10}>No orders match the current view.</td>
            </tr>
          )}
        </tbody>
      </ScrollTable>
    </div>
  );
}
