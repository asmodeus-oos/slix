/* /admin — KVIST-style Backoffice Overview Dashboard */

import Link from "next/link";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { Tile } from "@/components/ui/tile";
import { StatusPill } from "@/components/ui/status-pill";
import { Zap, ArrowRight } from "@/components/icon";
import { ORDERS } from "@/components/admin-ops/admin-data";
import { money } from "@/components/admin-ops/format";

export const metadata = { title: "Admin Overview — Slix" };

const KPIS = [
  {
    label: "Total Revenue (24h)",
    value: "$48,290.00",
    delta: "+12.4%",
    deltaTone: "ok" as const,
    sub: "vs $42,960 yesterday",
    tint: "sand" as const,
  },
  {
    label: "Delivered Orders",
    value: "1,420",
    delta: "+8.1%",
    deltaTone: "ok" as const,
    sub: "99.7% automated under 60s",
    tint: "sky" as const,
  },
  {
    label: "Active Cart Sessions",
    value: "384",
    delta: "+22.5%",
    deltaTone: "ok" as const,
    sub: "peak evening traffic",
    tint: "butter" as const,
  },
  {
    label: "Fulfillment SLA",
    value: "24.8s",
    delta: "-3.2s faster",
    deltaTone: "ok" as const,
    sub: "supplier route circuit closed",
    tint: "sage" as const,
  },
];

const LIVE_EVENTS = [
  { user: "Shadow_9x", item: "PUBG Mobile · 1,800 UC", amount: 2499, status: "delivered", time: "just now", id: "SLX-2026-012489" },
  { user: "AyaanB", item: "Free Fire · 1,060 Diamonds", amount: 999, status: "delivered", time: "18s ago", id: "SLX-2026-012488" },
  { user: "mmr_best", item: "Mobile Legends · 706 Diamonds", amount: 1499, status: "processing", time: "42s ago", id: "SLX-2026-012487" },
  { user: "Zer0cool", item: "Roblox · 1,700 Robux", amount: 1999, status: "delivered", time: "1m ago", id: "SLX-2026-012486" },
  { user: "L1lys", item: "Steam Wallet · $20 card", amount: 2000, status: "delivered", time: "2m ago", id: "SLX-2026-012485" },
];

const SUPPLIERS = [
  { name: "SmileOne Global", route: "PUBG / MLBB", ping: "42ms", health: "healthy", activeOrders: 84 },
  { name: "UniPin Direct", route: "Free Fire / CODM", ping: "56ms", health: "healthy", activeOrders: 62 },
  { name: "CodaShop Gateway", route: "Genshin / Valorant", ping: "68ms", health: "healthy", activeOrders: 41 },
  { name: "Vault Direct (AES)", route: "Digital Gift Cards", ping: "4ms", health: "healthy", activeOrders: 119 },
];

