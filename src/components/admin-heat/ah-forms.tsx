"use client";

/* Admin-heat interactive forms — small leaf client components. All submits
   are demo-safe: local state only, no network. Amounts/counts use tnum.    */

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Check, Lock, ShieldCheck, X } from "@/components/icon";
import type { AhBlackKind } from "./admin-data";
import { AhBlackKinds, AhHmacNote } from "./admin-data";

/* ── Rule enable toggles (PAGE-136) ──────────────────────────────────────── */

export interface AhRuleRow {
  rule: string;
  name: string;
  watch: string;
  limit: string;
  severity: string;
  verdict: string;
  enabled: boolean;
}

export function AhRuleToggles({ rules }: { rules: AhRuleRow[] }) {
  const [state, setState] = useState(rules);
  const changed = state.filter((r, i) => r.enabled !== rules[i].enabled).length;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        // demo: pushes nothing; audit log would record the rule change
      }}
      className="space-y-0"
    >
      <ul className="flex flex-col">
        {state.map((r, i) => (
          <li
            key={r.rule}
            className={`flex flex-wrap items-center gap-3 border-line px-4 py-3.5 min-h-11 ${
              i < state.length - 1 ? "border-b" : ""
            }`}
          >
            <Badge
              tone={
                r.verdict === "block"
                  ? "danger"
                  : r.severity === "high"
                    ? "warn"
                    : "accent"
              }
            >
              {r.rule}
            </Badge>
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-ink">{r.name}</p>
              <p className="text-2xs text-ink-faint">
                watches {r.watch} — threshold{" "}
                <span className="tnum font-mono">{r.limit}</span>
              </p>
            </div>
            <span className="ms-auto text-2xs text-ink-faint">
              verdict: <strong className="text-ink-soft">{r.verdict}</strong>
            </span>
            {/* toggle */}
            <label className="flex cursor-pointer items-center gap-2 select-none">
              <span
                className={`relative inline-block h-6 w-11 rounded-pill border transition-colors ${
                  r.enabled ? "border-ok bg-ok" : "border-line bg-card-muted"
                }`}
              >
                <input
                  type="checkbox"
                  checked={r.enabled}
                  onChange={(e) => {
                    const next = [...state];
                    next[i] = { ...r, enabled: e.target.checked };
                    setState(next);
                  }}
                  className="peer absolute inset-0 size-full cursor-pointer opacity-0"
                  aria-label={`Enable ${r.rule} ${r.name}`}
                />
                <span
                  aria-hidden
                  className={`absolute top-0.5 size-5 rounded-pill bg-card shadow transition-all duration-150 ease-expo ${
                    r.enabled ? "left-[1.375rem]" : "left-0.5"
                  }`}
                />
              </span>
              <span className={`text-xs font-semibold ${r.enabled ? "text-ok" : "text-ink-faint"}`}>
                {r.enabled ? "on" : "off"}
              </span>
            </label>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-3 border-t border-line px-4 py-3">
        <p className="text-2xs text-ink-faint" aria-live="polite">
          {changed === 0
            ? "No staged changes."
            : `${changed} rule${changed === 1 ? "" : "s"} staged — audit-logged on save.`}
        </p>
        <div className="ms-auto flex gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={() => setState(rules)}>
            Reset
          </Button>
          <Button type="submit" size="sm" disabled={changed === 0}>
            Save rule chain
          </Button>
        </div>
      </div>
    </form>
  );
}

/* ── Blacklist add form (PAGE-137) ───────────────────────────────────────── */

function digestPreview(v: string): string {
  let h = 0;
  for (let i = 0; i < v.length; i++) h = (h * 31 + v.charCodeAt(i)) >>> 0;
  const hex = h.toString(16).padStart(8, "0");
  return `hmac:${hex.slice(0, 6)}…${hex.slice(4)}`;
}

export function AhBlacklistForm() {
  const [kind, setKind] = useState<AhBlackKind>("card");
  const [value, setValue] = useState("");
  const [reason, setReason] = useState("carding");
  const [expiry, setExpiry] = useState("30 days");

  const meta = AhBlackKinds.find((k) => k.value === kind)!;
  const digest = useMemo(() => (value ? digestPreview(value) : "hmac:————"), [value]);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setValue("");
      }}
      className="grid gap-4 md:grid-cols-2"
    >
      <div className="flex flex-col gap-1.5">
        <label htmlFor="bl-kind" className="text-sm font-medium text-ink-soft">
          Kind
        </label>
        <select
          id="bl-kind"
          value={kind}
          onChange={(e) => setKind(e.target.value as AhBlackKind)}
          className="h-12 cursor-pointer rounded-tile-md border border-line bg-card px-3 text-sm text-ink"
        >
          {AhBlackKinds.map((k) => (
            <option key={k.value} value={k.value}>
              {k.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="bl-value" className="text-sm font-medium text-ink-soft">
          Value to ban
        </label>
        <input
          id="bl-value"
          type="text"
          inputMode="text"
          autoComplete="off"
          required
          placeholder={meta.placeholder}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="h-12 w-full rounded-tile-md border border-line bg-card px-4 font-mono text-sm text-ink placeholder:font-sans placeholder:text-ink-faint"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="bl-reason" className="text-sm font-medium text-ink-soft">
          Reason
        </label>
        <select
          id="bl-reason"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="h-12 cursor-pointer rounded-tile-md border border-line bg-card px-3 text-sm text-ink"
        >
          {["carding", "bot farm", "friendly fraud", "gift farming", "+tag evasion", "sanctions hits"].map(
            (r) => (
              <option key={r}>{r}</option>
            )
          )}
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="bl-expiry" className="text-sm font-medium text-ink-soft">
          Expiration
        </label>
        <select
          id="bl-expiry"
          value={expiry}
          onChange={(e) => setExpiry(e.target.value)}
          className="h-12 cursor-pointer rounded-tile-md border border-line bg-card px-3 text-sm text-ink"
        >
          {["1 hour", "30 days", "permanent"].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </div>

      <div className="md:col-span-2 rounded-tile-md bg-card-muted px-4 py-3">
        <p className="flex items-start gap-2 text-2xs leading-relaxed text-ink-soft">
          <Lock className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden />
          {AhHmacNote}
        </p>
        <p className="tnum mt-1.5 font-mono text-xs text-ink" aria-live="polite">
          stored as <span className="text-accent">{digest}</span> · preview &quot;{value || meta.placeholder}&quot;
        </p>
      </div>

      <div className="md:col-span-2 flex items-center gap-3">
        <Button type="submit" size="md">
          Add to blacklist
        </Button>
        <p className="text-2xs text-ink-faint">Demo — submit is a no-op, nothing leaves this page.</p>
      </div>
    </form>
  );
}

/* ── Bot protection config switches (PAGE-142) ───────────────────────────── */

export interface AhBotConfigRow {
  control: string;
  detail: string;
  state: boolean;
}

export function AhBotConfigForm({ rows }: { rows: AhBotConfigRow[] }) {
  const [state, setState] = useState(rows);
  const changed = state.filter((r, i) => r.state !== rows[i].state).length;

  return (
    <form onSubmit={(e) => e.preventDefault()}>
      <ul className="flex flex-col">
        {state.map((r, i) => (
          <li
            key={r.control}
            className={`flex flex-wrap items-center gap-3 border-line py-3 ${
              i < state.length - 1 ? "border-b" : ""
            }`}
          >
            <span
              aria-hidden
              className={`flex size-8 items-center justify-center rounded-tile-md ${
                r.state ? "bg-ok-soft text-ok" : "bg-card-muted text-ink-faint"
              }`}
            >
              {r.state ? <ShieldCheck className="size-4" /> : <AlertTriangle className="size-4" />}
            </span>
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-ink">{r.control}</p>
              <p className="text-2xs text-ink-faint">{r.detail}</p>
            </div>
            <label className="ms-auto flex cursor-pointer items-center gap-2 select-none">
              <span
                className={`relative inline-block h-6 w-11 rounded-pill border transition-colors ${
                  r.state ? "border-ok bg-ok" : "border-line bg-card-muted"
                }`}
              >
                <input
                  type="checkbox"
                  checked={r.state}
                  onChange={(e) => {
                    const next = [...state];
                    next[i] = { ...r, state: e.target.checked };
                    setState(next);
                  }}
                  className="peer absolute inset-0 size-full cursor-pointer opacity-0"
                  aria-label={`Toggle ${r.control}`}
                />
                <span
                  aria-hidden
                  className={`absolute top-0.5 size-5 rounded-pill bg-card shadow transition-all duration-150 ease-expo ${
                    r.state ? "left-[1.375rem]" : "left-0.5"
                  }`}
                />
              </span>
              <span className={`text-xs font-semibold ${r.state ? "text-ok" : "text-ink-faint"}`}>
                {r.state ? "armed" : "off"}
              </span>
            </label>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-line pt-3">
        <p className="text-2xs text-ink-faint" aria-live="polite">
          {changed === 0 ? "Config in sync with edge." : `${changed} control${changed === 1 ? "" : "s"} staged.`}
        </p>
        <div className="ms-auto flex gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={() => setState(rows)}>
            Reset
          </Button>
          <Button type="submit" size="sm" disabled={changed === 0}>
            Push to edge
          </Button>
        </div>
      </div>
    </form>
  );
}

/* ── Tiny checklist row shared by KYC / SAR pages (static server data) ───── */

export function AhCheckDot({ state }: { state: "verified" | "mismatch" | "missing" }) {
  if (state === "verified")
    return (
      <Badge tone="ok">
        <Check className="size-3" aria-hidden />
        verified
      </Badge>
    );
  if (state === "mismatch")
    return (
      <Badge tone="warn">
        <X className="size-3" aria-hidden />
        mismatch
      </Badge>
    );
  return (
    <Badge tone="neutral">
      missing
    </Badge>
  );
}
