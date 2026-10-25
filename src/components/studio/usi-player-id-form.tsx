"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Shield, Globe } from "@/components/icon";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import type { IdField, StudioConfig } from "@/lib/studio-config";

/* ── PlayerIdForm — per-game ID validation state machine (pages 023–030) ─────
   Machine: idle → validating (debounced, dummy gateway lookup) → confirmed
   (nickname + avatar + level + "official" note), or format-error with the
   per-game copy. A11y contract: aria-invalid + aria-describedby through
   <Input>, one polite aria-live status region, 48px inputs and selects.   */

export type PlayerStatus = "idle" | "format-error" | "validating" | "confirmed";

export interface PlayerPayload {
  status: PlayerStatus;
  display: string;
  nickname?: string;
  level?: number;
}

const NICK_BASES = [
  "NanoStrike", "CloudRider", "SteelPanda", "NightOwl", "PixelWave",
  "IronFalcon", "GhostByte", "SwiftCrown", "LavaFox", "EchoZebra",
];

const GATEWAY_MS = 750;

function seedOf(seed: string): number {
  let h = 7;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return h;
}

function fakeNickname(seed: string): string {
  const h = seedOf(seed);
  return `${NICK_BASES[h % NICK_BASES.length]}${10 + (h % 90)}`;
}

function fakeLevel(seed: string): number {
  return 18 + (seedOf(seed) % 42);
}

/* Reject-and-flag rule: empty or fully valid is fine; anything containing
   characters the pattern could never accept flips to format-error, while
   "still too short" stays idle so typing never flashes red mid-word.       */
/** Compiled per call from the serialized `pattern` string (RegExp cannot
    cross the server→client prop boundary; these are tiny, single-use).   */
function compilePattern(pattern: string): RegExp {
  return new RegExp(pattern);
}

function fieldError(field: IdField, value: string): string | null {
  const v = value.trim();
  if (v === "" || compilePattern(field.pattern).test(v)) return null;
  const lenient =
    field.inputMode === "numeric" ? /^\d*$/.test(v) : /^[A-Za-z0-9_.]*$/.test(v);
  if (lenient && v.length <= field.maxLen) return null; // still typing — stay idle
  return field.error;
}

