"use client";

import { useState } from "react";
import { ArrowDown, Check } from "@/components/icon";
import type { AcHeroSlot, AcMerchSlot, AcSlotStyle } from "./admin-data";
import { AC_SORT_MODES } from "./admin-data";
import { AcDenseTable, AcPill } from "./AcUi";

/* AcMerch — PAGE-101b storefront merchandising: hero banner slots,
   product-rail order slots, and a live storefront preview toggle.        */

const SLOT_CHIP = {
  live: { tone: "ok", label: "Live" },
  scheduled: { tone: "accent", label: "Scheduled" },
  empty: { tone: "neutral", label: "Empty" },
} as const;

const TINT_BG: Record<AcHeroSlot["tint"], string> = {
  sand: "bg-sand",
  sage: "bg-sage",
  sky: "bg-sky",
  blush: "bg-blush",
  butter: "bg-butter",
};

const STYLE_LABEL: Record<AcSlotStyle, string> = {
  "social-proof": "By popularity",
  margin: "By highest margin",
  recent: "By recent sales",
};

export function AcMerch({
  heroSlots,
  productSlots,
}: {
  heroSlots: AcHeroSlot[];
  productSlots: AcMerchSlot[];
}) {
  const [hero, setHero] = useState<AcHeroSlot[]>(heroSlots);
  const [order, setOrder] = useState<AcMerchSlot[]>(productSlots);
  const [styles, setStyles] = useState<Record<string, AcSlotStyle>>(
    Object.fromEntries(productSlots.map((s) => [s.slug, s.style])),
  );
  const [preview, setPreview] = useState(true);
  const [note, setNote] = useState<string | null>(null);

  function moveProduct(index: number, dir: -1 | 1) {
    const next = index + dir;
    if (next < 0 || next >= order.length) return;
    setOrder((prev) => {
      const copy = [...prev];
      [copy[index], copy[next]] = [copy[next], copy[index]];
      return copy;
    });
    setNote("Rail order updated — preview reflects the new positions");
  }

  return (
    <div className="space-y-4">
      {note && (
        <p role="status" className="flex items-center gap-2 rounded-tile-md bg-ok-soft px-4 py-3 text-xs font-medium text-ok">
          <Check className="size-4" aria-hidden /> {note}
        </p>
      )}

      <section aria-label="Hero banner slots" className="rounded-tile border border-line bg-card p-5">
        <h2 className="mb-3 font-display text-sm font-bold text-ink">Hero banner slots</h2>
        <AcDenseTable label="Hero banner slots" minWidth="820px" head={["Slot", "Eyebrow", "Title", "Tint", "State", "Runs through", "Action"]}>
          {hero.map((h) => (
            <tr key={h.id}>
              <th scope="row" className="px-4 py-3 text-start font-display font-bold text-ink">
                {"#" + h.slot}
              </th>
              <td className="px-4 py-3 text-ink-soft">{h.eyebrow}</td>
              <td className="px-4 py-3 font-semibold text-ink">{h.title}</td>
              <td className="px-4 py-3">
                <select
                  aria-label={`Tint for ${h.title}`}
                  value={h.tint}
                  onChange={(e) => setHero((prev) => prev.map((x) => (x.id === h.id ? { ...x, tint: e.target.value as AcHeroSlot["tint"] } : x)))}
                  className="h-8 cursor-pointer rounded-tile-md border border-line bg-canvas px-2 text-xs capitalize text-ink"
                >
                  <option value="sand">sand</option>
                  <option value="sage">sage</option>
                  <option value="sky">sky</option>
                  <option value="blush">blush</option>
                  <option value="butter">butter</option>
                </select>
              </td>
              <td className="px-4 py-3">
                <AcPill tone={SLOT_CHIP[h.state].tone}>{SLOT_CHIP[h.state].label}</AcPill>
              </td>
              <td className="px-4 py-3 text-ink-faint">{h.runsThrough}</td>
              <td className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => {
                    const next = h.state === "live" ? "empty" : "live";
                    setHero((prev) => prev.map((x) => (x.id === h.id ? { ...x, state: next } : x)));
                    setNote(`Slot ${h.slot} set to ${next}`);
                  }}
                  className="cursor-pointer rounded-pill bg-accent-soft px-3 py-1.5 text-xs font-semibold text-accent transition-colors hover:brightness-95"
                >
                  {h.state === "live" ? "Vacate" : "Fill live"}
                </button>
              </td>
            </tr>
          ))}
        </AcDenseTable>
      </section>

      <div className="flex items-end justify-between gap-3">
        <section aria-label="Product rail ordering" className="min-w-0 flex-1 rounded-tile border border-line bg-card p-5">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <h2 className="font-display text-sm font-bold text-ink">Product rail slots</h2>
            {AC_SORT_MODES.map((m) => (
              <span key={m.value} className="rounded-pill bg-card-muted px-2.5 py-1 text-2xs text-ink-faint">
                {m.label} · {m.hint}
              </span>
            ))}
          </div>
          <AcDenseTable label="Product rail ordering" minWidth="760px" head={["Slot", "Product", "Sort style", "Evaluated positions", "Reorder"]}>
            {order.map((s, i) => (
              <tr key={s.slug}>
                <th scope="row" className="px-4 py-3 text-start font-display font-bold text-ink">
                  {s.slot}
                </th>
                <td className="px-4 py-3 font-semibold text-ink">{s.name}</td>
                <td className="px-4 py-3">
                  <select
                    aria-label={`Sort style for ${s.name}`}
                    value={styles[s.slug]}
                    onChange={(e) => {
                      const v = e.target.value as AcSlotStyle;
                      setStyles((p) => ({ ...p, [s.slug]: v }));
                      setNote(`${s.name} re-evaluated by “${STYLE_LABEL[v]}”`);
                    }}
                    className="h-8 cursor-pointer rounded-tile-md border border-line bg-canvas px-2 text-xs text-ink"
                  >
                    {AC_SORT_MODES.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3 text-ink-soft">{s.positions}</td>
                <td className="px-4 py-3">
                  <span className="inline-flex overflow-hidden rounded-pill border border-line">
                    <button type="button" onClick={() => moveProduct(i, -1)} disabled={i === 0} aria-label={`Move ${s.name} up`} className="flex size-8 cursor-pointer items-center justify-center border-e border-line bg-canvas text-ink-soft transition-colors hover:bg-card disabled:opacity-40">
                      <ArrowDown className="size-3.5 rotate-180" aria-hidden />
                    </button>
                    <button type="button" onClick={() => moveProduct(i, 1)} disabled={i === order.length - 1} aria-label={`Move ${s.name} down`} className="flex size-8 cursor-pointer items-center justify-center bg-canvas text-ink-soft transition-colors hover:bg-card disabled:opacity-40">
                      <ArrowDown className="size-3.5" aria-hidden />
                    </button>
                  </span>
                </td>
              </tr>
            ))}
          </AcDenseTable>
        </section>

        <aside className="w-56 shrink-0" aria-label="Storefront preview toggle">
          <button
            type="button"
            aria-pressed={preview}
            onClick={() => setPreview((v) => !v)}
            className="h-9 w-full cursor-pointer rounded-pill border border-line bg-card px-4 text-xs font-semibold text-ink transition-colors hover:bg-card-muted"
          >
            {preview ? "Hide storefront preview" : "Show storefront preview"}
          </button>
          {preview && (
            <div className="mt-3 space-y-2 rounded-tile bg-card p-3 shadow-tile">
              <p className="text-2xs font-semibold tracking-widest text-ink-faint uppercase">Storefront · preview</p>
              {hero
                .filter((h) => h.state !== "empty")
                .map((h) => (
                  <div key={h.id} className={`rounded-tile-md p-3 text-xs ${TINT_BG[h.tint]}`}>
                    <p className="text-2xs font-bold uppercase tracking-widest text-ink-faint">{h.eyebrow}</p>
                    <p className="font-display text-sm font-bold text-ink">{h.title}</p>
                  </div>
                ))}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {order.map((s) => (
                  <span key={s.slug} className="rounded-pill bg-card-muted px-2.5 py-1 text-2xs text-ink-soft">
                    {s.slot} {s.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
