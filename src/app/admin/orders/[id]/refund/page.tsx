/* PAGE-118 done — /admin/orders/[id]/refund */

import { notFound } from "next/navigation";
import { Wallet } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { Tile } from "@/components/ui/tile";
import { StatusPill } from "@/components/ui/status-pill";
import { getOrder, ORDERS } from "@/components/admin-ops/admin-data";
import { money } from "@/components/admin-ops/format";
import { RefundWizard } from "./refund-wizard";

export const metadata = { title: "Refund wizard" };

/* Same demo-order universe as the order desk — prerender every route.  */
export function generateStaticParams() {
  return ORDERS.map((o) => ({ id: o.id }));
}

export default async function AdminRefundPage(props: PageProps<"/admin/orders/[id]/refund">) {
  const { id } = await props.params;
  const order = getOrder(id);
  if (!order) notFound();

  const { gatewayCapturedCents, walletCreditedCents, gatewayFee, alreadyRefundedCents, note } = order.refund;
  const refundable = gatewayCapturedCents - alreadyRefundedCents;

  return (
    <AdminShell
      title={`Refund · ${order.id}`}
      subtitle={`${order.itemLabel} · captured ${money(gatewayCapturedCents)} via ${order.gateway}`}
      actions={
        <>
          <StatusPill status={order.status} />
          {refundable <= 0 ? <Badge tone="neutral">nothing refundable</Badge> : <Badge tone="accent" className="tnum">refundable {money(refundable)}</Badge>}
        </>
      }
    >
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Tile tint="card" className="p-5">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink">
              <Wallet className="size-4 text-accent" aria-hidden /> Ledger-aware totals
            </h2>
            <dl className="tnum space-y-1.5 text-[13px]">
              <div className="flex justify-between border-b border-line pb-1.5"><dt className="text-ink-soft">Gateway captured</dt><dd className="font-semibold text-ink">{money(gatewayCapturedCents)}</dd></div>
              <div className="flex justify-between"><dt className="text-ink-soft">Already refunded</dt><dd className="text-warn font-semibold">−{money(alreadyRefundedCents)}</dd></div>
              <div className="flex justify-between border-b border-line pb-1.5"><dt className="text-ink-soft">Wallet credit already issued</dt><dd className="text-ink">{money(walletCreditedCents)}</dd></div>
              <div className="flex justify-between"><dt className="text-ink-soft">Gateway fee at risk</dt><dd className="text-ink">{money(gatewayFee)}</dd></div>
              <div className="flex justify-between border-t border-line pt-2">
                <dt className="font-semibold text-ink">Refundable remainder</dt>
                <dd className="font-display text-lg font-bold text-ink">{money(Math.max(refundable, 0))}</dd>
              </div>
            </dl>
            {note && <p className="mt-3 text-2xs text-ink-faint">{note}</p>}
          </Tile>
        </div>
        <div className="lg:col-span-7">
          <Tile tint="sand" className="p-5">
            <RefundWizard
              orderId={order.id}
              refundableCents={Math.max(refundable, 0)}
              gatewayFeeCents={gatewayFee}
              gateway={order.gateway}
            />
          </Tile>
        </div>
      </div>
    </AdminShell>
  );
}