export function PlayerIdForm({
  uidPrefix,
  gameName,
  gamePattern,
  config,
  prefill,
  serverValue,
  onServerChange,
  regionValue,
  onRegionChange,
  onStatus,
}: {
  uidPrefix: string;
  gameName: string;
  gamePattern: string;
  config: StudioConfig;
  prefill?: { id?: string; zone?: string };
  serverValue?: string;
  onServerChange?: (value: string) => void;
  regionValue?: string;
  onRegionChange?: (value: string) => void;
  onStatus: (payload: PlayerPayload) => void;
}) {
  const [values, setValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = { id: prefill?.id?.slice(0, 20) ?? "" };
    if (config.idFields.some((f) => f.key === "zone")) {
      initial.zone = prefill?.zone ?? "";
    }
    return initial;
  });

  const [resolution, setResolution] = useState<{
    joined: string;
    nickname: string;
    level?: number;
  } | null>(null);

  /* Only the async gateway verdict is state; every other machine state is
     derived synchronously from the typed values (no setState in effects). */
  const onStatusRef = useRef(onStatus);
  useEffect(() => {
    onStatusRef.current = onStatus;
  });

  const selectedServer = (config.servers ?? []).find((s) => s.value === serverValue);
  const joined = config.idFields.map((f) => values[f.key] ?? "").join("|");
  const display = joined.replace(/\|/g, " ");
  const errorsNow = config.idFields
    .map((f) => fieldError(f, values[f.key] ?? ""))
    .filter((x): x is string => x != null);

  /* Gateway mimic: filled + valid → 750 ms lookup → nickname resolution.
     Re-typing invalidates the old verdict (keyed by the joined id).      */
  useEffect(() => {
    if (joined === "" || errorsNow.length > 0) return;
    const t = window.setTimeout(() => {
      setResolution({
        joined,
        nickname: fakeNickname(joined),
        level: config.showLevel ? fakeLevel(joined) : undefined,
      });
    }, GATEWAY_MS);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [joined]);

  const resolved = resolution && resolution.joined === joined ? resolution : null;
  const filledNow = config.idFields.every((f) => (values[f.key] ?? "").trim() !== "");
  const status: PlayerStatus =
    errorsNow.length > 0 ? "format-error" : !filledNow ? "idle" : resolved ? "confirmed" : "validating";
  const nickname = resolved?.nickname;
  const level = resolved?.level;

  /* Parent contract: emit the full payload whenever the machine moves. */
  useEffect(() => {
    const next: PlayerPayload =
      status === "confirmed" && resolved
        ? { status, display, nickname: resolved.nickname, level: resolved.level }
        : { status, display };
    onStatusRef.current(next);
  }, [status, display, resolved]);

  return (
    <div className="flex flex-col gap-4">
      {config.servers && (
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${uidPrefix}-server`} className="text-sm font-medium text-ink-soft">
            {config.serverLabel ?? "Server"}
            <span aria-hidden className="text-2xs font-normal text-ink-faint"> — routes your delivery</span>
          </label>
          <div className="relative">
            <Globe
              className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-ink-faint"
              aria-hidden
            />
            <select
              id={`${uidPrefix}-server`}
              value={serverValue ?? config.servers[0].value}
              onChange={(e) => onServerChange?.(e.target.value)}
              className="h-12 w-full cursor-pointer appearance-none rounded-tile-md border border-line bg-card ps-10 pe-8 text-sm font-medium text-ink focus-visible:border-accent focus-visible:outline-hidden"
            >
              {config.servers.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
            <svg
              viewBox="0 0 24 24"
              className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-ink-faint"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden
            >
              <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          {selectedServer?.hint != null && (
            <p className="text-2xs text-ink-faint">{selectedServer.hint}</p>
          )}
        </div>
      )}

      {config.regions && (
        <fieldset className="flex flex-col gap-1.5">
          <legend className="text-sm font-medium text-ink-soft">Publishing region</legend>
          <div className="flex flex-wrap gap-2">
            {config.regions.map((r) => (
              <label
                key={r}
                className="has-checked:border-accent has-checked:bg-accent-soft flex h-12 cursor-pointer items-center rounded-pill border border-line bg-card px-4 text-sm font-medium text-ink-soft transition-colors duration-150 has-checked:text-ink"
              >
                <input
                  type="radio"
                  name={`${uidPrefix}-region`}
                  value={r}
                  checked={regionValue === r}
                  onChange={() => onRegionChange?.(r)}
                  className="sr-only"
                />
                {r}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {config.idFields.map((field) => (
        <Input
          key={field.key}
          id={`${uidPrefix}-${field.key}`}
          type="text"
          label={field.label}
          hint={field.hint}
          error={errorsNow.length > 0 ? fieldError(field, values[field.key] ?? "") ?? undefined : undefined}
          required
          inputMode={field.inputMode}
          autoComplete="off"
          spellCheck={false}
          maxLength={field.maxLen}
          placeholder={field.placeholder}
          className="tnum"
          value={values[field.key] ?? ""}
          onChange={(e) =>
            setValues((v) => ({ ...v, [field.key]: e.target.value.slice(0, field.maxLen) }))
          }
        />
      ))}

      {/* One polite region announces every machine transition */}
      <div role="status" aria-live="polite">
        {status === "validating" && (
          <div className="flex items-center gap-2 rounded-tile-md bg-card-muted px-4 py-3">
            <span
              aria-hidden
              className="size-4 animate-spin rounded-pill border-2 border-warn border-t-transparent"
            />
            <p className="text-sm text-ink-soft">Checking with the {gameName} delivery ledger…</p>
            <Badge tone="accent" className="hidden sm:inline-flex">
              validating
            </Badge>
          </div>
        )}
        {status === "confirmed" && (
          <div className="flex items-start gap-3 rounded-tile-md bg-card-muted px-4 py-3.5">
            <span
              aria-hidden
              className="flex size-10 shrink-0 items-center justify-center rounded-tile-md bg-accent-soft font-display text-base font-bold text-accent"
            >
              {(nickname ?? "?").slice(0, 1)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-ink">
                {nickname}
                {config.showLevel && level != null && (
                  <Badge tone="warn">lvl {level}</Badge>
                )}
                {selectedServer && <Badge tone="neutral" dot={false}>{selectedServer.label}</Badge>}
                {regionValue && <Badge tone="neutral" dot={false}>{regionValue}</Badge>}
              </p>
              <p className="mt-0.5 text-2xs text-ink-soft">
                <Check className="me-1 inline size-3.5 text-ok" aria-hidden />
                Check-verified against official {gameName} servers — credits deliver to exactly this
                account.
              </p>
            </div>
          </div>
        )}
        {status === "format-error" && (
          <p className="text-2xs text-ink-faint">
            <Shield className="me-1 inline size-3.5 text-danger" aria-hidden />
            Fix the highlighted field — we can only route credits to a real account.
          </p>
        )}
        {status === "idle" && (
          <p className="text-2xs text-ink-faint">
            <Shield className="me-1 inline size-3.5 text-ok" aria-hidden />
            {gamePattern} — lookup is read-only; we never touch your account.
          </p>
        )}
      </div>
    </div>
  );
}
