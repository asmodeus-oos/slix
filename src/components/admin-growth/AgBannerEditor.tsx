"use client";

import { useMemo, useState } from "react";
import { Check, Clock, Layout } from "@/components/icon";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Tile } from "@/components/ui/tile";
import type { Banner, Tint } from "./ag-demo";
import { BANNERS } from "./ag-demo";

/* PAGE-144 — storefront banner & hero carousel editor.
   Drag-to-reorder (HTML5 DnD + keyboard move buttons), enable toggles and a
   WYSIWYG-lite draft panel. Tints are token pastels only.                  */

const TINTS: Tint[] = ["sand", "sage", "sky", "blush", "butter"];

const TINT_SWATCH: Record<Tint, string> = {
  sand: "bg-sand",
  sage: "bg-sage",
  sky: "bg-sky",
  blush: "bg-blush",
  butter: "bg-butter",
};

function GripIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden className="size-4">
      <path d="M9 6h.01M9 12h.01M9 18h.01M15 6h.01M15 12h.01M15 18h.01" />
    </svg>
  );
}

export function AgBannerEditor() {
  const [rows, setRows] = useState<Banner[]>(BANNERS);
  const [dragId, setDragId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const [selectedId] = useState<string>(BANNERS[0].id);

  const selected = useMemo(
    () => rows.find((b) => b.id === selectedId) ?? rows[0],
    [rows, selectedId]
  );

  const reorder = (fromId: string, toId: string) => {
    if (fromId === toId) return;
    setRows((prev) => {
      const next = [...prev];
      const from = next.findIndex((b) => b.id === fromId);
      const to = next.findIndex((b) => b.id === toId);
      if (from < 0 || to < 0) return prev;
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  };

  const moveBy = (id: string, delta: number) => {
    setRows((prev) => {
      const i = prev.findIndex((b) => b.id === id);
      const j = i + delta;
      if (i < 0 || j < 0 || j >= prev.length) return prev;
      const next = [...prev];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  };

  const patch = (id: string, changes: Partial<Banner>) =>
    setRows((prev) => prev.map((b) => (b.id === id ? { ...b, ...changes } : b)));

  const liveCount = rows.filter((b) => b.enabled).length;

  const onEditField = (changes: Partial<Banner>) => {
    if (selected) patch(selected.id, changes);
  };

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,420px)]">
      {/* ── Orderable banner list ── */}
      <Tile tint="card" className="border border-line p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-bold text-ink">Billboard queue</h2>
            <p className="text-xs text-ink-soft">
              Render order is queue order · <span className="tnum font-semibold text-ink">{liveCount}</span> of{" "}
              <span className="tnum">{rows.length}</span> live
            </p>
          </div>
          <span className="hidden items-center gap-1.5 text-2xs text-ink-faint sm:flex">
            <GripIcon /> drag rows · or use ↑ ↓ to reorder
          </span>
        </div>

        {rows.length === 0 ? (
          <EmptyState icon={<Layout className="size-8" />} title="No banners yet" body="Create the first storefront billboard from the editor panel." />
        ) : (
          <ul className="flex flex-col gap-2" aria-label="Banner queue">
            {rows.map((b, idx) => (
              <li
                key={b.id}
                draggable
                onDragStart={(e) => {
                  setDragId(b.id);
                  e.dataTransfer.effectAllowed = "move";
                  e.dataTransfer.setData("text/plain", b.id);
                }}
                onDragEnd={() => {
                  setDragId(null);
                  setOverId(null);
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setOverId(b.id);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  const from = dragId ?? e.dataTransfer.getData("text/plain");
                  if (from) reorder(from, b.id);
                  setDragId(null);
                  setOverId(null);
                }}
                className={`group flex h-11 items-center gap-2 rounded-tile-md border bg-card px-2 text-[13px] transition-colors ${
                  dragId === b.id ? "opacity-40" : ""
                } ${overId === b.id && dragId !== b.id ? "border-accent" : "border-line"}`}
              >
                <span className="cursor-grab text-ink-faint group-hover:text-ink-soft" aria-hidden>
                  <GripIcon />
                </span>
                <span className="tnum w-5 text-2xs text-ink-faint">{idx + 1}</span>
                <span className={`size-3 shrink-0 rounded-pill ${TINT_SWATCH[b.tint]} border border-line`} aria-hidden />
                <span className={`min-w-0 flex-1 truncate font-medium ${b.enabled ? "text-ink" : "text-ink-faint line-through decoration-ink-faint/50"}`}>
                  {b.title}
                </span>
                <code className="hidden max-w-44 truncate font-mono text-2xs text-ink-faint md:inline">{b.href}</code>
                <Badge tone={b.enabled ? "ok" : "neutral"}>{b.enabled ? "Live" : "Off"}</Badge>

                {/* keyboard reorder + state buttons */}
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveBy(b.id, -1)}
                    disabled={idx === 0}
                    aria-label={`Move "${b.title}" up`}
                    className="cursor-pointer rounded-pill px-1.5 py-1 text-xs text-ink-soft hover:bg-card-muted disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() => moveBy(b.id, 1)}
                    disabled={idx === rows.length - 1}
                    aria-label={`Move "${b.title}" down`}
                    className="cursor-pointer rounded-pill px-1.5 py-1 text-xs text-ink-soft hover:bg-card-muted disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={b.enabled}
                    aria-label={`Toggle "${b.title}" ${b.enabled ? "off" : "on"}`}
                    onClick={() => patch(b.id, { enabled: !b.enabled })}
                    className={`relative h-6 w-11 cursor-pointer rounded-pill border border-line transition-colors ${b.enabled ? "bg-ok" : "bg-card-muted"}`}
                  >
                    <span
                      aria-hidden
                      className={`absolute top-0.5 size-4.5 rounded-pill bg-canvas shadow-tile transition-transform ${b.enabled ? "translate-x-5.5" : "translate-x-0.5"}`}
                    />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <p className="mt-3 rounded-tile-md bg-card-muted px-3 py-2 text-2xs text-ink-soft">
          Banners publish on <span className="font-semibold text-ink">Save changes</span>. Deep links are validated against
          the live route table at save time — broken links queue an audit event.
        </p>
      </Tile>

      {/* ── WYSIWYG-lite editor + live preview ── */}
      {selected && (
        <div className="flex flex-col gap-4">
          <Tile tint="card" className="border border-line p-5">
            <h2 className="mb-3 font-display text-base font-bold text-ink">Editor · {selected.id}</h2>
            <div className="flex flex-col gap-3">
              <Input
                id="bn-title"
                label="Headline"
                value={selected.title}
                onChange={(e) => onEditField({ title: e.target.value })}
                maxLength={60}
              />
              <Input
                id="bn-sub"
                label="Subtitle"
                value={selected.subtitle}
                onChange={(e) => onEditField({ subtitle: e.target.value })}
                maxLength={90}
              />
              <Input
                id="bn-cta"
                label="CTA label"
                value={selected.cta}
                onChange={(e) => onEditField({ cta: e.target.value })}
                maxLength={30}
              />
              <Input
                id="bn-href"
                label="Click-through deep link"
                hint="Route into the storefront, e.g. /topup/pubg-mobile"
                value={selected.href}
                onChange={(e) => onEditField({ href: e.target.value })}
                className="font-mono text-xs"
              />
              <fieldset className="flex flex-col gap-1.5">
                <legend className="text-sm font-medium text-ink-soft">Theme tint</legend>
                <div className="flex gap-2" role="radiogroup" aria-label="Theme tint">
                  {TINTS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      role="radio"
                      aria-checked={selected.tint === t}
                      aria-label={t}
                      onClick={() => onEditField({ tint: t })}
                      className={`size-8 cursor-pointer rounded-tile-md border-2 ${
                        TINT_SWATCH[t]
                      } ${selected.tint === t ? "border-accent" : "border-line hover:border-ink-soft/40"}`}
                    >
                      {selected.tint === t && <Check className="m-auto size-3.5 text-ink" aria-hidden />}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>
          </Tile>

          {/* live preview */}
          <Tile tint="card" className="border border-line p-5">
            <div className="mb-3 flex items-center gap-2">
              <Clock className="size-3.5 text-ink-faint" aria-hidden />
              <h2 className="font-display text-sm font-bold text-ink">Live preview</h2>
              <Badge tone="accent" className="ms-auto">
                {selected.placement}
              </Badge>
            </div>
            <div className={`relative overflow-hidden rounded-tile ${TINT_SWATCH[selected.tint]} border border-line`}>
              <div className="flex flex-col gap-2 p-6">
                <span className="w-max rounded-pill bg-card/70 px-2.5 py-1 text-2xs font-semibold uppercase tracking-widest text-ink-soft">
                  Limited offer
                </span>
                <p className="font-display text-xl font-bold leading-tight text-ink">{selected.title || "Untitled banner"}</p>
                <p className="max-w-sm text-[13px] text-ink-soft">{selected.subtitle || "No subtitle yet."}</p>
                <span className="mt-1 inline-flex w-max items-center gap-2 rounded-pill bg-ink px-4 py-2 text-xs font-semibold text-canvas">
                  {selected.cta || "Shop now"}
                </span>
                <code className="mt-1 font-mono text-2xs text-ink-soft">{selected.href || "/"}</code>
              </div>
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-2xs text-ink-faint">
              <Layout className="size-3" aria-hidden /> Aspect 21:9 billboard · 9:16 mobile crop auto-derived
            </p>
          </Tile>
        </div>
      )}
    </div>
  );
}
