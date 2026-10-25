"use client";

import { useState } from "react";
import { Check } from "@/components/icon";
import type { AcCategoryRow, AcPromoBadge } from "./admin-data";
import { AcDenseTable, AcPill } from "./AcUi";

/* AcCategories — PAGE-091 taxonomy manager: inline edit per row, promo
   badge + storefront visibility toggles, and a create form on top.       */

interface Draft {
  slug: string;
  label: string;
  nameId: string;
  sortOrder: number;
  promoBadge: AcPromoBadge;
  active: boolean;
}

const BADGE_CHIP: Record<AcPromoBadge, { tone: "neutral" | "warn" | "accent"; label: string }> = {
  none: { tone: "neutral", label: "None" },
  hot: { tone: "warn", label: "Hot badge" },
  new: { tone: "accent", label: "New badge" },
};

function toDraft(r: AcCategoryRow): Draft {
  return { slug: r.slug, label: r.names.en, nameId: r.names.id, sortOrder: r.sortOrder, promoBadge: r.promoBadge, active: r.active };
}

export function AcCategories({ rows }: { rows: AcCategoryRow[] }) {
  const [list, setList] = useState<AcCategoryRow[]>(rows);
  const [selected, setSelected] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  const [newLabel, setNewLabel] = useState("");
  const [newSlug, setNewSlug] = useState("");

  function openEdit(row: AcCategoryRow) {
    setSelected(row.id);
    setDraft(toDraft(row));
    setSaved(null);
  }

  function saveEdit() {
    if (!draft || !selected) return;
    setList((prev) =>
      prev.map((r) =>
        r.id === selected
          ? { ...r, slug: draft.slug, label: draft.label, sortOrder: draft.sortOrder, promoBadge: draft.promoBadge, active: draft.active, names: { en: draft.label, id: draft.nameId, pt: r.names.pt } }
          : r,
      ),
    );
    setSelected(null);
    setDraft(null);
    setSaved("Category changes staged for publish — audit-log entry drafted");
  }

  function createCategory() {
    if (!newSlug.trim() || !newLabel.trim()) return;
    const id = `cat-${newSlug}`;
    setList((prev) => [
      ...prev,
      {
        id,
        slug: newSlug.trim(),
        label: newLabel.trim(),
        sortOrder: (prev[prev.length - 1]?.sortOrder ?? 0) + 10,
        products: 0,
        promoBadge: "none",
        active: false,
        names: { en: newLabel.trim(), id: "" },
      },
    ]);
    setNewLabel("");
    setNewSlug("");
    setSaved(`Category “${newLabel.trim()}” created inactive — assign SKUs before publishing`);
  }

  function toggleActive(row: AcCategoryRow) {
    setList((prev) => prev.map((r) => (r.id === row.id ? { ...r, active: !r.active } : r)));
    setSaved(`${row.label} toggled ${row.active ? "hidden" : "visible"} on the storefront`);
  }

  return (
    <section aria-label="Catalog categories" className="space-y-4">
      {saved && (
        <p role="status" className="flex items-center gap-2 rounded-tile-md bg-ok-soft px-4 py-3 text-xs font-medium text-ok">
          <Check className="size-4" aria-hidden /> {saved}
        </p>
      )}

      <div className="rounded-tile border border-line bg-card p-4">
        <h2 className="mb-3 font-display text-sm font-bold text-ink">Create category</h2>
        <form
          className="flex flex-wrap items-end gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            createCategory();
          }}
        >
          <div className="flex flex-col gap-1">
            <label htmlFor="cat-slug" className="text-2xs font-semibold text-ink-faint uppercase">
              Slug
            </label>
            <input
              id="cat-slug"
              value={newSlug}
              onChange={(e) => setNewSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))}
              placeholder="e.g. shooter-arena"
              className="h-9 w-44 cursor-text rounded-tile-md border border-line bg-canvas px-3 text-xs text-ink placeholder:text-ink-faint"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="cat-label" className="text-2xs font-semibold text-ink-faint uppercase">
              English label
            </label>
            <input
              id="cat-label"
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              placeholder="e.g. Shooter arena"
              className="h-9 w-52 cursor-text rounded-tile-md border border-line bg-canvas px-3 text-xs text-ink placeholder:text-ink-faint"
            />
          </div>
          <button
            type="submit"
            disabled={!newSlug.trim() || !newLabel.trim()}
            className="h-9 cursor-pointer rounded-pill bg-ink px-4 text-xs font-semibold text-canvas transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-45"
          >
            Create inactive
          </button>
        </form>
      </div>

      <AcDenseTable
        label="Categories taxonomy"
        minWidth="900px"
        head={["Order", "Slug", "EN label", "ID label", "Products", "Promo badge", "Storefront", "Actions"]}
      >
        {list.map((r) => (
          <tr key={r.id}>
            <th scope="row" className="px-4 py-3 text-start font-semibold text-ink">
              {r.sortOrder}
            </th>
            <td className="px-4 py-3 text-ink-soft">{r.slug}</td>
            <td className="px-4 py-3 font-medium text-ink">{r.label}</td>
            <td className="px-4 py-3 text-ink-soft">{r.names.id || "—"}</td>
            <td className="px-4 py-3 text-ink-soft">{r.products}</td>
            <td className="px-4 py-3">
              <AcPill tone={BADGE_CHIP[r.promoBadge].tone}>{BADGE_CHIP[r.promoBadge].label}</AcPill>
            </td>
            <td className="px-4 py-3">
              <button
                type="button"
                aria-pressed={r.active}
                onClick={() => toggleActive(r)}
                className={`cursor-pointer rounded-pill px-3 py-1.5 text-xs font-semibold transition-colors hover:brightness-95 ${
                  r.active ? "bg-ok-soft text-ok" : "bg-card-muted text-ink-faint"
                }`}
              >
                {r.active ? "Visible" : "Hidden"}
              </button>
            </td>
            <td className="px-4 py-3">
              <button
                type="button"
                onClick={() => (selected === r.id ? (setSelected(null), setDraft(null)) : openEdit(r))}
                className="cursor-pointer rounded-pill bg-accent-soft px-3 py-1.5 text-xs font-semibold text-accent transition-colors hover:brightness-95"
              >
                {selected === r.id ? "Close" : "Edit"}
              </button>
            </td>
          </tr>
        ))}
      </AcDenseTable>

      {draft && selected && (
        <form
          aria-label={`Edit ${draft.label}`}
          className="rounded-tile border border-accent-soft bg-card p-4"
          onSubmit={(e) => {
            e.preventDefault();
            saveEdit();
          }}
        >
          <h2 className="mb-3 font-display text-sm font-bold text-ink">Editing “{draft.label}”</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex flex-col gap-1">
              <label htmlFor="ed-slug" className="text-2xs font-semibold text-ink-faint uppercase">
                Slug
              </label>
              <input id="ed-slug" value={draft.slug} onChange={(e) => setDraft({ ...draft, slug: e.target.value })} className="h-9 cursor-text rounded-tile-md border border-line bg-canvas px-3 text-xs text-ink" />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="ed-label" className="text-2xs font-semibold text-ink-faint uppercase">
                EN label
              </label>
              <input id="ed-label" value={draft.label} onChange={(e) => setDraft({ ...draft, label: e.target.value })} className="h-9 cursor-text rounded-tile-md border border-line bg-canvas px-3 text-xs text-ink" />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="ed-id" className="text-2xs font-semibold text-ink-faint uppercase">
                ID label
              </label>
              <input id="ed-id" value={draft.nameId} onChange={(e) => setDraft({ ...draft, nameId: e.target.value })} className="h-9 cursor-text rounded-tile-md border border-line bg-canvas px-3 text-xs text-ink" />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="ed-order" className="text-2xs font-semibold text-ink-faint uppercase">
                Sort order
              </label>
              <input
                id="ed-order"
                type="number"
                value={draft.sortOrder}
                onChange={(e) => setDraft({ ...draft, sortOrder: Number(e.target.value) })}
                className="h-9 cursor-text rounded-tile-md border border-line bg-canvas px-3 text-xs text-ink tnum"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="ed-badge" className="text-2xs font-semibold text-ink-faint uppercase">
                Promo badge
              </label>
              <select
                id="ed-badge"
                value={draft.promoBadge}
                onChange={(e) => setDraft({ ...draft, promoBadge: e.target.value as AcPromoBadge })}
                className="h-9 cursor-pointer rounded-tile-md border border-line bg-canvas px-3 text-xs text-ink"
              >
                <option value="none">None</option>
                <option value="hot">Hot badge</option>
                <option value="new">New badge</option>
              </select>
            </div>
          </div>
          <div className="mt-3 flex gap-2">
            <button type="submit" className="h-9 cursor-pointer rounded-pill bg-ink px-4 text-xs font-semibold text-canvas transition-opacity hover:opacity-85">
              Save category
            </button>
            <button
              type="button"
              onClick={() => {
                setSelected(null);
                setDraft(null);
              }}
              className="h-9 cursor-pointer rounded-pill border border-line bg-canvas px-4 text-xs font-semibold text-ink-soft"
            >
              Discard
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
