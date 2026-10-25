"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Check, Clock, Filter, Plus, Ticket, X } from "@/components/icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Tile } from "@/components/ui/tile";
import type { Campaign, CampaignState } from "./ag-demo";
import { CAMPAIGNS, GAME_LABELS, campaignState, countdownLabel } from "./ag-demo";

/* PAGE-145 — promotional campaign & flash-sale builder.
   Table renders a filtered campaign set (server passes the ?status slice);
   the drawer edits a local draft that seeds from the picked campaign.      */

const TONE: Record<CampaignState, "ok" | "accent" | "neutral"> = {
  running: "ok",
  scheduled: "accent",
  ended: "neutral",
};

interface DraftDelta {
  game: string;
  pct: number;
}

interface Draft {
  id: string | null;
  name: string;
  blurb: string;
  startsAt: string;
  endsAt: string;
  countdown: boolean;
  deltas: DraftDelta[];
}

const EMPTY_DRAFT: Draft = {
  id: null,
  name: "",
  blurb: "",
  startsAt: "2026-11-01",
  endsAt: "2026-11-05",
  countdown: true,
  deltas: [{ game: "pubg-mobile", pct: -10 }],
};

function dateOnly(iso: string): string {
  return iso.slice(0, 10);
}

export function AgCampaignBuilder({ campaigns }: { campaigns: Campaign[] }) {
  const [rows, setRows] = useState<Campaign[]>(CAMPAIGNS);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  /* Escape closes the drawer; body scroll locks while open. */
  useEffect(() => {
    if (!draft) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDraft(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [draft]);

  const draftError =
    draft && (draft.deltas.some((d) => d.pct > 0 || d.pct < -60)
      ? "Price deltas must sit between −60% and 0%."
      : draft.endsAt <= draft.startsAt
        ? "End date must fall after the start date."
        : null);

  const commitDraft = () => {
    if (!draft || draftError) return;
    if (draft.id) {
      setRows((prev) =>
        prev.map((c) =>
          c.id === draft.id
            ? {
                ...c,
                name: draft.name || c.name,
                blurb: draft.blurb,
                startsAt: new Date(`${dateOnly(draft.startsAt)}T08:00:00Z`).toISOString(),
                endsAt: new Date(`${dateOnly(draft.endsAt)}T23:59:00Z`).toISOString(),
                countdown: draft.countdown,
                deltas: draft.deltas,
              }
            : c
        )
      );
      setSaved(`Campaign “${draft.name}” updated — wired to the campaigns table on the next save gate.`);
    } else {
      const id = `cf-new-${rows.length + 1}`;
      setRows((prev) => [
        {
          id,
          name: draft.name || "Untitled campaign",
          blurb: draft.blurb,
          startsAt: new Date(`${dateOnly(draft.startsAt)}T08:00:00Z`).toISOString(),
          endsAt: new Date(`${dateOnly(draft.endsAt)}T23:59:00Z`).toISOString(),
          countdown: draft.countdown,
          deltas: draft.deltas,
        },
        ...prev,
      ]);
      setSaved(`Campaign “${draft.name}” created as a draft — pricing snapshot attaches on save.`);
    }
    setDraft(null);
  };

  return (
    <div className="flex flex-col gap-4">
      {saved && (
        <p role="status" className="flex items-center gap-2 rounded-tile-md bg-ok-soft px-4 py-3 text-[13px] font-medium text-ok">
          <Check className="size-4 shrink-0" aria-hidden /> {saved}
          <button
            type="button"
            onClick={() => setSaved(null)}
            aria-label="Dismiss notice"
            className="ms-auto cursor-pointer rounded-pill p-1 hover:bg-ok/10"
          >
            <X className="size-3.5" aria-hidden />
          </button>
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-[13px] text-ink-soft">
          <Filter className="size-3.5 shrink-0" aria-hidden />
          Status pills derive from the fixed operations clock (2026-10-25 12:00 UTC), never from client time.
        </p>
        <Button
          size="sm"
          variant="primary"
          onClick={() => {
            setDraft({ ...EMPTY_DRAFT });
            setSaved(null);
          }}
        >
          <Plus className="size-3.5" aria-hidden /> New campaign
        </Button>
      </div>

      <Tile tint="card" className="overflow-hidden border border-line">
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Campaigns table">
          <table className="w-full min-w-[720px] text-[13px]">
            <caption className="sr-only">Promotional campaigns with countdown banners and catalog pricing deltas</caption>
            <thead>
              <tr className="border-b border-line text-start text-2xs uppercase tracking-widest text-ink-faint">
                <th scope="col" className="px-4 py-2 text-start font-semibold">Campaign</th>
                <th scope="col" className="px-3 py-2 text-start font-semibold">Window</th>
                <th scope="col" className="px-3 py-2 text-start font-semibold">Countdown</th>
                <th scope="col" className="px-3 py-2 text-start font-semibold">Pricing scope</th>
                <th scope="col" className="px-3 py-2 text-start font-semibold">Status</th>
                <th scope="col" className="px-3 py-2 text-end font-semibold">Edit</th>
              </tr>
            </thead>
            <tbody>
              {campaigns.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-0">
                    <EmptyState icon={<Ticket className="size-8" />} title="No campaigns in this state" body="Switch the status tab or create a fresh campaign." />
                  </td>
                </tr>
              ) : (
                campaigns.map((c) => {
                  const st = campaignState(c.startsAt, c.endsAt);
                  return (
                    <tr key={c.id} className="h-11 border-b border-line/60 last:border-0 hover:bg-card-muted/60">
                      <td className="max-w-56 px-4 py-2">
                        <p className="truncate font-semibold text-ink">{c.name}</p>
                        <p className="truncate text-2xs text-ink-faint">{c.blurb}</p>
                      </td>
                      <td className="tnum whitespace-nowrap px-3 py-2 text-ink-soft">
                        {dateOnly(c.startsAt)} → {dateOnly(c.endsAt)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2">
                        {c.countdown && st !== "ended" ? (
                          <span className="inline-flex items-center gap-1 rounded-pill bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent">
                            <Clock className="size-3" aria-hidden />
                            <span className="tnum">{countdownLabel(c.endsAt)}</span>
                          </span>
                        ) : (
                          <span className="text-2xs text-ink-faint">{c.countdown ? "expired" : "no banner"}</span>
                        )}
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex max-w-64 flex-wrap gap-1">
                          {c.deltas.map((d) => (
                            <span
                              key={d.game}
                              className="tnum inline-flex items-center gap-1 rounded-pill bg-butter px-2 py-0.5 text-2xs font-semibold text-ink"
                            >
                              {GAME_LABELS[d.game] ?? d.game} <span className="text-ok">{d.pct}%</span>
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-3 py-2">
                        <Badge tone={TONE[st]}>{st}</Badge>
                      </td>
                      <td className="px-3 py-2 text-end">
                        <button
                          type="button"
                          onClick={() => {
                            setDraft({
                              id: c.id,
                              name: c.name,
                              blurb: c.blurb,
                              startsAt: dateOnly(c.startsAt),
                              endsAt: dateOnly(c.endsAt),
                              countdown: c.countdown,
                              deltas: c.deltas.map((d) => ({ ...d })),
                            });
                            setSaved(null);
                          }}
                          className="cursor-pointer rounded-pill bg-card-muted px-3 py-1.5 text-xs font-semibold text-ink-soft hover:text-ink"
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Tile>

      {/* ── create / edit drawer ── */}
      {draft && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <button
            type="button"
            aria-label="Close campaign drawer"
            onClick={() => setDraft(null)}
            className="absolute inset-0 cursor-default bg-ink/30 backdrop-blur-[2px]"
          />
          <Tile
            as="section"
            tint="card"
            role="dialog"
            aria-modal="true"
            aria-label={draft.id ? "Edit campaign" : "New campaign"}
            className="relative m-3 flex w-full max-w-md flex-col gap-3 overflow-y-auto p-6"
          >
            <div className="flex items-start justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-ink">{draft.id ? "Edit campaign" : "New campaign"}</h2>
              <button
                type="button"
                onClick={() => setDraft(null)}
                aria-label="Close"
                className="cursor-pointer rounded-pill p-2 text-ink-soft hover:bg-card-muted"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>

            <Input
              id="cf-name"
              label="Campaign name"
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              placeholder="e.g. Black Friday Gaming Fest"
            />
            <Input
              id="cf-blurb"
              label="Internal blurb"
              value={draft.blurb}
              onChange={(e) => setDraft({ ...draft, blurb: e.target.value })}
            />
            <div className="grid grid-cols-2 gap-3">
              <Input
                id="cf-start"
                label="Starts"
                type="date"
                value={draft.startsAt}
                onChange={(e) => setDraft({ ...draft, startsAt: e.target.value })}
              />
              <Input
                id="cf-end"
                label="Ends"
                type="date"
                value={draft.endsAt}
                onChange={(e) => setDraft({ ...draft, endsAt: e.target.value })}
              />
            </div>

            <label className="flex cursor-pointer items-center gap-3 rounded-tile-md bg-card-muted px-4 py-3">
              <input
                type="checkbox"
                checked={draft.countdown}
                onChange={(e) => setDraft({ ...draft, countdown: e.target.checked })}
                className="size-4 accent-accent"
              />
              <span className="text-[13px] font-medium text-ink">Automated countdown banner</span>
              <Clock className="ms-auto size-3.5 text-ink-faint" aria-hidden />
            </label>

            {/* scope + price deltas */}
            <fieldset className="flex flex-col gap-2">
              <legend className="text-sm font-medium text-ink-soft">Catalog pricing scope</legend>
              {draft.deltas.map((d, i) => (
                <div key={i} className="flex items-center gap-2">
                  <select
                    aria-label={`Game for pricing row ${i + 1}`}
                    value={d.game}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        deltas: draft.deltas.map((x, j) => (j === i ? { ...x, game: e.target.value } : x)),
                      })
                    }
                    className="h-12 min-w-0 flex-1 cursor-pointer rounded-tile-md border border-line bg-card px-3 text-2xs text-ink focus-visible:border-accent focus-visible:outline-hidden"
                  >
                    {Object.entries(GAME_LABELS).map(([slug, label]) => (
                      <option key={slug} value={slug}>{label}</option>
                    ))}
                  </select>
                  <div className="relative w-28 shrink-0">
                    <input
                      type="number"
                      aria-label={`Discount percent for pricing row ${i + 1}`}
                      min={-60}
                      max={0}
                      value={d.pct}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          deltas: draft.deltas.map((x, j) => (j === i ? { ...x, pct: Number(e.target.value) } : x)),
                        })
                      }
                      className="tnum h-12 w-full cursor-text rounded-tile-md border border-line bg-card pe-8 ps-4 text-2xs text-ink focus-visible:border-accent focus-visible:outline-hidden"
                    />
                    <span className="pointer-events-none absolute inset-y-0 end-3 flex items-center text-2xs text-ink-faint">%</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, deltas: draft.deltas.filter((_, j) => j !== i) })}
                    disabled={draft.deltas.length === 1}
                    aria-label={`Remove pricing row ${i + 1}`}
                    className="cursor-pointer rounded-pill p-2.5 text-ink-soft hover:bg-card-muted disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <X className="size-3.5" aria-hidden />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setDraft({ ...draft, deltas: [...draft.deltas, { game: "free-fire", pct: -10 }] })}
                className="self-start cursor-pointer rounded-pill bg-card-muted px-3 py-2 text-xs font-semibold text-ink-soft hover:text-ink"
              >
                + Add game to scope
              </button>
            </fieldset>

            {draftError && (
              <p className="flex items-start gap-2 rounded-tile-md bg-danger-soft px-3 py-2 text-xs font-medium text-danger">
                <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden /> {draftError}
              </p>
            )}

            <div className="mt-auto flex justify-end gap-2 pt-2">
              <Button variant="secondary" size="sm" onClick={() => setDraft(null)}>
                Discard
              </Button>
              <Button size="sm" onClick={commitDraft} disabled={Boolean(draftError)}>
                {draft.id ? "Save changes" : "Create campaign"}
              </Button>
            </div>
          </Tile>
        </div>
      )}
    </div>
  );
}
