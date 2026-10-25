"use client";

/* PAGE-060 view — wallet deposit: preset amounts, method picker, live fee
   calculator, bonus incentive. Local client state only (Phase 0).        */

import { useState } from "react";
import { Coins, Zap } from "@/components/icon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatUSD } from "@/components/ui/price";

const PRESETS = [25, 50, 100, 250, 500]; // USD

const METHODS = [
  { key: "card", label: "Credit / debit card", feePct: 2.9, feeFlatCents: 30, speed: "Instant", bonusPct: 0 },
  { key: "paypal", label: "PayPal", feePct: 3.4, feeFlatCents: 0, speed: "Instant", bonusPct: 0 },
  { key: "bank", label: "Local bank transfer (SEPA)", feePct: 0, feeFlatCents: 0, speed: "1–2 business days", bonusPct: 0 },
  { key: "usdt", label: "Crypto — USDT (TRC-20)", feePct: 0, feeFlatCents: 0, speed: "Instant", bonusPct: 3 },
] as const;

export function AcDeposit() {
  const [amount, setAmount] = useState(50);
  const [raw, setRaw] = useState("50");
  const [methodKey, setMethodKey] = useState<(typeof METHODS)[number]["key"]>("card");

  const method = METHODS.find((m) => m.key === methodKey)!;
  const cents = Math.round(amount * 100);
  const feeCents = Math.max(0, Math.round(amount * method.feePct * 100) + method.feeFlatCents);
  const bonusCents = Math.round(cents * (method.bonusPct / 100));
  const totalCents = cents + feeCents;

  function setPreset(v: number) {
    setAmount(v);
    setRaw(String(v));
  }

  function onRaw(v: string) {
    setRaw(v);
    const n = Number(v);
    setAmount(Number.isFinite(n) && n > 0 ? Math.min(5000, n) : 0);
  }

  const valid = cents >= 1000; // $10 min

  return (
    <div className="grid gap-3 md:grid-cols-12 md:gap-4">
      <div className="flex flex-col gap-4 md:col-span-7">
        {/* Presets + custom amount */}
        <div className="rounded-tile bg-card p-6 shadow-tile">
          <h2 className="font-display text-lg font-bold text-ink">Choose an amount</h2>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
            {PRESETS.map((v) => {
              const selected = amount === v && raw === String(v);
              return (
                <button
                  key={v}
                  type="button"
                  onClick={() => setPreset(v)}
                  aria-pressed={selected}
                  className={`tnum h-11 cursor-pointer rounded-tile-md text-sm font-semibold transition-colors duration-150 ease-expo ${
                    selected ? "bg-ink text-canvas" : "bg-card-muted text-ink-soft hover:bg-sand hover:text-ink"
                  }`}
                >
                  ${v}
                </button>
              );
            })}
          </div>
          <div className="mt-4 flex flex-col gap-1.5">
            <label htmlFor="ac-dep-amount" className="text-sm font-medium text-ink-soft">Custom amount (USD)</label>
            <div className="relative">
              <span aria-hidden className="pointer-events-none absolute inset-y-0 start-4 flex items-center text-sm text-ink-faint">$</span>
              <input
                id="ac-dep-amount"
                inputMode="decimal"
                value={raw}
                onChange={(e) => onRaw(e.target.value)}
                className="tnum h-12 w-full rounded-tile-md border border-line bg-card pe-4 ps-8 text-ink focus-visible:border-accent focus-visible:outline-hidden"
                max={5000}
                min={10}
                step="1"
              />
            </div>
            <p className="text-2xs text-ink-faint">Minimum deposit $10.00 · maximum $5,000.00 per transaction</p>
          </div>
        </div>

        {/* Payment method */}
        <fieldset className="rounded-tile bg-card p-6 shadow-tile">
          <legend className="font-display text-lg font-bold text-ink">Deposit method</legend>
          <div className="mt-3 flex flex-col gap-2">
            {METHODS.map((m) => {
              const selected = methodKey === m.key;
              return (
                <label
                  key={m.key}
                  className={`flex min-h-14 cursor-pointer items-center justify-between gap-3 rounded-tile-md border px-4 py-3 transition-colors duration-150 ease-expo ${
                    selected ? "border-accent bg-accent-soft" : "border-line bg-card-muted hover:bg-sand"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="deposit-method"
                      value={m.key}
                      checked={selected}
                      onChange={() => setMethodKey(m.key)}
                      className="size-4 accent-[var(--accent)]"
                    />
                    <span>
                      <span className="block text-sm font-semibold text-ink">{m.label}</span>
                      <span className="tnum block text-xs text-ink-soft">{m.speed} · fee {m.feePct ? `${m.feePct}%` : "none"}</span>
                    </span>
                  </span>
                  {m.bonusPct > 0 && <Badge tone="ok" dot={false}>+{m.bonusPct}% bonus</Badge>}
                </label>
              );
            })}
          </div>
        </fieldset>
      </div>

      {/* Live calculator */}
      <div className="md:col-span-5">
        <div className="sticky top-24 rounded-tile bg-sand p-6 shadow-tile">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
            <Coins className="size-5" aria-hidden /> Fee &amp; bonus calculator
          </h2>
          <dl className="mt-4 space-y-2.5 border-b border-line pb-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-soft">Deposit</dt>
              <dd className="tnum font-semibold text-ink">{formatUSD(cents, { compact: true })}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-soft">Processing fee</dt>
              <dd className="tnum font-semibold text-ink">{formatUSD(feeCents, { compact: true })}</dd>
            </div>
            {bonusCents > 0 && (
              <div className="flex justify-between text-ok">
                <dt className="flex items-center gap-1.5 text-ok"><Zap className="size-3.5" aria-hidden /> Crypto bonus (+{method.bonusPct}%)</dt>
                <dd className="tnum font-semibold">+{formatUSD(bonusCents, { compact: true })}</dd>
              </div>
            )}
          </dl>
          <div className="mt-4 flex items-baseline justify-between">
            <p className="text-sm font-semibold text-ink">
              {method.bonusPct > 0 ? "You get in wallet" : "You pay"}
            </p>
            <p className="tnum font-display text-3xl font-bold text-ink">
              ${((cents + bonusCents) / 100).toFixed(2)}
            </p>
          </div>
          {method.bonusPct > 0 && (
            <p className="tnum mt-1 text-end text-2xs text-ink-faint">
              restoring {formatUSD(totalCents, { compact: true })} from your card
            </p>
          )}
          <Button size="md" className="mt-5 w-full" disabled={!valid} aria-describedby="ac-dep-hint">
            Deposit {valid ? formatUSD(cents, { compact: true }) : ""}
          </Button>
          <p id="ac-dep-hint" role="status" className="mt-2 text-center text-2xs text-ink-faint">
            {valid
              ? "Demo checkout — real PSP redirect lands with Phase 1."
              : "Minimum $10.00 — bump the amount to continue"}
          </p>
          <ul className="mt-4 space-y-1.5 text-2xs leading-relaxed text-ink-soft">
            <li>Zero fees on wallet top-ups for Gold tier and above.</li>
            <li>Deposits are held per PCI-DSS; card data never touches Slix servers.</li>
            <li>Refunds return to the original deposit method.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
