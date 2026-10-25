"use client";

import { useId, useRef, useState } from "react";
import type { CatalogItem } from "@/lib/catalog";
import type { IdField, StudioConfig } from "@/lib/studio-config";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { formatUSD } from "@/components/ui/price";
import { Cart, Check, GiftCard, User, Refresh } from "@/components/icon";

/* ── BulkOrderTool (PAGE-032) — guild & clan CSV matrix ──────────────────────
   CSV columns: Player ID[, Zone ID], Nickname (optional), Pack (optional —
   default tier). Rows validate against the studio regexes; packs resolve by
   SKU, exact label, or the first number found in the cell. Per-row pack
   overrides ride in a select so cashiers can fix bad guesses inline.       */

const CART_COUNT_KEY = "slix-cart-count";

const SAMPLE = [
  "playerId,nickname,pack",
  "523417896,NanoStriker,660 UC",
  "523417022,,60 UC",
  "704928155,CloudRider,1090 Genesis Crystals",
].join("\n");

interface BulkRow {
  line: number;
  id: string;
  zone: string | null;
  nickname: string;
  sku: string;
  valid: boolean;
  issue: string | null;
}

export function BulkOrderTool({ game, config }: { game: CatalogItem; config: StudioConfig }) {
  const uid = useId().replace(/[:]/g, "");
  const fileRef = useRef<HTMLInputElement>(null);
  const [csvText, setCsvText] = useState("");
  const [added, setAdded] = useState(false);

  const pickable = game.denominations.filter((d) => d.stock !== "restocking");
  const defaultSku = pickable[0]?.sku ?? "";

  const rows = parseRows(csvText, config, game, defaultSku);
  const [overrides, setOverrides] = useState<Record<number, string>>({});

  const resolved = rows.map((row) => ({ ...row, sku: overrides[row.line] ?? row.sku }));
  const valid = resolved.filter((r) => r.valid && pickable.some((d) => d.sku === r.sku));
  const totalCents = valid.reduce(
    (sum, r) => sum + (pickable.find((d) => d.sku === r.sku)?.priceCents ?? 0),
    0
  );

  function loadSample() {
    setCsvText(SAMPLE);
    setOverrides({});
    setAdded(false);
  }

  function addToCart() {
    if (valid.length === 0) return;
    const next = Number(window.localStorage.getItem(CART_COUNT_KEY) ?? "0") + valid.length;
    window.localStorage.setItem(CART_COUNT_KEY, String(next));
    window.dispatchEvent(new CustomEvent("slix:cart", { detail: { add: true } }));
    setAdded(true);
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <label htmlFor={`${uid}-game`} className="sr-only">
          Title to top up
        </label>
        <select
          id={`${uid}-game`}
          disabled
          className="h-12 w-full cursor-not-allowed rounded-tile-md border border-line bg-card-muted px-3 text-sm font-medium text-ink sm:w-72"
          value={game.slug}
        >
          <option value={game.slug}>{game.name} roster</option>
        </select>
        <span className="tnum hidden text-2xs text-ink-faint sm:block">
          Roster titles are locked in Phase 0 — mixed-title rosters land with Phase 1.
        </span>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${uid}-csv`} className="text-sm font-medium text-ink-soft">
          Roster CSV / paste
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileRef}
            type="file"
            accept=".csv,text/csv,text/plain"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                file.text().then((text) => {
                  setCsvText(text);
                  setOverrides({});
                  setAdded(false);
                });
              }
            }}
            className="hidden"
          />
          <Button size="sm" variant="secondary" onClick={() => fileRef.current?.click()}>
            <GiftCard className="size-4" aria-hidden />
            Upload .csv
          </Button>
          <Button size="sm" variant="secondary" onClick={loadSample}>
            <Refresh className="size-4" aria-hidden />
            Load a sample
          </Button>
          <span className="text-2xs text-ink-faint">
            Columns: player ID, nickname (optional), pack (optional)
          </span>
        </div>
        <textarea
          id={`${uid}-csv`}
          value={csvText}
          spellCheck={false}
          placeholder={SAMPLE}
          onChange={(e) => {
            setCsvText(e.target.value);
            setAdded(false);
          }}
          className="h-40 w-full rounded-tile-md border border-line bg-card px-4 py-3 font-mono text-xs text-ink placeholder:text-ink-faint focus-visible:border-accent focus-visible:outline-hidden"
        />
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={<User className="size-6" aria-hidden />}
          title="No roster rows yet"
          body="Paste a CSV with one player per row, or load the sample above to see the matrix."
          action={
            <Button size="sm" variant="accent" onClick={loadSample}>
              Load sample roster
            </Button>
          }
        />
      ) : (
        <>
          <div
            role="region"
            aria-label="Roster matrix"
            tabIndex={0}
            className="max-h-96 overflow-auto rounded-tile-md border border-line bg-card focus-visible:outline-2 focus-visible:outline-accent"
          >
            <table className="w-full min-w-[640px] text-sm">
              <caption className="sr-only">
                {game.name} bulk roster rows and their validated packs
              </caption>
              <thead className="sticky top-0 bg-card-muted">
                <tr className="text-start">
                  <th scope="col" className="px-4 py-2.5 text-start text-2xs font-semibold text-ink-faint uppercase">
                    #
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-start text-2xs font-semibold text-ink-faint uppercase">
                    Player ID
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-start text-2xs font-semibold text-ink-faint uppercase">
                    Nickname
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-start text-2xs font-semibold text-ink-faint uppercase">
                    Pack
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-start text-2xs font-semibold text-ink-faint uppercase">
                    Price
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-start text-2xs font-semibold text-ink-faint uppercase">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="tnum">
                {resolved.map((row) => (
                  <tr key={row.line} className="border-t border-line">
                    <td className="px-4 py-2.5 text-ink-faint">{row.line}</td>
                    <td className="px-4 py-2.5 font-mono text-xs text-ink">
                      {row.id}
                      {row.zone != null && <span className="text-ink-faint"> ({row.zone})</span>}
                    </td>
                    <td className="px-4 py-2.5 text-ink-soft">
                      {row.nickname || <span className="text-ink-faint">—</span>}
                    </td>
                    <td className="px-4 py-2">
                      <label className="sr-only" htmlFor={`${uid}-pack-${row.line}`}>
                        Pack for row {row.line}
                      </label>
                      <select
                        id={`${uid}-pack-${row.line}`}
                        value={row.sku}
                        disabled={!row.valid}
                        onChange={(e) =>
                          setOverrides((o) => ({ ...o, [row.line]: e.target.value }))
                        }
                        className="h-10 w-full max-w-52 cursor-pointer rounded-tile-md border border-line bg-card px-2 text-xs text-ink disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {pickable.map((d) => (
                          <option key={d.sku} value={d.sku}>
                            {d.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-2.5 font-semibold text-ink">
                      {formatUSD(pickable.find((d) => d.sku === row.sku)?.priceCents ?? 0, {
                        compact: true,
                      })}
                    </td>
                    <td className="px-4 py-2.5">
                      {row.valid ? (
                        <Badge tone="ok" className="text-2xs">
                          <Check className="size-3" aria-hidden /> valid
                        </Badge>
                      ) : (
                        <Badge tone="danger" className="text-2xs">
                          {row.issue ?? "bad ID"}
                        </Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-tile border border-line bg-card-muted p-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-ink">
              <Cart className="size-4 text-ink-soft" aria-hidden />
              {valid.length} of {resolved.length} rows ready
            </p>
            <p className="tnum font-display text-lg font-bold text-ink">
              {formatUSD(totalCents)}
            </p>
            <Button size="md" disabled={valid.length === 0 || added} onClick={addToCart}>
              {added ? "Added" : `Add ${valid.length} to cart`}
            </Button>
            <div role="status" aria-live="polite" className="basis-full md:basis-auto md:flex-1">
              {added ? (
                <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                  <Check className="size-4 text-ok" aria-hidden />
                  Added to cart — {valid.length} {game.currency} top-ups reserved for 10 minutes
                </p>
              ) : valid.length === 0 ? (
                <p className="text-2xs text-ink-faint">
                  No valid rows yet — fix the highlighted IDs and the matrix updates instantly.
                </p>
              ) : (
                <p className="text-2xs text-ink-faint">
                  Charges at checkout count {valid.length} line items in one payment.
                </p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/* ── Parsing ──────────────────────────────────────────────────────────────── */

function parseRows(
  text: string,
  config: StudioConfig,
  game: CatalogItem,
  defaultSku: string
): BulkRow[] {
  const pickable = game.denominations.filter((d) => d.stock !== "restocking");
  const lines = text
    .split(/\r?\n/)
    .map((l, i) => ({ raw: l.trim(), line: i + 1 }))
    .filter(({ raw }) => raw !== "");
  if (lines.length === 0) return [];

  return lines.flatMap(({ raw, line }) => {
    // Skip obvious header rows
    if (
      line === 1 &&
      (raw.toLowerCase().startsWith("#") ||
        /player|nick|pack|id\b/i.test(raw.split(/[,;\t]/)[0] ?? ""))
    )
      return [];

    const cols = raw.split(/[,;\t]/).map((c) => c.trim());
    let idCell = cols[0] ?? "";

    // Extract "zone" from MLBB-style "12345678 (2166)" cells
    let zone: string | null = null;
    const zoneMatch = idCell.match(/\((\d+)\)/);
    if (zoneMatch) {
      zone = zoneMatch[1];
      idCell = idCell.replace(/\([^)]*\)/g, "").trim();
    } else if (config.idFields.some((f) => f.key === "zone") && cols.length >= 3 && /^\d{3,5}$/.test(cols[2] ?? "")) {
      zone = cols[2];
    }

    const nickname = /^[A-Za-z0-9_.#\s-]{1,24}$/.test(cols[1] ?? "") && !/^\d+$/.test(cols[1] ?? "")
      ? cols[1]
      : "";

    // Resolve a pack: SKU exact, label contains, or "the number wins"
    const packCell = (cols.find((c, i) => i > 1 && c !== zone) ?? "").toLowerCase();
    const packNumber = Number.parseFloat(packCell.replace(/[^\d.]/g, ""));
    let sku = defaultSku;
    const bySku = pickable.find((d) => d.sku.toLowerCase() === packCell);
    const byLabel = pickable.find((d) => d.label.toLowerCase() === packCell);
    if (bySku) sku = bySku.sku;
    else if (byLabel) sku = byLabel.sku;
    else if (packCell != "" && Number.isFinite(packNumber) && packNumber > 0) {
      const closest = [...pickable].sort(
        (a, b) => Math.abs(a.amount - packNumber) - Math.abs(b.amount - packNumber)
      )[0];
      sku = closest.sku;
    }

    // Validate against the studio's field regexes
    const fields = config.idFields;
    let valid = true;
    let issue: string | null = null;
    for (const f of fields) {
      const value = f.key === "zone" ? (zone ?? "") : prepId(f, idCell);
      if (!new RegExp(f.pattern).test(value)) {
        valid = false;
        issue = f.key === "zone" ? "Bad zone ID" : f.key === "id" ? "Bad ID format" : "Bad ID";
      }
    }
    if (config.idFields.some((f) => f.key === "zone") && zone == null) {
      valid = false;
      issue = "Zone ID missing";
    }

    return [
      {
        line,
        id: idCell,
        zone,
        nickname,
        sku,
        valid,
        issue,
      },
    ];
  });
}

function prepId(_field: IdField, idCell: string): string {
  return idCell.trim();
}
