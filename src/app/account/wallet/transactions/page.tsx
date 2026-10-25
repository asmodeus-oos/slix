/* PAGE-061 done — /account/wallet/transactions (double-entry ledger) */

import Link from "next/link";
import { ArrowDown, Check, Clock, Refresh } from "@/components/icon";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Tile } from "@/components/ui/tile";
import { formatUSD } from "@/components/ui/price";
import { AcPageTitle } from "@/components/account/kit";
import { acLedgerRows, acFmtDate } from "@/components/account/demo-data";

export const metadata = { title: "Wallet ledger" };

export default function WalletTransactionsPage() {
  // Ledger renders newest-first; balances were computed oldest-first.
  const rows = acLedgerRows().slice().reverse();
  const latest = rows.find((r) => r.state === "settled");
  const pendingRows = rows.filter((r) => r.state === "pending");

  return (
    <div>
      <AcPageTitle
        eyebrow="Wallet"
        title="Transaction ledger"
        intro="Full double-entry audit of credits, debits, cashback, refunds and top-up spending. Balances are computed per-entry — nothing is hand-waved."
        action={{ label: "Deposit funds", href: "/account/wallet/deposit" }}
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Badge tone="ok">{formatUSD(latest?.balanceCents ?? 0, { compact: true })} available</Badge>
        {pendingRows.length > 0 && (
          <Badge tone="warn"><Clock className="size-3" aria-hidden /> {formatUSD(pendingRows.reduce((s, r) => s + r.amountCents, 0), { compact: true })} pending</Badge>
        )}
      </div>

      <Tile tint="card" className="p-0 md:p-0">
        <div
          tabIndex={0}
          role="region"
          aria-label="Wallet transaction ledger, scrollable table"
          className="overflow-x-auto rounded-tile"
        >
          <table className="w-full min-w-[52rem] text-start text-sm">
            <caption className="sr-only">
              Every wallet credit and debit with running balance, newest first. Color is reinforced by Credit/Debit labels.
            </caption>
            <thead>
              <tr className="border-b border-line text-2xs tracking-widest text-ink-faint uppercase">
                <th scope="col" className="px-4 py-3 text-start font-semibold md:px-6">Txn ID</th>
                <th scope="col" className="px-3 py-3 text-start font-semibold">Date</th>
                <th scope="col" className="px-3 py-3 text-start font-semibold">Description</th>
                <th scope="col" className="px-3 py-3 text-start font-semibold">Reference</th>
                <th scope="col" className="px-3 py-3 text-start font-semibold">Kind</th>
                <th scope="col" className="px-3 py-3 text-end font-semibold">Amount</th>
                <th scope="col" className="px-4 py-3 text-end font-semibold md:px-6">Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((r) => (
                <tr key={r.id} className="transition-colors hover:bg-card-muted">
                  <td className="tnum px-4 py-3 font-mono text-xs text-ink-soft md:px-6">{r.id}</td>
                  <td className="tnum px-3 py-3 whitespace-nowrap text-ink-soft">{acFmtDate(r.date)}</td>
                  <td className="px-3 py-3 font-medium text-ink">{r.description}</td>
                  <td className="px-3 py-3">
                    {r.ref ? (
                      <Link href={`/account/orders/${r.ref}`} className="tnum text-xs font-semibold text-accent underline-offset-2 hover:underline">
                        {r.ref}
                      </Link>
                    ) : (
                      <span aria-hidden className="text-ink-faint">—</span>
                    )}
                  </td>
                  <td className="px-3 py-3">
                    {r.state === "pending" ? (
                      <Badge tone="warn"><Clock className="size-3" aria-hidden /> Pending</Badge>
                    ) : (
                      <span className={`inline-flex items-center gap-1 text-xs font-semibold ${r.kind === "credit" ? "text-ok" : "text-danger"}`}>
                        {r.kind === "credit" ? <ArrowDown className="size-3 rotate-180" aria-hidden /> : <ArrowDown className="size-3" aria-hidden />}
                        {r.kind === "credit" ? "Credit" : "Debit"}
                      </span>
                    )}
                  </td>
                  <td className={`tnum px-3 py-3 text-end font-semibold ${r.kind === "credit" ? "text-ok" : "text-danger"}`}>
                    {r.kind === "credit" ? "+" : "−"}{formatUSD(r.amountCents, { compact: true })}
                  </td>
                  <td className="tnum px-4 py-3 text-end font-medium text-ink md:px-6">
                    {r.balanceCents == null ? (
                      <span title="Applied to available balance once settled" className="text-ink-faint">—</span>
                    ) : (
                      formatUSD(r.balanceCents, { compact: true })
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Tile>

      <div className="mt-4 flex flex-wrap gap-3">
        <p className="flex flex-1 items-start gap-2 text-xs leading-relaxed text-ink-soft">
          <Refresh className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
          Refunds return to the original funding method; wallet refunds (see SLX-2026-004077) credit back instantly.
        </p>
        <ButtonLink href="/account/orders" variant="secondary" size="sm"><Check className="size-4" aria-hidden /> Reconcile with orders</ButtonLink>
      </div>
    </div>
  );
}
