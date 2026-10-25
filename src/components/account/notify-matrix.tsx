"use client";

/* PAGE-065 view — notification matrix: categories × channels, local state.
   Fraud/security rows stay locked ON as a compliance default.             */

import { useState } from "react";

type Channel = "email" | "sms" | "whatsapp" | "push";
const CHANNELS: { key: Channel; label: string }[] = [
  { key: "email", label: "Email" },
  { key: "sms", label: "SMS" },
  { key: "whatsapp", label: "WhatsApp" },
  { key: "push", label: "Web push" },
];

const ROWS: { key: string; label: string; desc: string; on: boolean[]; locked?: true }[] = [
  { key: "receipt", label: "Order receipts", desc: "Invoice + VAT PDF after each purchase", on: [true, false, false, true] },
  { key: "delivery", label: "Instant delivery alerts", desc: "Ping at the second your credits land", on: [true, true, true, true] },
  { key: "prices", label: "Price-drop alerts", desc: "Wishlist denominations on sale", on: [true, false, false, true] },
  { key: "restock", label: "Restock notices", desc: "Out-of-stock codes back in", on: [true, false, false, true] },
  { key: "referral", label: "Referral earnings", desc: "Commission credited to your payouts", on: [true, false, false, false] },
  { key: "cashback", label: "Cashback payouts", desc: "Campaign credits into your wallet", on: [true, false, false, false] },
  { key: "fraud", label: "Security & fraud alerts", desc: "New device, denied payments, code resets — always delivered", on: [true, false, false, false], locked: true },
  { key: "deals", label: "Product news & deals", desc: "Flash deals, weekly newsletter", on: [true, false, false, false] },
];

function Switch({ on, onChange, locked, label }: { on: boolean; onChange: () => void; locked?: boolean; label: string }) {
  return (
    <label className="relative inline-flex cursor-pointer items-center" aria-label={`${label}: ${on ? "on" : "off"}${locked ? " (required)" : ""}`}>
      <input
        type="checkbox"
        checked={on}
        onChange={onChange}
        disabled={locked}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className={`h-6 w-10 rounded-pill transition-colors duration-200 ease-expo peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent ${
          on ? "bg-ok" : "bg-line"
        } ${locked ? "opacity-60" : ""}`}
      />
      <span
        aria-hidden
        className={`absolute start-1 size-4 rounded-pill bg-card transition-transform duration-200 ease-expo ${on ? "translate-x-4" : ""}`}
      />
    </label>
  );
}

export function AcNotifyMatrix() {
  const [state, setState] = useState(ROWS.map((r) => ({ keys: [...r.on], locked: !!r.locked })));

  function flip(row: number, col: number) {
    setState((s) => s.map((r, i) => (i === row && !r.locked ? { ...r, keys: r.keys.map((v, j) => (j === col ? !v : v)) } : r)));
  }

  return (
    <div
      tabIndex={0}
      role="region"
      aria-label="Notification preference matrix"
      className="overflow-x-auto rounded-tile"
    >
      <table className="w-full min-w-[40rem] text-start text-sm">
        <caption className="sr-only">Notification categories by channel</caption>
        <thead>
          <tr className="border-b border-line text-2xs tracking-widest text-ink-faint uppercase">
            <th scope="col" className="py-3 pe-4 text-start font-semibold">Notification</th>
            {CHANNELS.map((c) => (
              <th key={c.key} scope="col" className="px-3 py-3 text-center font-semibold">{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {ROWS.map((row, i) => (
            <tr key={row.key} className="transition-colors hover:bg-card-muted">
              <th scope="row" className="py-3 pe-4 text-start font-normal">
                <span className="font-semibold text-ink">
                  {row.label}
                  {row.locked && <span className="ms-2 text-2xs font-semibold text-warn uppercase">required</span>}
                </span>
                <span className="block text-xs text-ink-soft">{row.desc}</span>
              </th>
              {CHANNELS.map((c, j) => (
                <td key={c.key} className="px-3 py-3 text-center">
                  <Switch on={state[i].keys[j]} locked={row.locked && j === 0} onChange={() => flip(i, j)} label={`${row.label} — ${c.label}`} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="px-5 py-4 text-2xs leading-relaxed text-ink-faint">
        Save with Phase 1 prefs store. Marketing channels (SMS/WhatsApp/news) stay off your default — never pre-checked.
      </p>
    </div>
  );
}
