"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, Check, ListChecks, X } from "@/components/icon";
import { Badge } from "@/components/ui/badge";
import { Tile } from "@/components/ui/tile";
import type { Role } from "./ag-demo";
import { ALL_PERMS, HIGH_RISK, MATRIX_SEED, PERM_GROUPS, ROLE_LABEL, ROLES } from "./ag-demo";

/* PAGE-151 — granular permission matrix. Super-admin column is locked on
   (break-glass invariant); high-risk rows glow sage/blush; a save-bar
   appears when the grid differs from the seeded truth.                     */

type Grid = Record<string, boolean>; // key = `${perm}::${role}`

function buildGrid(): Grid {
  const grid: Grid = {};
  for (const perm of ALL_PERMS) {
    for (const role of ROLES) {
      grid[`${perm}::${role}`] = role === "SUPER_ADMIN" ? true : Boolean(MATRIX_SEED[perm]?.[role] ?? false);
    }
  }
  return grid;
}

const keyOf = (perm: string, role: Role) => `${perm}::${role}`;

export function AgPermissionMatrix() {
  const [grid, setGrid] = useState<Grid>(buildGrid);
  const original = useMemo(() => buildGrid(), []);

  const dirtyKeys = useMemo(
    () => Object.keys(grid).filter((k) => grid[k] !== original[k]),
    [grid, original]
  );
  const dirty = dirtyKeys.length > 0;

  const flip = (perm: string, role: Role) =>
    setGrid((prev) => ({ ...prev, [keyOf(perm, role)]: !prev[keyOf(perm, role)] }));

  const discard = () => setGrid(original);

  return (
    <div className="flex flex-col gap-4 pb-20">
      <Tile tint="card" className="overflow-hidden border border-line">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
          <h2 className="flex items-center gap-2 font-display text-base font-bold text-ink">
            <ListChecks className="size-4" aria-hidden /> Permission matrix
          </h2>
          <span className="tnum text-2xs text-ink-soft">
            {ALL_PERMS.length} permissions × {ROLES.length} roles · {ALL_PERMS.length * ROLES.length} cells
          </span>
        </div>

        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Permission matrix grid">
          <table className="w-full min-w-[820px] text-[13px]">
            <caption className="sr-only">
              Permission-to-role assignment grid; high-risk rows are flagged and the super admin column is locked
            </caption>
            <thead>
              <tr className="border-b border-line bg-card-muted/60">
                <th
                  scope="col"
                  className="sticky start-0 z-10 bg-card px-4 py-2 text-start text-2xs uppercase tracking-widest text-ink-faint"
                >
                  Permission
                </th>
                {ROLES.map((role) => (
                  <th key={role} scope="col" className="px-2 py-2 text-center align-bottom">
                    <div className="flex flex-col items-center gap-1">
                      <span className={`block text-2xs font-bold ${role === "SUPER_ADMIN" ? "text-ok" : "text-ink"}`}>
                        {ROLE_LABEL[role]}
                      </span>
                      <span className="text-2xs font-medium text-ink-faint">{role.toLowerCase()}</span>
                    </div>
                  </th>
                ))}
                <th scope="col" className="px-2 py-2 text-center text-2xs font-bold text-ink-faint">
                  <span className="sr-only">Row actions</span>
                  <span aria-hidden>⋯</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {PERM_GROUPS.map((group) => (
                <RowsGroup
                  key={group.domain}
                  domain={group.domain}
                  perms={group.perms}
                  grid={grid}
                  flip={flip}
                  onRowAll={(perm, on) =>
                    setGrid((prev) => {
                      const next = { ...prev };
                      for (const role of ROLES) {
                        if (role === "SUPER_ADMIN") continue;
                        next[keyOf(perm, role)] = on;
                      }
                      return next;
                    })
                  }
                  onRowNone={(perm) =>
                    setGrid((prev) => {
                      const next = { ...prev };
                      for (const role of ROLES) {
                        if (role === "SUPER_ADMIN") continue;
                        next[keyOf(perm, role)] = false;
                      }
                      return next;
                    })
                  }
                />
              ))}
            </tbody>
          </table>
        </div>
      </Tile>

      {/* ── legend ── */}
      <Tile tint="card-muted" className="flex flex-wrap items-center gap-4 border border-line px-5 py-4 text-[13px]">
        <span className="flex items-center gap-2">
          <Badge tone="danger">high-risk</Badge>
          <span className="text-ink-soft">vault:view_codes, finance:adjust_ledger, system:permissions require a second approver on change</span>
        </span>
        <span className="ms-auto text-2xs text-ink-faint">
          Super admin inherits everything — the column is intentionally locked to reduce break-glass drift.
        </span>
      </Tile>

      {/* ── dirty save-bar ── */}
      <div
        aria-hidden={!dirty}
        className={`fixed inset-x-0 bottom-0 z-40 transition-transform duration-300 ease-expo ${dirty ? "translate-y-0" : "translate-y-full"}`}
      >
        <div className="mx-auto mb-4 flex max-w-[1400px] items-center gap-3 rounded-tile border border-line bg-card px-5 py-3 shadow-lift">
          <p className="text-[13px] font-semibold text-ink">
            <span className="tnum">{dirtyKeys.length}</span> unstaged permission change{dirtyKeys.length === 1 ? "" : "s"}
          </p>
          <span className="hidden text-2xs text-ink-faint md:inline">
            high-risk edits trigger a second-approver workflow at commit time
          </span>
          <div className="ms-auto flex items-center gap-2">
            <button
              type="button"
              onClick={discard}
              className="cursor-pointer rounded-pill border border-line bg-card px-4 py-2 text-xs font-semibold text-ink-soft hover:text-ink"
            >
              Discard
            </button>
            <button
              type="button"
              className="flex cursor-pointer items-center gap-2 rounded-pill bg-ok px-4 py-2 text-xs font-semibold text-canvas hover:brightness-105 active:scale-[0.98]"
            >
              <Check className="size-3.5" aria-hidden /> Stage changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function RowsGroup({
  domain,
  perms,
  grid,
  flip,
  onRowAll,
  onRowNone,
}: {
  domain: string;
  perms: { key: string; label: string }[];
  grid: Grid;
  flip: (perm: string, role: Role) => void;
  onRowAll: (perm: string, on: boolean) => void;
  onRowNone: (perm: string) => void;
}) {
  return (
    <>
      <tr>
        <th scope="colgroup" colSpan={ROLES.length + 2} className="border-b border-line bg-card-muted px-4 py-1.5 text-start text-2xs font-bold uppercase tracking-widest text-ink-soft">
          {domain}
        </th>
      </tr>
      {/* per-permission rows */}
      {perms.map((p) => {
        const hot = HIGH_RISK.has(p.key);
        return (
          <tr
            key={p.key}
            className={`h-11 border-b border-line/60 last:border-0 ${hot ? (p.key === "vault:view_codes" ? "bg-blush/60" : "bg-warn-soft/40") : "hover:bg-card-muted/60"}`}
          >
            <th scope="row" className="sticky start-0 z-10 bg-inherit border-e border-line/40 px-4 text-start">
              <span className="flex items-center gap-2">
                {hot ? <AlertTriangle className="size-3.5 shrink-0 text-danger" aria-label="High-risk permission" /> : <span className="size-3.5 shrink-0" aria-hidden />}
                <span className="font-semibold text-ink">{p.label}</span>
                <code className="tnum hidden font-mono text-2xs text-ink-faint md:inline">{p.key}</code>
              </span>
            </th>
            {ROLES.map((role) => {
              const k = keyOf(p.key, role);
              const locked = role === "SUPER_ADMIN";
              return (
                <td key={role} className={`px-2 py-2 ${locked ? "bg-ok-soft/40" : ""}`}>
                  <div className="flex justify-center">
                    <input
                      type="checkbox"
                      checked={grid[k] ?? false}
                      disabled={locked}
                      onChange={() => flip(p.key, role)}
                      aria-label={`${p.label} for ${ROLE_LABEL[role]}`}
                      className={`size-4 cursor-pointer accent-accent disabled:cursor-not-allowed ${locked ? "opacity-70" : ""}`}
                    />
                  </div>
                </td>
              );
            })}
            <td className="px-2 py-2">
              <div className="flex items-center justify-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    const partiallyOn = ROLES.some((r) => r !== "SUPER_ADMIN" && grid[keyOf(p.key, r)]);
                    onRowAll(p.key, !partiallyOn);
                  }}
                  aria-label={`Toggle all roles for ${p.label}`}
                  className="cursor-pointer rounded-pill p-1.5 text-ink-faint hover:bg-card hover:text-ink"
                  title="Toggle every editable role"
                >
                  <Check className="size-3.5" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => onRowNone(p.key)}
                  aria-label={`Revoke all editable roles for ${p.label}`}
                  className="cursor-pointer rounded-pill p-1.5 text-ink-faint hover:bg-card hover:text-ink"
                  title="Revoke every editable role"
                >
                  <X className="size-3.5" aria-hidden />
                </button>
              </div>
            </td>
          </tr>
        );
      })}
    </>
  );
}

