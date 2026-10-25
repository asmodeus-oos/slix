/* PAGE-113 done — /admin/orders/[id] */

import { notFound } from "next/navigation";
import { User, Wallet, Gamepad, Zap } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { StatusPill } from "@/components/ui/status-pill";
import { Tile } from "@/components/ui/tile";
import { ScrollTable, Thead, TRow, TD_C } from "@/components/admin-ops/dense-table";
import { getOrder, ORDERS } from "@/components/admin-ops/admin-data";
import { fmtDateTime, money } from "@/components/admin-ops/format";
import { OrderActions } from "./order-actions";

export const metadata = { title: "Order desk" };

/* Demo demo-orders are fully enumerable — prerender every detail route
   at build; an unknown id at runtime falls through to on-demand render. */
export function generateStaticParams() {
  return ORDERS.map((o) => ({ id: o.id }));
}

export default async function AdminOrderDetailPage(props: PageProps<"/admin/orders/[id]">) {
  const { id } = await props.params;
  const order = getOrder(id);
  if (!order) notFound();

  const timelineTone = (s: string) => (s === "ok" ? "bg-ok" : s === "warn" ? "bg-warn" : s === "danger" ? "bg-danger" : "bg-ink-faint");

  return (
    <AdminShell
      title={`Order ${order.id}`}
      subtitle={`${order.itemLabel} · ${money(order.amountCents)} · ${order.age}`}
      actions={
        <>
          <StatusPill status={order.status} />
          <Badge tone={order.risk >= 80 ? "danger" : order.risk >= 40 ? "warn" : "neutral"}>risk {order.risk}</Badge>
        </>
      }
    >
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <Tile tint="card" className="p-5">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink">
              <Wallet className="size-4 text-accent" aria-hidden /> Payment
            </h2>
            <dl className="tnum space-y-1.5 text-[13px]">
              <div className="flex justify-between border-b border-line pb-1.5">
                <dt className="text-ink-soft">Gateway</dt>
                <dd className="font-semibold text-ink">{order.gateway} · <span className="font-mono">{order.gatewayTxn}</span></dd>
              </div>
              <div className="flex justify-between"><dt className="text-ink-soft">Captured</dt><dd className="font-semibold text-ink">{money(order.amountCents)}</dd></div>
              <div className="flex justify-between"><dt className="text-ink-soft">Gateway fee</dt><dd className="text-ink">{money(order.feeCents)}</dd></div>
              <div className="flex justify-between border-b border-line pb-1.5"><dt className="text-ink-soft">Tax</dt><dd className="text-ink">{money(order.taxCents)}</dd></div>
              <div className="flex justify-between border-b border-line pb-1.5">
                <dt className="text-ink-soft">Ledger trail</dt>
                <dd className="text-ink-soft">refunded {money(order.refund.alreadyRefundedCents)} · wallet {money(order.refund.walletCreditedCents)}</dd>
              </div>
              {order.refund.note && (
                <p className="pt-1 text-2xs text-ink-faint">{order.refund.note}</p>
              )}
            </dl>
          </Tile>

          <ScrollTable label="Order items" minWidth="46rem">
            <Thead columns={["Item", "Denomination", "Qty", "Unit price", "Delivery", "Player ref", "State"]} />
            <tbody>
              {order.items.map((it) => (
                <TRow key={it.itemNumber}>
                  <td className={`${TD_C} font-mono text-2xs font-semibold`}>{it.itemNumber}</td>
                  <td className={`${TD_C} font-semibold`}>{it.denomination}</td>
                  <td className={`${TD_C} tnum`}>{it.qty}</td>
                  <td className={`${TD_C} tnum`}>{money(it.unitPriceCents)}</td>
                  <td className={`${TD_C} text-ink-soft`}>{it.deliveryKind.replace(/_/g, " ")}</td>
                  <td className={`${TD_C} tnum font-mono text-2xs`}>{it.playerRef.playerId}</td>
                  <td className={TD_C}><Badge tone={it.state === "delivered" ? "ok" : it.state === "needs_manual" ? "danger" : "neutral"}>{it.state}</Badge></td>
                </TRow>
              ))}
            </tbody>
          </ScrollTable>

          <Tile tint="card" className="p-5">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink">
              <Zap className="size-4 text-accent" aria-hidden /> Fulfillment timeline
            </h2>
            <ol>
              {order.timeline.map((step, i) => (
                <li key={i} className="relative flex gap-3 pb-4 last:pb-0">
                  {i < order.timeline.length - 1 && (
                    <span aria-hidden className={`absolute left-[7px] top-5 h-[calc(100%-1rem)] w-px ${step.state === "danger" ? "bg-danger/40" : "bg-line"}`} />
                  )}
                  <span aria-hidden className={`relative z-10 mt-1.5 size-3.5 shrink-0 rounded-pill ${timelineTone(step.state)}`} />
                  <div className="min-w-0 flex-1">
                    <p className="tnum font-mono text-2xs text-ink-faint">{fmtDateTime(step.at)}</p>
                    <p className="text-[13px] font-semibold text-ink">{step.label}</p>
                    <p className="text-[13px] text-ink-soft">{step.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Tile>
        </div>

        <div className="space-y-4 lg:col-span-4">
          <Tile tint="sand" className="p-5">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink">
              <User className="size-4 text-accent" aria-hidden /> Customer & device
            </h2>
            <dl className="tnum space-y-1.5 text-[13px]">
              <div className="flex justify-between"><dt className="text-ink-soft">E-mail</dt><dd className="max-w-[12rem] truncate font-semibold text-ink" title={order.email}>{order.email}</dd></div>
              <div className="flex justify-between"><dt className="text-ink-soft">Player</dt><dd className="font-semibold text-ink">{order.nickname}</dd></div>
              <div className="flex justify-between"><dt className="text-ink-soft">Player ID</dt><dd className="font-mono text-ink">{order.playerId}</dd></div>
              <div className="flex justify-between"><dt className="text-ink-soft">IP · Geo</dt><dd className="font-mono text-2xs text-ink">{order.device.ip} · {order.device.geo}</dd></div>
              <div className="flex justify-between"><dt className="text-ink-soft">Fingerprint</dt><dd className="font-mono text-2xs text-ink">{order.device.fingerprint}</dd></div>
            </dl>
            <ul className="mt-3 space-y-1 text-2xs text-ink-soft">
              {order.device.signals.map((s) => (
                <li key={s} className="flex items-start gap-1.5">
                  <span aria-hidden className="mt-1 size-1 shrink-0 rounded-pill bg-current opacity-70" />
                  {s}
                </li>
              ))}
            </ul>
          </Tile>

          <Tile tint="butter" className="p-5">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink">
              <Gamepad className="size-4 text-accent" aria-hidden /> Actions
            </h2>
            <OrderActions
              orderId={order.id}
              status={order.status}
              supplier={order.supplier}
              queueHint={`lease key = item_number (${order.items[0]?.itemNumber ?? "—"})`}
            />
          </Tile>
        </div>
      </div>
    </AdminShell>
  );
}