export default function AdminDashboardPage() {
  const recentOrders = ORDERS.slice(0, 6);

  return (
    <AdminShell
      title="Live Backoffice"
      subtitle="Real-time ecosystem overview, automated fulfillment pipeline, and supplier telemetry."
      actions={
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 rounded-full border border-line/60 bg-card px-3.5 py-1.5 shadow-sm">
            <span className="relative grid size-2 place-items-center">
              <span className="absolute size-2 animate-ping rounded-full bg-ok/70" />
              <span className="size-2 rounded-full bg-ok" />
            </span>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-ink">
              Worker cluster healthy
            </span>
          </div>
          <Link
            href="/admin/orders"
            className="inline-flex h-9 items-center justify-center rounded-full bg-ink px-4 text-[13px] font-medium text-canvas hover:bg-ink/85 transition-colors"
          >
            All orders →
          </Link>
        </div>
      }
    >
      {/* ── KPI Metric Cards in KVIST Bento Style ─────────────────────────── */}
      <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {KPIS.map((kpi) => (
          <Tile
            key={kpi.label}
            tint={kpi.tint}
            className="flex flex-col justify-between p-5 rounded-[28px] border border-line/60 shadow-tile transition-all hover:shadow-lift hover:-translate-y-0.5"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
                {kpi.label}
              </span>
              <Badge tone={kpi.deltaTone} dot={false} className="font-mono text-[10px]">
                {kpi.delta}
              </Badge>
            </div>
            <div className="mt-4">
              <p className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                {kpi.value}
              </p>
              <p className="mt-1 text-[12px] text-ink-soft">
                {kpi.sub}
              </p>
            </div>
          </Tile>
        ))}
      </div>

      {/* ── Two-Column Layout: Live Telemetry & Recent Orders ───────────────── */}
      <div className="grid gap-4 lg:grid-cols-12 mt-4">
        {/* Left: Live Order Feed (7 Cols) */}
        <Tile tint="card" className="lg:col-span-7 p-6 rounded-[28px] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-line/60">
              <div className="flex items-center gap-2.5">
                <span className="relative grid size-2 place-items-center">
                  <span className="absolute size-2 animate-ping rounded-full bg-ok/70" />
                  <span className="size-2 rounded-full bg-ok" />
                </span>
                <h2 className="font-display text-xl font-bold tracking-tight text-ink">
                  Live Dispatch Feed
                </h2>
              </div>
              <span className="font-mono text-[11px] uppercase tracking-wider text-ink-faint">
                Live stream
              </span>
            </div>

            <div className="mt-4 space-y-2.5">
              {LIVE_EVENTS.map((evt) => (
                <div
                  key={evt.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-line/60 bg-canvas/50 p-3.5 transition-colors hover:bg-canvas"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/admin/orders/${evt.id}`}
                        className="font-mono text-[12px] font-bold text-accent hover:underline"
                      >
                        {evt.id}
                      </Link>
                      <span className="text-[12px] text-ink-faint">·</span>
                      <span className="text-[12px] font-medium text-ink-soft">{evt.user}</span>
                    </div>
                    <p className="mt-0.5 truncate text-[14px] font-semibold text-ink">
                      {evt.item}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-display font-bold text-ink text-[15px]">
                      {money(evt.amount)}
                    </p>
                    <p className="font-mono text-[11px] text-ink-faint">{evt.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-line/60 flex items-center justify-between">
            <span className="text-[13px] text-ink-soft">
              Real-time orders processed by BullMQ fulfillment workers
            </span>
            <Link
              href="/admin/orders"
              className="text-[13px] font-semibold text-accent hover:underline inline-flex items-center gap-1"
            >
              Inspect all rows <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </Tile>

        {/* Right: Supplier Route Health & Gateways (5 Cols) */}
        <Tile tint="card" className="lg:col-span-5 p-6 rounded-[28px] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-line/60">
              <h2 className="font-display text-xl font-bold tracking-tight text-ink">
                Supplier Gateways
              </h2>
              <Link
                href="/admin/inventory/suppliers"
                className="font-mono text-[11px] uppercase tracking-wider text-accent hover:underline"
              >
                Telemetry →
              </Link>
            </div>

            <div className="mt-4 space-y-3">
              {SUPPLIERS.map((sup) => (
                <div
                  key={sup.name}
                  className="rounded-2xl border border-line/60 bg-canvas/50 p-3.5 transition-colors hover:bg-canvas"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[14px] text-ink">{sup.name}</span>
                    <Badge tone="ok" className="font-mono text-[10px]">
                      {sup.health}
                    </Badge>
                  </div>
                  <div className="mt-2 flex items-center justify-between font-mono text-[11px] text-ink-soft">
                    <span>{sup.route}</span>
                    <span>{sup.ping} · {sup.activeOrders} active</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 rounded-2xl bg-accent-soft p-4 border border-accent/20">
            <div className="flex items-start gap-3">
              <Zap className="size-5 text-accent shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[13px] text-ink">Autonomous Failover Active</p>
                <p className="mt-0.5 text-[12px] text-ink-soft leading-relaxed">
                  If any supplier circuit breaker trips, routing walks to secondary gateway in &lt;100ms.
                </p>
              </div>
            </div>
          </div>
        </Tile>
      </div>

      {/* ── Recent Orders Table Surface ───────────────────────────────────── */}
      <div className="mt-4">
        <Tile tint="card" className="p-6 rounded-[28px]">
          <div className="flex items-center justify-between pb-4 border-b border-line/60">
            <div>
              <h2 className="font-display text-xl font-bold tracking-tight text-ink">
                Recent Orders Triage
              </h2>
              <p className="text-[13px] text-ink-soft mt-0.5">
                Last batch across Web, App, and Partner API channels
              </p>
            </div>
            <Link
              href="/admin/orders"
              className="inline-flex h-9 items-center rounded-full border border-line bg-canvas px-4 text-[13px] font-medium text-ink hover:bg-card transition-colors"
            >
              Filter table
            </Link>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-line font-mono text-[11px] uppercase tracking-[0.12em] text-ink-soft">
                  <th className="pb-3 font-semibold">Order</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold">Customer</th>
                  <th className="pb-3 font-semibold">Product</th>
                  <th className="pb-3 font-semibold text-right">Amount</th>
                  <th className="pb-3 font-semibold text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60">
                {recentOrders.map((o) => (
                  <tr key={o.id} className="transition-colors hover:bg-canvas/40">
                    <td className="py-3 font-mono font-semibold text-accent">
                      <Link href={`/admin/orders/${o.id}`} className="hover:underline">
                        {o.id}
                      </Link>
                    </td>
                    <td className="py-3">
                      <StatusPill status={o.status} />
                    </td>
                    <td className="py-3 max-w-[14rem] truncate text-ink-soft">
                      {o.email}
                    </td>
                    <td className="py-3 max-w-[16rem] truncate font-medium text-ink">
                      {o.itemLabel}
                    </td>
                    <td className="py-3 text-right font-display font-semibold text-ink">
                      {money(o.amountCents)}
                    </td>
                    <td className="py-3 text-right font-mono text-[11px] text-ink-faint">
                      {o.age}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Tile>
      </div>
    </AdminShell>
  );
}
