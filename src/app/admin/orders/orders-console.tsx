"use client";

/* orders-console.tsx — KVIST Backoffice filterable order table with quick inspection drawer */

import { useMemo, useState } from "react";
import Link from "next/link";
import { StatusPill } from "@/components/ui/status-pill";
import { ScrollTable, Thead, TRow, TD_C } from "@/components/admin-ops/dense-table";
import { money } from "@/components/admin-ops/format";
import { Search, Close, Check, ArrowRight } from "@/components/icon";
import type { OrderRow, OrderStatus } from "@/components/admin-ops/admin-data";

const STATUS_TABS: { id: "all" | OrderStatus; label: string }[] = [
  { id: "all", label: "All" },
  { id: "processing", label: "Processing" },
  { id: "delivering", label: "Delivering" },
  { id: "delivered", label: "Delivered" },
  { id: "flagged", label: "Flagged" },
  { id: "failed", label: "Failed" },
];

export function OrdersConsole({ orders: initialOrders }: { orders: OrderRow[] }) {
  const [orders, setOrders] = useState<OrderRow[]>(initialOrders);
  const [activeTab, setActiveTab] = useState<"all" | OrderStatus>("all");
  const [query, setQuery] = useState("");
  const [inspectedOrder, setInspectedOrder] = useState<OrderRow | null>(null);

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: orders.length };
    for (const t of STATUS_TABS) {
      if (t.id !== "all") {
        map[t.id] = orders.filter((o) => o.status === t.id).length;
      }
    }
    return map;
  }, [orders]);

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      if (activeTab !== "all" && o.status !== activeTab) return false;
      if (query.trim()) {
        const q = query.toLowerCase().trim();
        const hay = `${o.id} ${o.email} ${o.itemLabel} ${o.gateway} ${o.playerId}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, activeTab, query]);

  const advanceStatus = (orderId: string, nextStatus: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
    );
    if (inspectedOrder && inspectedOrder.id === orderId) {
      setInspectedOrder((prev) => (prev ? { ...prev, status: nextStatus } : null));
    }
  };

  return (
    <div className="space-y-4 w-full">
      {/* ── Top Search & Pill Bar (Matching KVIST Orders Header) ───────────── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Status Pill Tabs */}
        <div className="overflow-x-auto pb-1 [scrollbar-width:none]">
          <div role="tablist" aria-label="Filter by status" className="flex w-max gap-1.5 rounded-full bg-card p-1.5 border border-line/60 shadow-tile">
            {STATUS_TABS.map((t) => {
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(t.id)}
                  className={`relative isolate flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium transition-all duration-300 ${
                    active ? "bg-ink text-canvas shadow-sm" : "text-ink-soft hover:text-ink hover:bg-canvas"
                  }`}
                >
                  <span>{t.label}</span>
                  <span className={`rounded-full px-1.5 py-0.2 text-[11px] font-mono ${active ? "bg-canvas/20 text-canvas" : "bg-canvas text-ink-soft"}`}>
                    {counts[t.id] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Search input pill */}
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-soft" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search order, player, email…"
            className="h-10 w-full rounded-full border border-line/70 bg-card pl-10 pr-4 text-[13px] text-ink outline-none transition-shadow focus:border-ink focus:ring-2 focus:ring-ink"
          />
        </div>
      </div>

      {/* ── Dense Orders Table ─────────────────────────────────────────────── */}
      <ScrollTable label="Orders" minWidth="76rem">
        <Thead columns={["Order", "Status", "Customer", "Item", "Channel", "Amount", "Risk", "Placed", "Action"]} />
        <tbody>
          {filtered.map((o) => (
            <TRow key={o.id}>
              <td className={TD_C}>
                <button
                  type="button"
                  onClick={() => setInspectedOrder(o)}
                  className="font-mono font-semibold text-accent underline-offset-2 hover:underline cursor-pointer"
                >
                  {o.id}
                </button>
              </td>
              <td className={TD_C}><StatusPill status={o.status} /></td>
              <td className={`${TD_C} max-w-[15rem] truncate`} title={o.email}>
                <div className="flex items-center gap-2">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-canvas text-[10px] font-bold text-ink">
                    {o.email.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="truncate">{o.email}</span>
                </div>
              </td>
              <td className={`${TD_C} max-w-[16rem] truncate`} title={o.itemLabel}>
                {o.itemLabel}
              </td>
              <td className={`${TD_C} font-mono text-[12px] text-ink-soft`}>{o.channel}</td>
              <td className={`${TD_C} tnum font-semibold`}>{money(o.amountCents)}</td>
              <td className={`${TD_C} tnum ${o.risk >= 80 ? "text-danger font-semibold" : o.risk >= 40 ? "text-warn" : "text-ink-faint"}`}>
                {o.risk}
              </td>
              <td className={`${TD_C} font-mono text-[11px] text-ink-soft`}>{o.age}</td>
              <td className={TD_C}>
                {o.status === "processing" ? (
                  <button
                    type="button"
                    onClick={() => advanceStatus(o.id, "delivering")}
                    className="inline-flex h-7 items-center rounded-full bg-canvas px-3 text-[11px] font-semibold text-ink border border-line hover:bg-ink hover:text-canvas transition-colors"
                  >
                    Mark delivering →
                  </button>
                ) : o.status === "delivering" ? (
                  <button
                    type="button"
                    onClick={() => advanceStatus(o.id, "delivered")}
                    className="inline-flex h-7 items-center rounded-full bg-ok/10 px-3 text-[11px] font-semibold text-ok border border-ok/30 hover:bg-ok hover:text-white transition-colors"
                  >
                    Complete ✓
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setInspectedOrder(o)}
                    className="text-[12px] text-ink-soft hover:text-ink underline-offset-2 hover:underline"
                  >
                    Inspect
                  </button>
                )}
              </td>
            </TRow>
          ))}
        </tbody>
      </ScrollTable>

      {/* ── Side Inspection Drawer matching KVIST Orders-B8L_MFeM.js ───────── */}
      {inspectedOrder && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={`Order ${inspectedOrder.id}`}>
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-ink/25 backdrop-blur-xs transition-opacity"
            onClick={() => setInspectedOrder(null)}
          />

          {/* Drawer container */}
          <aside className="tile relative z-10 m-0 flex h-full w-full sm:m-3 sm:h-[calc(100%-1.5rem)] sm:w-[min(480px,calc(100vw-24px))] flex-col rounded-none sm:rounded-[32px] border border-line bg-card p-6 shadow-lift overflow-y-auto">
            {/* Header */}
            <div className="flex items-start justify-between border-b border-line pb-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-soft">
                  Order Details
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink">
                  {inspectedOrder.id}
                </h2>
                <p className="mt-0.5 text-[12px] text-ink-soft">
                  Placed {inspectedOrder.age} · via {inspectedOrder.gateway}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectedOrder(null)}
                className="grid size-10 place-items-center rounded-full bg-canvas text-ink transition-transform hover:rotate-90"
                aria-label="Close drawer"
              >
                <Close className="size-4" aria-hidden />
              </button>
            </div>

            {/* Stepper progress */}
            <div className="mt-6 rounded-2xl bg-canvas p-4 border border-line/60">
              <p className="font-mono text-[11px] uppercase tracking-wider text-ink-soft mb-3">Fulfillment status</p>
              <div className="space-y-3">
                {[
                  { label: "Payment Authorized", done: true },
                  { label: "Vault Code Reserved", done: inspectedOrder.status !== "pending" },
                  { label: "Carrier Dispatch", done: ["delivering", "delivered"].includes(inspectedOrder.status) },
                  { label: "Delivered to Player", done: inspectedOrder.status === "delivered" },
                ].map((s, idx) => (
                  <div key={s.label} className="flex items-center gap-3">
                    <span className={`grid size-6 place-items-center rounded-full text-[11px] font-bold ${s.done ? "bg-ink text-canvas" : "bg-card border border-line text-ink-faint"}`}>
                      {s.done ? <Check className="size-3" strokeWidth={3} /> : idx + 1}
                    </span>
                    <span className={`text-[13px] ${s.done ? "font-medium text-ink" : "text-ink-soft"}`}>
                      {s.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Customer & Item details */}
            <div className="mt-4 space-y-3">
              <div className="rounded-2xl bg-canvas p-4 border border-line/60">
                <p className="font-mono text-[11px] uppercase tracking-wider text-ink-soft">Player & Account</p>
                <p className="font-medium text-[14px] text-ink mt-1">{inspectedOrder.email}</p>
                <p className="text-[13px] text-ink-soft mt-0.5">Player ID: <span className="font-mono text-ink font-semibold">{inspectedOrder.playerId || "—"}</span></p>
                <p className="text-[12px] text-ink-soft">Region: {inspectedOrder.region} · Channel: {inspectedOrder.channel}</p>
              </div>

              <div className="rounded-2xl bg-canvas p-4 border border-line/60">
                <p className="font-mono text-[11px] uppercase tracking-wider text-ink-soft">Voucher / Item</p>
                <p className="font-medium text-[14px] text-ink mt-1">{inspectedOrder.itemLabel}</p>
                <div className="flex items-center justify-between border-t border-line/50 mt-3 pt-3">
                  <span className="text-[13px] text-ink-soft">Total</span>
                  <span className="font-display text-xl font-bold text-ink">{money(inspectedOrder.amountCents)}</span>
                </div>
              </div>
            </div>

            {/* Actions footer */}
            <div className="mt-auto pt-6 flex flex-col gap-2">
              {inspectedOrder.status === "processing" && (
                <button
                  type="button"
                  onClick={() => advanceStatus(inspectedOrder.id, "delivering")}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ink font-semibold text-canvas transition-transform active:scale-[0.98]"
                >
                  <span>Mark as Delivering</span>
                  <ArrowRight className="size-4" aria-hidden />
                </button>
              )}
              {inspectedOrder.status === "delivering" && (
                <button
                  type="button"
                  onClick={() => advanceStatus(inspectedOrder.id, "delivered")}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ok font-semibold text-white transition-transform active:scale-[0.98]"
                >
                  <Check className="size-4" strokeWidth={3} aria-hidden />
                  <span>Mark as Delivered</span>
                </button>
              )}
              <Link
                href={`/admin/orders/${inspectedOrder.id}`}
                className="inline-flex h-11 w-full items-center justify-center rounded-full border border-line bg-canvas text-[13px] font-medium text-ink hover:bg-card"
              >
                Open Full Order Desk →
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
