"use client";

/* PAGE-124 core: manual journal entry form with a live Σdebit = Σcredit
   balance meter. The invariant is enforced at submit exactly the way the real
   post path is (see src/lib/ledger.ts `assertBalanced`): the store only accepts
   ΣD = ΣC, ≥ 2 lines, amounts in positive whole cents, and a single currency.
   Until the meter reads green the submit stays hard-blocked.                */

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Check, Lock, Plus, Scale, X } from "@/components/icon";
import { assertBalanced, CHART, type EntryType, type JournalSpec } from "@/lib/ledger";
import { ahUsd } from "./admin-data";

const ACCOUNTS = Object.values(CHART) as string[];
const CURRENCIES = ["USD", "EUR", "SGD", "BRL", "TRY", "USDT"];
const ACCOUNT_PRETTY: Record<string, string> = {
  "revenue:topups": "Revenue — top-ups",
  "revenue:gift-cards": "Revenue — gift cards",
  "revenue:fees": "Revenue — fees",
  "revenue:fx-gain": "Revenue — FX gain",
  "liability:orders:unearned": "Unearned order liability",
  "liability:wallet": "Customer wallet liability",
  "liability:suppliers": "Supplier payable",
  "liability:tax": "Tax payable",
  "asset:cash:gateway": "Cash — gateway",
  "asset:gateway-receivable": "Gateway receivable",
  "expense:cogs:vouchers": "COGS — vouchers",
  "expense:cogs:fees": "COGS — fees",
  "expense:refunds": "Refunds absorbed",
  "expense:fx-loss": "FX loss",
};

type Dir = "D" | "C";
interface Line {
  id: number;
  dir: Dir;
  account: string;
  cents: string; // raw input, parse to minor units
}

let seq = 0;
const mkLine = (dir: Dir, account: string, cents = ""): Line => ({ id: ++seq, dir, account, cents });

const PRESETS: { label: string; type: EntryType; memo: string; lines: Line[] }[] = [
  {
    label: "Supplier pre-fund",
    type: "normal",
    memo: "Supplier float pre-fund — USDT TRC20",
    lines: [mkLine("D", CHART.supplierPayable, "25000"), mkLine("C", CHART.cashGateway, "25000")],
  },
  {
    label: "COGS write-off",
    type: "adjustment",
    memo: "Write-off — expired Roblox card batch",
    lines: [mkLine("D", CHART.cogsVouchers, "5589"), mkLine("C", CHART.supplierPayable, "5589")],
  },
  {
    label: "Bank recon ±",
    type: "adjustment",
    memo: "Chase batch 88172 — phantom 12c recon",
    lines: [mkLine("D", CHART.cogsFees, "12"), mkLine("C", CHART.fxGain, "12")],
  },
];

