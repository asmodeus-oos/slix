"use client";

/* PAGE-056 view — order archive: filter chips + table (desktop) / cards
   (mobile) + pagination shell. Client-only for interactive filtering.    */

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "@/components/icon";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusPill } from "@/components/ui/status-pill";
import { formatUSD } from "@/components/ui/price";
import { AC_ORDERS, acFmtDate, type AcOrder, type AcOrderStatus } from "@/components/account/demo-data";

type FilterKey = "all" | "active" | "delivered" | "refunded";

const FILTERS: { key: FilterKey; label: string; match: AcOrderStatus[] }[] = [
  { key: "all", label: "All", match: [] },
  { key: "active", label: "Active", match: ["pending", "paid", "delivering", "failed"] },
  { key: "delivered", label: "Delivered", match: ["delivered"] },
  { key: "refunded", label: "Refunded", match: ["refunded"] },
];

const PAGE_SIZE = 4;

function OrderTable({ rows }: { rows: AcOrder[] }) {
  return (
    <div
      tabIndex={0}
      role="region"
      aria-label="Order history table"
      className="hidden md:block"
    >
      <table className="w-full text-start text-sm">
        <caption className="sr-only">Your past and current Slix orders</caption>
        <thead>
          <tr className="border-b border-line text-start text-2xs tracking-widest text-ink-faint uppercase">
            <th scope="col" className="py-2.5 pe-3 font-semibold">Order #</th>
            <th scope="col" className="py-2.5 pe-3 font-semibold">Date</th>
            <th scope="col" className="py-2.5 pe-3 font-semibold">Items</th>
            <th scope="col" className="py-2.5 pe-3 font-semibold">Status</th>
            <th scope="col" className="py-2.5 pe-3 text-end font-semibold">Total</th>
            <th scope="col" className="py-2.5 text-end font-semibold">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((o) => (
            <tr key={o.number} className="transition-colors hover:bg-card-muted">
              <td className="py-3 pe-3">
                <Link href={`/account/orders/${o.number}`} className="tnum font-semibold text-ink underline-offset-2 hover:underline">
                  {o.number}
                </Link>
              </td>
              <td className="tnum py-3 pe-3 text-ink-soft">{acFmtDate(o.placedAt)}</td>
              <td className="max-w-[16rem] truncate py-3 pe-3 text-ink-soft">
                <span className="font-medium text-ink">{o.items[0].gameName}</span>
                {o.items.length > 1 ? <span className="tnum"> +{(o.items.length - 1)} more</span> : null}
              </td>
              <td className="py-3 pe-3"><StatusPill status={o.status} /></td>
              <td className="tnum py-3 pe-3 text-end font-semibold text-ink">{formatUSD(o.totalCents, { compact: true })}</td>
              <td className="py-3 text-end">
                <Link
                  href={`/account/orders/${o.number}`}
                  className="inline-flex min-h-11 items-center gap-1 rounded-pill px-1 text-xs font-semibold text-accent"
                >
                  Details <ArrowRight className="size-3.5" aria-hidden />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function OrderCards({ rows }: { rows: AcOrder[] }) {
  return (
    <ul className="flex flex-col gap-2 md:hidden">
      {rows.map((o) => (
        <li key={o.number}>
          <Link
            href={`/account/orders/${o.number}`}
            className="flex cursor-pointer flex-col gap-2 rounded-tile-md border border-line bg-card p-4 transition-shadow hover:shadow-tile"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="tnum text-sm font-semibold text-ink">{o.number}</span>
              <StatusPill status={o.status} />
            </div>
            <p className="flex items-center gap-2 text-sm text-ink">
              <Search aria-hidden className="size-3.5 text-ink-faint" />
              {o.items.map((it) => `${it.gameName}`).join(" · ")}
            </p>
            <p className="tnum flex items-center justify-between text-xs text-ink-soft">
              <span>{acFmtDate(o.placedAt)}</span>
              <span className="font-semibold text-ink">{formatUSD(o.totalCents, { compact: true })}</span>
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function AcOrdersView() {
  const [filter, setFilter] = useState<FilterKey>("all");
  const [page, setPage] = useState(0);

  const match = FILTERS.find((f) => f.key === filter)?.match ?? [];
  const filtered = match.length ? AC_ORDERS.filter((o) => match.includes(o.status)) : AC_ORDERS;
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  const rows = filtered.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);

  return (
    <div>
      {/* Filter chips */}
      <div role="group" aria-label="Filter orders by status" className="mb-4 flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const selected = filter === f.key;
          const count = f.match.length ? AC_ORDERS.filter((o) => f.match.includes(o.status)).length : AC_ORDERS.length;
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => { setFilter(f.key); setPage(0); }}
              aria-pressed={selected}
              className={`flex min-h-11 cursor-pointer items-center gap-1.5 rounded-pill px-4 text-sm font-semibold transition-colors duration-150 ease-expo ${
                selected ? "bg-ink text-canvas" : "bg-card text-ink-soft hover:bg-card-muted hover:text-ink"
              }`}
            >
              {f.label}
              <span className={`tnum rounded-pill px-1.5 text-2xs ${selected ? "bg-canvas/20" : "bg-card-muted"}`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {rows.length === 0 ? (
        <EmptyState
          title="No orders match this filter"
          body="Nothing in this bucket yet — try another filter or place your next top-up."
          action={
            <Button variant="secondary" size="sm" onClick={() => { setFilter("all"); setPage(0); }}>
              Reset to all orders
            </Button>
          }
        />
      ) : (
        <>
          <OrderTable rows={rows} />
          <OrderCards rows={rows} />
        </>
      )}

      {/* Pagination shell (server-side data lands in Phase 1) */}
      <nav aria-label="Order history pages" className="mt-4 flex items-center justify-between">
        <p aria-live="polite" className="tnum text-xs text-ink-soft">
          Page {safePage + 1} of {pageCount}
        </p>
        <div className="flex gap-2">
          <Button
            variant="secondary" size="sm"
            onClick={() => setPage(Math.max(0, safePage - 1))}
            disabled={safePage === 0}
          >
            Previous
          </Button>
          <Button
            variant="secondary" size="sm"
            onClick={() => setPage(Math.min(pageCount - 1, safePage + 1))}
            disabled={safePage >= pageCount - 1}
          >
            Next
          </Button>
        </div>
      </nav>
    </div>
  );
}
