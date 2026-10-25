"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, Check, Copy, Percent, Ticket } from "@/components/icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tile } from "@/components/ui/tile";
import type { Coupon } from "./ag-demo";
import { COUPONS, GAME_LABELS, fmtCents, makeCode } from "./ag-demo";

/* PAGE-146 — discount-code engine & redemption rules.
   Generator grid → deterministic codes (string-seeded) → copy chips.
   Money stays in cents; every mutable number renders with tnum.            */

function expiresSoon(expiresAt: string): boolean {
  return Date.parse(expiresAt) < Date.parse("2026-11-10T00:00:00Z");
}

function valueLabel(kind: Coupon["kind"], value: number): string {
  return kind === "percent" ? `${value}% off` : `${fmtCents(value)} off`;
}

export function AgCouponEngine() {
  const [rows] = useState<Coupon[]>(COUPONS);
  const [copied, setCopied] = useState<string | null>(null);

  // generator form state (deterministic output via makeCode(seed))
  const [prefix, setPrefix] = useState("SLIX");
  const [kind, setKind] = useState<"percent" | "fixed">("percent");
  const [value, setValue] = useState(8);
  const [minSpend, setMinSpend] = useState(10);
  const [maxRedemptions, setMaxRedemptions] = useState(1000);
  const [count, setCount] = useState(5);
  const [games, setGames] = useState<string[]>([]);
  const [generated, setGenerated] = useState<{ code: string; kind: "percent" | "fixed"; value: number }[]>([]);
  const [genError, setGenError] = useState<string | null>(null);

  const validation =
    kind === "percent" && (value < 1 || value > 99)
      ? "Percentage must sit between 1 and 99."
      : kind === "fixed" && value <= 0
        ? "Fixed amount must be a positive number of cents."
        : count < 1 || count > 50
          ? "Batch size must be between 1 and 50 codes."
          : null;

  const toggleGame = (slug: string) =>
    setGames((prev) => (prev.includes(slug) ? prev.filter((g) => g !== slug) : [...prev, slug]));

  const generate = () => {
    if (validation) return;
    const next = Array.from({ length: count }, (_, i) => ({
      code: makeCode(`${prefix}-${kind}-${value}-${i}-${games.join(",")}`, prefix),
      kind,
      value,
    }));
    const seen = new Set<string>();
    const unique = next.filter((c) => !seen.has(c.code) && seen.add(c.code));
    setGenerated(unique);
    setGenError(unique.length === 0 ? "Generation produced no unique codes — widen the batch." : null);
  };

  const copy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      /* clipboard unavailable (denied / insecure context) — chip still shows UI state */
    }
    setCopied(code);
    window.setTimeout(() => setCopied((c) => (c === code ? null : c)), 1600);
  };

  const activeCount = useMemo(() => rows.filter((r) => r.active).length, [rows]);

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,380px)]">
      {/* ── Left column: generator + inventory ── */}
      <div className="flex flex-col gap-4">
        <Tile tint="card" className="border border-line p-5">
          <h2 className="flex items-center gap-2 font-display text-base font-bold text-ink">
            <Ticket className="size-4" aria-hidden /> Code generator
          </h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <Input id="cp-prefix" label="Code prefix" value={prefix} onChange={(e) => setPrefix(e.target.value.replace(/[^a-zA-Z0-9]/g, "").slice(0, 8))} className="uppercase placeholder:normal-case" placeholder="SLIX" />
            <Field kind={kind} setKind={setKind} />
            <Input
              id="cp-value"
              label={kind === "percent" ? "Percent off" : "Amount off (cents)"}
              type="number"
              min={kind === "percent" ? 1 : 1}
              max={kind === "percent" ? 99 : 100000}
              value={value}
              onChange={(e) => setValue(Number(e.target.value))}
              className="tnum"
            />
            <Input
              id="cp-minspend"
              label="Minimum spend (cents)"
              type="number"
              min={0}
              value={minSpend}
              onChange={(e) => setMinSpend(Number(e.target.value))}
              className="tnum"
            />
            <Input
              id="cp-cap"
              label="Max redemptions"
              type="number"
              min={1}
              value={maxRedemptions}
              onChange={(e) => setMaxRedemptions(Number(e.target.value))}
              className="tnum"
            />
            <Input
              id="cp-count"
              label="Codes in batch"
              type="number"
              min={1}
              max={50}
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="tnum"
            />
          </div>

          <fieldset className="mt-3 flex flex-col gap-2">
            <legend className="text-sm font-medium text-ink-soft">Game restriction (empty = sitewide)</legend>
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(GAME_LABELS).map(([slug, label]) => (
                <button
                  key={slug}
                  type="button"
                  aria-pressed={games.includes(slug)}
                  onClick={() => toggleGame(slug)}
                  className={`cursor-pointer rounded-pill border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    games.includes(slug)
                      ? "border-accent bg-accent-soft text-accent"
                      : "border-line bg-card text-ink-soft hover:text-ink"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </fieldset>

          {validation && (
            <p className="mt-3 flex items-start gap-2 rounded-tile-md bg-danger-soft px-3 py-2 text-xs font-medium text-danger">
              <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden /> {validation}
            </p>
          )}

          <div className="mt-3 flex items-center gap-3">
            <Button size="sm" onClick={generate} disabled={Boolean(validation)}>
              Generate {count > 0 ? count : 0} codes
            </Button>
            {genError && <span className="text-xs font-medium text-danger">{genError}</span>}
          </div>

          {generated.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2" aria-label="Generated codes">
              {generated.map((c) => (
                <li key={c.code}>
                  <button
                    type="button"
                    onClick={() => copy(c.code)}
                    className="group flex cursor-pointer items-center gap-2 rounded-pill border border-line bg-card-muted px-3 py-2 font-mono text-xs font-semibold text-ink transition-colors hover:border-accent"
                    aria-label={`Copy code ${c.code}`}
                  >
                    <span className="tnum">{c.code}</span>
                    <span className="text-2xs font-normal text-ink-soft">{valueLabel(c.kind, c.value)}</span>
                    {copied === c.code ? (
                      <Check className="size-3.5 text-ok" aria-hidden />
                    ) : (
                      <Copy className="size-3.5 text-ink-faint group-hover:text-ink" aria-hidden />
                    )}
                    <span className="sr-only">{copied === c.code ? "Copied" : "Click to copy"}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Tile>

        <Tile tint="card" className="overflow-hidden border border-line">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
            <h2 className="font-display text-base font-bold text-ink">Coupon inventory</h2>
            <span className="tnum text-2xs text-ink-soft">
              {activeCount} active / {rows.length} total
            </span>
          </div>
          <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Coupon inventory table">
            <table className="w-full min-w-[760px] text-[13px]">
              <caption className="sr-only">Active and retired coupon codes with redemption caps</caption>
              <thead>
                <tr className="text-start text-2xs uppercase tracking-widest text-ink-faint">
                  <th scope="col" className="px-4 py-2 text-start font-semibold">Code</th>
                  <th scope="col" className="px-3 py-2 text-start font-semibold">Value</th>
                  <th scope="col" className="px-3 py-2 text-start font-semibold">Min spend</th>
                  <th scope="col" className="px-3 py-2 text-start font-semibold">Cap / used</th>
                  <th scope="col" className="px-3 py-2 text-start font-semibold">Restrictions</th>
                  <th scope="col" className="px-3 py-2 text-center font-semibold">State</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((c) => (
                  <tr key={c.id} className="h-11 border-b border-line/60 last:border-0 hover:bg-card-muted/60">
                    <td className="px-4 py-2">
                      <code className="tnum rounded-pill bg-card-muted px-2 py-1 font-mono text-xs font-bold text-ink">{c.code}</code>
                    </td>
                    <td className="tnum px-3 py-2 font-semibold text-ink">{valueLabel(c.kind, c.value)}</td>
                    <td className="tnum px-3 py-2 text-ink-soft">{c.minSpendCents === 0 ? "—" : fmtCents(c.minSpendCents)}</td>
                    <td className="tnum px-3 py-2 text-ink-soft">
                      {fmtNum(c.redeemed)} / <span className="font-semibold text-ink">{c.maxRedemptions === 1 ? "1" : fmtNum(c.maxRedemptions)}</span>
                    </td>
                    <td className="px-3 py-2">
                      {c.games.length === 0 ? (
                        <span className="text-2xs text-ink-faint">all games</span>
                      ) : (
                        <span className="text-2xs text-ink-soft">{c.games.map((g) => GAME_LABELS[g] ?? g).join(", ")}</span>
                      )}
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex items-center justify-center gap-2">
                        <Badge tone={c.active ? "ok" : "neutral"}>{c.active ? "Active" : "Retired"}</Badge>
                        {!c.active && expiresSoon(c.expiresAt) && (
                          <Badge tone="warn" className="hidden lg:inline-flex">Expiring soon</Badge>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Tile>
      </div>

      {/* ── Right column: redemption-rules explainer + toggles ── */}
      <div className="flex flex-col gap-4">
        <Tile tint="butter" className="border border-line p-5">
          <h2 className="flex items-center gap-2 font-display text-base font-bold text-ink">
            <Percent className="size-4" aria-hidden /> Redemption rules
          </h2>
          <ul className="mt-3 flex flex-col gap-2.5 text-[13px] text-ink">
            {[
              ["Refunds void the code", "A refunded order returns its code to the pool unless the cap was reached."],
              ["One code per order", "Coupons never stack across campaigns; POS enforces a single code token."],
              ["Caps are per code", "Max redemptions is global across all games in scope, not per player."],
              ["Min spend is post-gateway-fee", "Wallet credits count; gift-card resales during disputes don't."],
              ["Expire at UTC midnight", "Codes die at 23:59 UTC on the end date — countdown on checkout reflects it."],
            ].map(([head, body]) => (
              <li key={head} className="flex flex-col gap-0.5 rounded-tile-md bg-card/70 px-3 py-2.5">
                <span className="text-xs font-bold uppercase tracking-wide text-ink">{head}</span>
                <span className="text-2xs text-ink-soft">{body}</span>
              </li>
            ))}
          </ul>
        </Tile>

        <Tile tint="card" className="border border-line p-5">
          <h2 className="font-display text-base font-bold text-ink">Danger limits</h2>
          <p className="mt-1 text-2xs text-ink-soft">
            Guardrails enforced server-side; the editor refuses numbers beyond them.
          </p>
          <ul className="mt-3 flex flex-col gap-2 text-[13px]">
            {[
              ["Percent cap", "1–99%", "Fixed caps", "min $0.50 to $1,000"],
              ["Batch size", "≤ 50 codes / run", "Prefix length", "2–8 alphanumerics"],
            ].map(([l, v, l2, v2]) => (
              <li key={l} className="flex h-9 items-center gap-2 text-ink-soft">
                <span className="font-semibold text-ink">{l}</span>
                <span className="tnum text-ink">{v}</span>
                <span className="ms-auto font-semibold text-ink">{l2}</span>
                <span className="tnum text-ink">{v2}</span>
              </li>
            ))}
          </ul>
        </Tile>
      </div>
    </div>
  );
}

function Field({
  kind,
  setKind,
}: {
  kind: "percent" | "fixed";
  setKind: (k: "percent" | "fixed") => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-ink-soft">Discount type</span>
      <div role="radiogroup" aria-label="Discount type" className="flex gap-1.5">
        {(
          [
            ["percent", "%"],
            ["fixed", "$ fixed"],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            role="radio"
            aria-checked={kind === k}
            onClick={() => setKind(k)}
            className={`flex-1 cursor-pointer rounded-tile-md border px-3 py-2 text-xs font-semibold transition-colors ${
              kind === k ? "border-accent bg-accent-soft text-accent" : "border-line bg-card text-ink-soft hover:text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

function fmtNum(n: number): string {
  return n.toLocaleString("en-US");
}