function parseCents(raw: string): number | null {
  const t = raw.trim().replace(/[ ,]/g, "");
  if (!/^\d+$/.test(t)) return null;
  const n = Number(t);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

export function AhAdjustmentForm() {
  const [entryType, setEntryType] = useState<EntryType>("adjustment");
  const [memo, setMemo] = useState("");
  const [related, setRelated] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [lines, setLines] = useState<Line[]>([
    mkLine("D", CHART.cashGateway, ""),
    mkLine("C", CHART.supplierPayable, ""),
  ]);

  const parsed = useMemo(() => lines.map((l) => ({ ...l, value: parseCents(l.cents) })), [lines]);
  const debit = parsed.reduce((a, l) => (l.dir === "D" && l.value !== null ? a + l.value : a), 0);
  const credit = parsed.reduce((a, l) => (l.dir === "C" && l.value !== null ? a + l.value : a), 0);
  const diff = debit - credit;
  const balanced = debit > 0 && credit > 0 && diff === 0;

  // Build + validate against the real ledger module so the gate mirrors prod.
  const draft: JournalSpec = {
    entryType,
    related: { kind: "recon", id: related || "MANUAL" },
    memo: memo || "Manual adjustment",
    lines: parsed
      .filter((l) => l.value !== null)
      .map((l) => ({
        account: l.account,
        direction: l.dir,
        amountCents: l.value as number,
        currency,
      })),
  };

  let ledgerError = "";
  try {
    assertBalanced(draft);
  } catch (e) {
    ledgerError = e instanceof Error ? e.message : "invalid journal";
  }

  const valid = balanced && ledgerError === "";
  const maxSide = Math.max(debit, credit, 1);

  // Client-side "submit": double-check the invariant is what would pass server-side.
  function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
      assertBalanced(draft); // would then be persisted via makeLedger(store).postUnchecked
    } catch {
      return; // unreachable while button is disabled
    }
    setLines([...lines]); // demo no-op: in prod this POSTs and locks the entry
  }

  function loadPreset(p: (typeof PRESETS)[number]) {
    setEntryType(p.type);
    setMemo(p.memo);
    setLines(p.lines);
  }

  return (
    <form onSubmit={submit} aria-label="Manual journal entry">
      <div className="grid gap-4 lg:grid-cols-[1fr_19rem]">
        {/* ── Left: entry header + lines table ── */}
        <div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="aj-type" className="text-sm font-medium text-ink-soft">
                Entry type
              </label>
              <select
                id="aj-type"
                value={entryType}
                onChange={(e) => setEntryType(e.target.value as EntryType)}
                className="h-12 cursor-pointer rounded-tile-md border border-line bg-card px-3 text-sm text-ink"
              >
                {(["adjustment", "normal", "claim", "void"] as EntryType[]).map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="aj-currency" className="text-sm font-medium text-ink-soft">
                Currency <span className="text-2xs text-ink-faint">(one per journal)</span>
              </label>
              <select
                id="aj-currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="h-12 cursor-pointer rounded-tile-md border border-line bg-card px-3 text-sm text-ink"
              >
                {CURRENCIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="aj-related" className="text-sm font-medium text-ink-soft">
                Reference
              </label>
              <input
                id="aj-related"
                type="text"
                value={related}
                onChange={(e) => setRelated(e.target.value)}
                placeholder="recon: Chase 88172"
                className="h-12 w-full rounded-tile-md border border-line bg-card px-4 text-sm text-ink placeholder:text-ink-faint"
              />
            </div>
          </div>

          <div className="mt-3 flex flex-col gap-1.5">
            <label htmlFor="aj-memo" className="text-sm font-medium text-ink-soft">
              Memo
            </label>
            <input
              id="aj-memo"
              type="text"
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              placeholder="Why is this entry needed? Auditor reads this."
              className="h-12 w-full rounded-tile-md border border-line bg-card px-4 text-sm text-ink placeholder:text-ink-faint"
            />
          </div>

          {/* Lines */}
          <div className="mt-4 overflow-hidden rounded-tile-md border border-line">
            <table className="w-full text-[13px]">
              <caption className="sr-only">Journal lines</caption>
              <thead>
                <tr className="bg-card-muted text-2xs uppercase tracking-wider text-ink-faint">
                  <th scope="col" className="w-16 px-3 py-2 text-start font-semibold">Dir</th>
                  <th scope="col" className="px-3 py-2 text-start font-semibold">Account</th>
                  <th scope="col" className="w-36 px-3 py-2 text-end font-semibold">Amount (¢)</th>
                  <th scope="col" className="w-10 px-2 py-2 text-end font-semibold sr-only">
                    Remove
                  </th>
                </tr>
              </thead>
              <tbody>
                {parsed.map((l, i) => {
                  const bad = l.value === null && l.cents !== "";
                  return (
                    <tr key={l.id} className="border-t border-line">
                      <td className="px-3 py-2">
                        <select
                          value={l.dir}
                          aria-label={`Line ${i + 1} direction`}
                          onChange={(e) => {
                            const next = [...lines];
                            next[i] = { ...l, dir: e.target.value as Dir };
                            setLines(next);
                          }}
                          className={`h-9 w-14 cursor-pointer rounded-pill border bg-card px-2 text-2xs font-bold ${
                            l.dir === "D" ? "border-accent text-accent" : "border-ok text-ok"
                          }`}
                        >
                          <option value="D">Dr</option>
                          <option value="C">Cr</option>
                        </select>
                      </td>
                      <td className="px-3 py-2">
                        <select
                          value={l.account}
                          aria-label={`Line ${i + 1} account`}
                          onChange={(e) => {
                            const next = [...lines];
                            next[i] = { ...l, account: e.target.value };
                            setLines(next);
                          }}
                          className="h-9 w-full min-w-56 cursor-pointer rounded-tile-md border border-line bg-card px-2 text-xs text-ink"
                        >
                          {ACCOUNTS.map((a) => (
                            <option key={a} value={a}>
                              {ACCOUNT_PRETTY[a] ?? a}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-3 py-2 text-end">
                        <input
                          type="number"
                          min="1"
                          step="1"
                          inputMode="numeric"
                          value={l.cents}
                          aria-label={`Line ${i + 1} amount in cents`}
                          aria-invalid={bad || undefined}
                          onChange={(e) => {
                            const next = [...lines];
                            next[i] = { ...l, cents: e.target.value };
                            setLines(next);
                          }}
                          className={`tnum h-9 w-28 rounded-tile-md border bg-card px-2 text-end font-mono text-xs text-ink ${
                            bad ? "border-danger" : "border-line"
                          }`}
                        />
                        {bad && (
                          <p className="mt-1 text-2xs font-medium text-danger">positive integer cents</p>
                        )}
                      </td>
                      <td className="py-2 pe-2 text-end">
                        <button
                          type="button"
                          onClick={() => setLines(lines.filter((x) => x.id !== l.id))}
                          aria-label={`Remove line ${i + 1}`}
                          className="inline-flex size-8 cursor-pointer items-center justify-center rounded-pill text-ink-faint hover:bg-danger-soft hover:text-danger"
                        >
                          <X className="size-4" aria-hidden />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setLines([...lines, mkLine("D", ACCOUNTS[0], "")])}
            >
              <Plus className="size-4" aria-hidden />
              Add line
            </Button>
            <span className="text-2xs text-ink-faint">Presets:</span>
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => loadPreset(p)}
                className="cursor-pointer rounded-pill bg-accent-soft px-3 py-1.5 text-xs font-semibold text-accent hover:brightness-105"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── Right: live balance meter (the invariant, visualized) ── */}
        <aside className="h-max rounded-tile bg-card-muted p-4 lg:sticky lg:top-20">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink-faint">
            <Scale className="size-4" aria-hidden />
            Balance meter
          </p>

          <div className="mt-4 space-y-3">
            <MeterRow label="Σ Debits" cents={debit} color="var(--accent)" max={maxSide} />
            <MeterRow label="Σ Credits" cents={credit} color="var(--ok)" max={maxSide} />
          </div>

          <div className="mt-4" aria-live="polite">
            {balanced ? (
              <Badge tone="ok">
                <Check className="size-3.5" aria-hidden />
                Balanced — ΣD = ΣC
              </Badge>
            ) : (
              <Badge tone="danger">
                <X className="size-3.5" aria-hidden />
                Off by <span className="tnum font-mono">{ahUsd(Math.abs(diff))}</span>
              </Badge>
            )}
          </div>

          {ledgerError && (
            <p className="mt-3 flex items-start gap-1.5 rounded-tile-md bg-danger-soft px-3 py-2 text-2xs font-medium text-danger">
              <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              <span>{ledgerError}</span>
            </p>
          )}

          <Button type="submit" size="md" disabled={!valid} className="mt-4 w-full" loading={false}>
            {valid ? (
              <>
                <Lock className="size-4" aria-hidden /> Post journal (dual-approval)
              </>
            ) : (
              "Blocked until balanced"
            )}
          </Button>

          <ul className="mt-4 flex flex-col gap-2 text-2xs leading-relaxed text-ink-soft">
            <li className="flex gap-1.5">
              <Scale className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden />
              The store rejects unbalanced specs with a <code className="font-mono">LedgerError</code> — the
              meter catches it before the server ever sees it.
            </li>
            <li className="flex gap-1.5">
              <Lock className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden />
              Dual control: a FINANCE_DIRECTOR draft needs a second admin sign-off before posting.
            </li>
          </ul>
        </aside>
      </div>
    </form>
  );
}

function MeterRow({
  label,
  cents,
  color,
  max,
}: {
  label: string;
  cents: number;
  color: string;
  max: number;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="text-2xs font-semibold uppercase tracking-wider text-ink-faint">{label}</span>
        <span className="tnum font-mono text-sm font-bold text-ink">{ahUsd(cents)}</span>
      </div>
      <div className="mt-1 h-2.5 w-full overflow-hidden rounded-pill bg-card">
        <div className="h-full rounded-pill" style={{ width: `${(cents / max) * 100}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}
