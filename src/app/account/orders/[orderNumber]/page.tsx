/* PAGE-057 done — /account/orders/[orderNumber] (detail + timeline + receipts) */

import { notFound } from "next/navigation";
import Link from "next/link";
import { Check, Clock, Quote, ShieldCheck, Refresh, Truck } from "@/components/icon";
import { Badge } from "@/components/ui/badge";
import { Tile } from "@/components/ui/tile";
import { Button, ButtonLink } from "@/components/ui/button";
import { StatusPill } from "@/components/ui/status-pill";
import { formatUSD } from "@/components/ui/price";
import { AcPageTitle } from "@/components/account/kit";
import { acFmtDate, acOrderTimeline, getAcOrder, AC_ORDERS } from "@/components/account/demo-data";
import { detailHrefOf, getCatalogItem } from "@/lib/catalog";

export const metadata = { title: "Order detail" };

/* All demo receipts are enumerable — prerender each order number.      */
export function generateStaticParams() {
  return AC_ORDERS.map((o) => ({ orderNumber: o.number }));
}

function initials(name: string) {
  return name.slice(0, 2).toUpperCase();
}

export default async function OrderDetailPage(props: PageProps<"/account/orders/[orderNumber]">) {
  const { orderNumber } = await props.params;
  const order = getAcOrder(orderNumber);
  if (!order) notFound();

  const timeline = acOrderTimeline(order);
  const subtotalCents = order.items.reduce((s, it) => s + it.qty * it.priceCents, 0);
  const feeCents = order.totalCents - subtotalCents;
  const other = AC_ORDERS.filter((o) => o.number !== order.number).slice(0, 3);

  return (
    <div className="grid gap-3 md:grid-cols-12 md:gap-4">
      {/* Header */}
      <div className="md:col-span-12">
        <AcPageTitle
          eyebrow={`Placed ${acFmtDate(order.placedAt)} · ${order.method}`}
          title={order.number}
          action={{ label: "Back to orders", href: "/account/orders" }}
        />
      </div>

      {/* Status strip */}
      <Tile tint="card" className="flex flex-wrap items-center gap-3 p-5 md:col-span-12">
        <StatusPill status={order.status} />
        <p className="flex-1 text-sm text-ink-soft">
          {order.note ?? "Payment settled through Slix escrow — supplier contract locked at order time."}
        </p>
        {order.status === "delivered" && (() => {
          const first = getCatalogItem(order.items[0].gameSlug);
          return (
            <ButtonLink href={first ? detailHrefOf(first) : "/games"} variant="accent" size="sm">
              Re-order this
            </ButtonLink>
          );
        })()}
      </Tile>

      {/* Item rows */}
      <Tile tint="card" className="p-6 md:col-span-7">
        <h2 className="mb-4 font-display text-xl font-bold text-ink">Items</h2>
        <ul className="divide-y divide-line">
          {order.items.map((it) => (
            <li key={`${it.gameSlug}-${it.amount}`} className="flex items-center gap-4 py-4">
              <span aria-hidden className="flex size-11 shrink-0 items-center justify-center rounded-tile-md bg-card-muted text-sm font-bold text-ink">
                {initials(it.gameName)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink">{it.gameName}</p>
                <p className="text-xs text-ink-soft">
                  <span className="tnum">{it.label}</span> → <span className="tnum">{it.nickname ?? "—"}</span> ·{" "}
                  <span className="tnum">{it.playerId ?? "—"}</span>
                </p>
              </div>
              <p className="tnum text-end text-sm font-semibold text-ink">
                {formatUSD(it.priceCents * it.qty, { compact: true })}
              </p>
            </li>
          ))}
        </ul>

        <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-ink-soft">Subtotal</dt>
            <dd className="tnum font-medium text-ink">{formatUSD(subtotalCents, { compact: true })}</dd>
          </div>
          {feeCents !== 0 && (
            <div className="flex justify-between">
              <dt className="text-ink-soft">Processing fee</dt>
              <dd className="tnum font-medium text-ink">{formatUSD(feeCents, { compact: true })}</dd>
            </div>
          )}
          <div className="flex justify-between font-display text-base font-bold">
            <dt className="text-ink">Total</dt>
            <dd className="tnum text-ink">{formatUSD(order.totalCents, { compact: true })}</dd>
          </div>
        </dl>

        {/* Refund CTA point */}
        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-tile-md bg-card-muted p-4">
          {order.status === "delivered" && (
            <Badge tone="ok"><Check className="size-3" aria-hidden /> Delivered — refund window open 72h</Badge>
          )}
          {order.status === "refunded" && (
            <Badge tone="neutral"><Refresh className="size-3" aria-hidden /> Refunded in full</Badge>
          )}
          {order.status === "failed" && (
            <Badge tone="danger">Payment failed — nothing charged</Badge>
          )}
          {(order.status === "delivered" || order.status === "delivering" || order.status === "paid") ? (
            <Button variant="danger" size="sm" className="ms-auto" loading={false}>
              Request a refund
            </Button>
          ) : order.status === "failed" ? (
            <Button variant="secondary" size="sm" className="ms-auto">Retry payment</Button>
          ) : (
            <Button variant="secondary" size="sm" className="ms-auto">Complete payment</Button>
          )}
          <Button variant="secondary" size="sm">Download VAT invoice (PDF)</Button>
        </div>
      </Tile>

      {/* Timeline */}
      <Tile tint="sky" className="p-6 md:col-span-5">
        <h2 className="mb-5 flex items-center gap-2 font-display text-xl font-bold text-ink">
          <Truck className="size-5" aria-hidden /> Delivery timeline
        </h2>
        <ol className="flex flex-col gap-1">
          {timeline.map((step, i) => (
            <li key={step.label || i} className="relative flex gap-4 pb-5 last:pb-0">
              <span
                aria-hidden
                className={`absolute start-[11px] top-6 h-full w-0.5 ${i === timeline.length - 1 ? "opacity-0" : "bg-line"}`}
              />
              <span
                className={`relative z-10 mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-pill border-2 ${
                  step.state === "done"
                    ? "border-ok bg-ok text-card"
                    : step.state === "active"
                      ? "border-accent bg-card"
                      : "border-line bg-card"
                }`}
              >
                {step.state === "done" ? (
                  <Check className="size-3.5" aria-hidden />
                ) : step.state === "active" ? (
                  <Clock className="size-3.5 text-accent" aria-hidden />
                ) : null}
              </span>
              <div className="min-w-0">
                <p className={`text-sm font-semibold ${step.state === "idle" ? "text-ink-faint" : "text-ink"}`}>
                  {step.label}
                </p>
                {step.at && (
                  <p className="tnum text-xs text-ink-soft">
                    {acFmtDate(step.at)} · {new Date(step.at).toISOString().slice(11, 16)} UTC
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-4 flex items-start gap-2 rounded-tile-md bg-card p-3 text-xs leading-relaxed text-ink-soft">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-ok" aria-hidden />
          Credits are sourced under escrow: the supplier is paid only after your code or top-up is verified.
        </p>
      </Tile>

      {/* Other orders */}
      <div className="md:col-span-12">
        <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold text-ink">
          <Quote className="size-4 text-ink-faint" aria-hidden /> Other recent orders
        </h2>
        <ul className="grid gap-3 sm:grid-cols-3">
          {other.map((o) => (
            <li key={o.number}>
              <Tile tint="card-muted" className="flex h-full cursor-pointer flex-col gap-2 p-4 transition-shadow hover:shadow-lift" as="div">
                <Link href={`/account/orders/${o.number}`} className="tnum text-sm font-semibold text-ink underline-offset-2 hover:underline">
                  {o.number}
                </Link>
                <p className="truncate text-xs text-ink-soft">{o.items[0].gameName} · {o.items[0].label}</p>
                <div className="mt-auto flex items-center justify-between">
                  <StatusPill status={o.status} />
                  <span className="tnum text-sm font-semibold text-ink">{formatUSD(o.totalCents, { compact: true })}</span>
                </div>
              </Tile>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
