/* PAGE-123 done — /admin/finance/ledger */

import { Suspense } from "react";
import { Filter, History, Search } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { AhFilterNav, AhTableWrap, AhTh, AhTd } from "@/components/admin-heat/ah-ui";
import { AhLedger, ahUsd } from "@/components/admin-heat/admin-data";

export const metadata = { title: "Ledger" };

type SP = Record<string, string | string[] | undefined>;
const s = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");

/* Double-entry general ledger explorer (huge_plan PAGE-123). Filters are
   server-side via searchParams — the results body sits inside a Suspense
   boundary so the shell prerenders instantly (Cache Components rule).     */

async function LedgerBody({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const type = s(sp.type) || "all";
  const status = s(sp.status) || "all";
  const currency = s(sp.currency) || "all";
  const q = s(sp.q).trim();

  let rows = AhLedger;
  if (type !== "all") rows = rows.filter((r) => r.type === type);
  if (status !== "all") rows = rows.filter((r) => (status === "balanced" ? r.balanced : !r.balanced));
  if (currency !== "all") rows = rows.filter((r) => r.currency === currency);
  if (q) {
    const needle = q.toLowerCase();
    rows = rows.filter(
      (r) =>
        r.id.toLowerCase().includes(needle) ||
        r.memo.toLowerCase().includes(needle) ||
        r.related.toLowerCase().includes(needle)
    );
  }

  const sumD = rows.flatMap((r) => r.debits).reduce((a, l) => a + l.cents, 0);
  const sumC = rows.flatMap((r) => r.credits).reduce((a, l) => a + l.cents, 0);
  const unbalanced = rows.filter((r) => !r.balanced).length;

  const qs = (over: Record<string, string>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ type, status, currency, q, ...over })) {
      if (v && v !== "all") p.set(k, v);
    }
    const str = p.toString();
    return str ? `?${str}` : "?";
  };

  return (
    <div className="space-y-3">
      {/* Filter bar */}
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <p className="mb-1.5 text-2xs font-semibold uppercase tracking-wider text-ink-faint">
            Entry type
          </p>
          <AhFilterNav
            ariaLabel="Filter by entry type"
            current={type}
            options={[
              { value: qs({ type: "" }), label: "All" },
              ...["normal", "adjustment", "claim", "void"].map((t) => ({
                value: qs({ type: t }),
                label: t,
              })),
            ]}
          />
        </div>
        <div>
          <p className="mb-1.5 text-2xs font-semibold uppercase tracking-wider text-ink-faint">
            Balance state
          </p>
          <AhFilterNav
            ariaLabel="Filter by balance state"
            current={status}
            options={[
              { value: qs({ status: "" }), label: "All" },
              { value: qs({ status: "balanced" }), label: "Balanced" },
              { value: qs({ status: "unbalanced" }), label: "Unbalanced" },
            ]}
          />
        </div>
        <div>
          <p className="mb-1.5 text-2xs font-semibold uppercase tracking-wider text-ink-faint">
            Currency
          </p>
          <AhFilterNav
            ariaLabel="Filter by currency"
            current={currency}
            options={[
              { value: qs({ currency: "" }), label: "All" },
              ...["USD", "EUR", "SGD", "BRL"].map((c) => ({ value: qs({ currency: c }), label: c })),
            ]}
          />
        </div>
        <form action="/admin/finance/ledger" role="search" className="ms-auto">
          <label htmlFor="je-q" className="sr-only">
            Search journal id, memo or reference
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute start-3 top-1/2 size-3.5 -translate-y-1/2 text-ink-faint" aria-hidden />
            <input
              id="je-q"
              name="q"
              type="search"
              defaultValue={q}
              placeholder="JE-… / memo / order ref"
              className="h-9 w-56 cursor-text rounded-pill border border-line bg-card ps-8 pe-3 text-xs text-ink placeholder:text-ink-faint"
            />
          </div>
        </form>
      </div>

      {/* Posting totals strip */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 rounded-tile-md bg-card-muted px-4 py-2.5 text-2xs text-ink-soft">
        <span className="flex items-center gap-1.5">
          <Filter className="size-3.5 text-ink-faint" aria-hidden />
          <span className="tnum font-semibold text-ink">{rows.length}</span> journals shown
        </span>
        <span className="tnum">
          Σ debits <span className="font-mono font-semibold text-ink">{ahUsd(sumD)}</span>
        </span>
        <span className="tnum">
          Σ credits <span className="font-mono font-semibold text-ink">{ahUsd(sumC)}</span>
        </span>
        <span className={`tnum flex items-center gap-1.5 ${unbalanced ? "font-medium text-danger" : "text-ok"}`}>
          {unbalanced === 0 ? "0 unbalanced in window" : `${unbalanced} unbalanced — reconciliation blocked`}
        </span>
      </div>

      {/* Journal table */}
      {rows.length === 0 ? (
        <EmptyState
          icon={<Search className="size-8" aria-hidden />}
          title="No journals match these filters"
          body="Loosen a filter or clear the search. The ledger is append-only — every posted entry stays queryable forever."
        />
      ) : (
        <AhTableWrap label="Journal entries">
          <thead>
            <tr>
              <AhTh>Journal #</AhTh>
              <AhTh>Posted</AhTh>
              <AhTh>Type</AhTh>
              <AhTh>Reference</AhTh>
              <AhTh>Memo</AhTh>
              <AhTh align="end">Debits</AhTh>
              <AhTh align="end">Credits</AhTh>
              <AhTh>Cur</AhTh>
              <AhTh align="end">Balanced</AhTh>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const d = r.debits.reduce((a, l) => a + l.cents, 0);
              const c = r.credits.reduce((a, l) => a + l.cents, 0);
              return (
                <tr key={r.id}>
                  <AhTd>
                    <span className="font-mono text-xs font-semibold text-ink">{r.id}</span>
                  </AhTd>
                  <AhTd className="tnum text-2xs text-ink-faint">{r.postedAt}</AhTd>
                  <AhTd>
                    <Badge
                      tone={r.type === "claim" ? "warn" : r.type === "void" ? "danger" : r.type === "adjustment" ? "accent" : "neutral"}
                      dot={false}
                    >
                      {r.type}
                    </Badge>
                  </AhTd>
                  <AhTd className="text-xs text-ink-soft">{r.related}</AhTd>
                  <AhTd className="max-w-64 truncate text-xs text-ink-soft">{r.memo}</AhTd>
                  <AhTd align="end" className="font-mono">
                    <span className="block">{ahUsd(d)}</span>
                    <span className="block text-2xs text-ink-faint">
                      {r.debits.map((l) => l.account.replace(/^(revenue|liability|asset|expense):/, "")).join(" + ")}
                    </span>
                  </AhTd>
                  <AhTd align="end" className="font-mono">
                    <span className="block">{ahUsd(c)}</span>
                    <span className="block text-2xs text-ink-faint">
                      {r.credits.map((l) => l.account.replace(/^(revenue|liability|asset|expense):/, "")).join(" + ")}
                    </span>
                  </AhTd>
                  <AhTd>
                    <span className="rounded-pill bg-card-muted px-2 py-0.5 font-mono text-2xs text-ink-soft">
                      {r.currency}
                    </span>
                  </AhTd>
                  <AhTd align="end">
                    <Badge tone={r.balanced ? "ok" : "danger"}>
                      {r.balanced ? "ΣD = ΣC" : "ΣD ≠ ΣC"}
                    </Badge>
                  </AhTd>
                </tr>
              );
            })}
          </tbody>
        </AhTableWrap>
      )}

      <p className="flex items-start gap-2 rounded-tile-md bg-card px-4 py-3 text-2xs leading-relaxed text-ink-soft">
        <History className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden />
        Table is append-only: corrections post reversing entries (entryType &quot;adjustment&quot; / &quot;void&quot;), never
        UPDATE. Unbalanced drafts cannot exist here — see{" "}
        <a href="/admin/finance/ledger/adjustments" className="text-accent underline underline-offset-2">
          manual adjustments
        </a>
        .
      </p>
    </div>
  );
}

export default function LedgerPage({ searchParams }: { searchParams: Promise<SP> }) {
  return (
    <AdminShell
      title="Ledger explorer"
      subtitle="Immutable double-entry journals — debits, credits and the zero-balance proof"
    >
      <Suspense fallback={<LedgerSkeleton />}>
        <LedgerBody searchParams={searchParams} />
      </Suspense>
    </AdminShell>
  );
}

function LedgerSkeleton() {
  return (
    <div className="space-y-3" aria-hidden>
      <div className="h-16 animate-pulse rounded-tile bg-card-muted" />
      <div className="h-10 animate-pulse rounded-tile-md bg-card-muted" />
      <div className="h-96 animate-pulse rounded-tile bg-card-muted" />
    </div>
  );
}
