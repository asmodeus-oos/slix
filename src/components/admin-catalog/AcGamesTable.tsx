"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "@/components/icon";
import type { AcGameRow } from "./admin-data";
import { AcDenseTable, AcPill } from "./AcUi";

/* AcGamesTable — PAGE-092 games directory: search, platform filter chips,
   status + health pills derived locally, Edit deep-links into PAGE-094.   */

const STATUS_CHIP: Record<AcGameRow["status"], { tone: "ok" | "neutral" | "accent"; label: string }> = {
  active: { tone: "ok", label: "Active" },
  paused: { tone: "neutral", label: "Paused" },
  restocking: { tone: "accent", label: "Restocking" },
};

const HEALTH_CHIP: Record<AcGameRow["health"], { tone: "ok" | "warn" | "danger"; label: string }> = {
  healthy: { tone: "ok", label: "Healthy" },
  watch: { tone: "warn", label: "On watch" },
  degraded: { tone: "danger", label: "Degraded" },
};

const PLATFORMS = ["all", "mobile", "pc", "console", "app"] as const;

export function AcGamesTable({ rows }: { rows: AcGameRow[] }) {
  const [q, setQ] = useState("");
  const [platform, setPlatform] = useState<(typeof PLATFORMS)[number]>("all");

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return rows.filter(
      (r) =>
        (platform === "all" || r.platform === platform) &&
        (needle === "" ||
          r.name.toLowerCase().includes(needle) ||
          r.code.toLowerCase().includes(needle) ||
          r.publisher.toLowerCase().includes(needle)),
    );
  }, [rows, q, platform]);

  return (
    <section aria-label="Games directory">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <label htmlFor="ac-games-q" className="sr-only">
          Search games
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-3.5 -translate-y-1/2 text-ink-faint" aria-hidden />
          <input
            id="ac-games-q"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Game, code or publisher"
            className="h-9 w-64 cursor-text rounded-pill border border-line bg-card ps-8 pe-3 text-xs text-ink placeholder:text-ink-faint"
          />
        </div>
        <div role="group" aria-label="Filter by platform" className="flex flex-wrap gap-1.5">
          {PLATFORMS.map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={platform === p}
              onClick={() => setPlatform(p)}
              className={`cursor-pointer rounded-pill px-3 py-1.5 text-xs font-semibold capitalize transition-colors hover:brightness-95 ${
                platform === p ? "bg-accent-soft text-accent" : "bg-card-muted text-ink-soft"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <AcDenseTable
        label="Games directory"
        minWidth="860px"
        head={["Game", "Publisher", "Platform", "SKUs", "Status", "Supplier route", "Health", "Actions"]}
      >
        {filtered.map((r) => (
          <tr key={r.id} className="text-start">
            <th scope="row" className="px-4 py-3 text-start font-semibold text-ink">
              <span className="block">{r.name}</span>
              <span className="block text-2xs font-medium text-ink-faint">
                {r.code} · {r.id}
              </span>
            </th>
            <td className="px-4 py-3 text-ink-soft">{r.publisher}</td>
            <td className="px-4 py-3 text-ink-soft capitalize">{r.platform}</td>
            <td className="px-4 py-3 text-ink-soft">{r.activeSkus}</td>
            <td className="px-4 py-3">
              <AcPill tone={STATUS_CHIP[r.status].tone}>{STATUS_CHIP[r.status].label}</AcPill>
            </td>
            <td className="px-4 py-3 text-ink-soft">{r.supplierRoute}</td>
            <td className="px-4 py-3">
              <AcPill tone={HEALTH_CHIP[r.health].tone}>{HEALTH_CHIP[r.health].label}</AcPill>
            </td>
            <td className="px-4 py-3">
              <Link
                href={`/admin/catalog/games/${r.id}/edit`}
                className="cursor-pointer rounded-pill bg-accent-soft px-3 py-1.5 text-xs font-semibold text-accent transition-colors hover:brightness-95"
              >
                Edit
              </Link>
            </td>
          </tr>
        ))}
      </AcDenseTable>

      <p className="mt-2 text-2xs text-ink-faint" role="status">
        {filtered.length} of {rows.length} games shown
      </p>
    </section>
  );
}
