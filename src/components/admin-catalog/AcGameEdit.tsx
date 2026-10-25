"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "@/components/icon";
import type { AcGameRow } from "./admin-data";
import { formatUSD } from "@/components/ui/price";

/* AcGameEdit — PAGE-094 server-config editor + danger zone with typed
   confirmation (type the exact slug) before unpublish is armed.         */

const STATUS_OPTS: { value: AcGameRow["status"]; label: string }[] = [
  { value: "active", label: "Live on storefront" },
  { value: "paused", label: "Paused — hidden from checkout" },
  { value: "restocking", label: "Restocking — buyable, slow delivery" },
];

export function AcGameEdit({
  row,
  SkuRows,
  routes,
}: {
  row: AcGameRow;
  /** price preview rows for this game's SKUs */
  SkuRows: { id: string; sku: string; label: string; retailCents: number; stock: string }[];
  routes: string[];
}) {
  const [name, setName] = useState(row.name);
  const [code, setCode] = useState(row.code);
  const [route, setRoute] = useState(row.supplierRoute);
  const [status, setStatus] = useState(row.status);
  const [blackout, setBlackout] = useState(row.blackoutWindow);
  const [saved, setSaved] = useState(false);
  const [confirmText, setConfirmText] = useState("");

  return (
    <div className="space-y-4">
      {saved && (
        <p role="status" className="flex items-center gap-2 rounded-tile-md bg-ok-soft px-4 py-3 text-xs font-medium text-ok">
          <Check className="size-4" aria-hidden />
          Config staged for {row.code} — next deploy tick applies it live
        </p>
      )}

      <form
        aria-label="Game configuration"
        className="rounded-tile border border-line bg-card p-5"
        onSubmit={(e) => {
          e.preventDefault();
          setSaved(true);
        }}
      >
        <h2 className="mb-4 font-display text-sm font-bold text-ink">Game configuration</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="flex flex-col gap-1">
            <label htmlFor="ge-name" className="text-2xs font-semibold text-ink-faint uppercase">
              Storefront name
            </label>
            <input id="ge-name" value={name} onChange={(e) => setName(e.target.value)} className="h-9 cursor-text rounded-tile-md border border-line bg-canvas px-3 text-xs text-ink" />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="ge-code" className="text-2xs font-semibold text-ink-faint uppercase">
              Internal code
            </label>
            <input id="ge-code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} className="h-9 cursor-text rounded-tile-md border border-line bg-canvas px-3 text-xs text-ink tnum" />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="ge-route" className="text-2xs font-semibold text-ink-faint uppercase">
              Supplier route
            </label>
            <select id="ge-route" value={route} onChange={(e) => setRoute(e.target.value)} className="h-9 cursor-pointer rounded-tile-md border border-line bg-canvas px-3 text-xs text-ink">
              {routes.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="ge-status" className="text-2xs font-semibold text-ink-faint uppercase">
              Status
            </label>
            <select id="ge-status" value={status} onChange={(e) => setStatus(e.target.value as AcGameRow["status"])} className="h-9 cursor-pointer rounded-tile-md border border-line bg-canvas px-3 text-xs text-ink">
              {STATUS_OPTS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1 sm:col-span-2">
            <label htmlFor="ge-bo" className="text-2xs font-semibold text-ink-faint uppercase">
              Delivery blackout window
            </label>
            <input id="ge-bo" value={blackout} onChange={(e) => setBlackout(e.target.value)} placeholder="e.g. 03:00–05:00 UTC Tue" className="h-9 cursor-text rounded-tile-md border border-line bg-canvas px-3 text-xs text-ink placeholder:text-ink-faint" />
          </div>
          <div className="flex flex-col gap-1 sm:col-span-2 lg:col-span-3">
            <label htmlFor="ge-pat" className="text-2xs font-semibold text-ink-faint uppercase">
              Player-ID verifier pattern
            </label>
            <input id="ge-pat" defaultValue={row.idPattern} className="h-9 cursor-text rounded-tile-md border border-line bg-canvas px-3 text-xs text-ink" />
            <p className="text-2xs text-ink-faint">
              Enforced before checkout — changing this reruns verification on saved carts.
            </p>
          </div>
        </div>
        <div className="mt-4 flex gap-2">
          <button type="submit" className="h-9 cursor-pointer rounded-pill bg-ink px-4 text-xs font-semibold text-canvas transition-opacity hover:opacity-85">
            Save configuration
          </button>
          <Link href="/admin/catalog/games" className="h-9 inline-flex items-center rounded-pill border border-line bg-canvas px-4 text-xs font-semibold text-ink-soft">
            Back to directory
          </Link>
        </div>
      </form>

      <section aria-label="SKU price rows" className="rounded-tile border border-line bg-card p-5">
        <h2 className="mb-3 font-display text-sm font-bold text-ink">SKU snapshot</h2>
        <div className="flex flex-wrap gap-2">
          {SkuRows.map((s) => (
            <span key={s.id} className="tnum rounded-pill bg-card-muted px-3 py-1.5 text-xs text-ink-soft">
              {s.sku} · {s.label} · {formatUSD(s.retailCents)} · {s.stock}
            </span>
          ))}
          {SkuRows.length === 0 && <p className="text-2xs text-ink-faint">No SKUs attached yet.</p>}
        </div>
        <Link href="/admin/catalog/denominations" className="mt-3 inline-block text-xs font-semibold text-accent">
          Open denomination matrix →
        </Link>
      </section>

      <section aria-label="Danger zone" className="rounded-tile border border-danger-soft bg-danger-soft/60 p-5">
        <h2 className="mb-1 font-display text-sm font-bold text-danger">Danger zone</h2>
        <p className="mb-3 text-xs text-ink-soft">
          Unpublishing hides {row.name} from the storefront immediately — active carts get a refund task
          automatically. Confirm by typing the exact slug <strong>{row.slug}</strong>.
        </p>
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1">
            <label htmlFor="ge-confirm" className="sr-only">
              Type {row.slug} to confirm
            </label>
            <input
              id="ge-confirm"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder={`type “${row.slug}”`}
              className="h-9 w-48 cursor-text rounded-tile-md border border-danger bg-card px-3 text-xs text-ink placeholder:text-ink-faint"
            />
          </div>
          <button
            type="button"
            disabled={confirmText !== row.slug}
            onClick={() => {
              setSaved(false);
              setStatus("paused");
              setConfirmText("");
            }}
            className="h-9 cursor-pointer rounded-pill bg-danger px-4 text-xs font-semibold text-canvas transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-45"
          >
            Unpublish now (refund active carts)
          </button>
        </div>
      </section>
    </div>
  );
}
