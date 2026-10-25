"use client";

import { useState } from "react";
import { Wallet, Globe, GiftCard, Film, Coins } from "@/components/icon";
import { Tile } from "@/components/ui/tile";
import { formatUSD } from "@/components/ui/price";

/* ChPaymentMethodPicker — radio cards with per-gateway fees (huge_plan PAGE-036
   step 3): Stripe Cards, PayPal, Apple Pay, Google Pay, Binance Pay USDT,
   Local Wallets. Exported fee helper feeds the wizard totals.               */

export interface PayMethod {
  id: string;
  name: string;
  blurb: string;
  percent: number; // gateway %
  fixedCents: number; // gateway flat fee
  icon: (cls: string) => React.ReactNode;
}

export const PAY_METHODS: PayMethod[] = [
  { id: "stripe-card", name: "Card via Stripe", blurb: "Visa · Mastercard · Amex", percent: 2.9, fixedCents: 30, icon: (c) => <Wallet className={c} /> },
  { id: "paypal", name: "PayPal", blurb: "Balance or linked account", percent: 3.4, fixedCents: 35, icon: (c) => <Globe className={c} /> },
  { id: "apple-pay", name: "Apple Pay", blurb: "Safari / iOS one-tap", percent: 2.9, fixedCents: 30, icon: (c) => <GiftCard className={c} /> },
  { id: "google-pay", name: "Google Pay", blurb: "Android one-tap", percent: 2.9, fixedCents: 30, icon: (c) => <Film className={c} /> },
  { id: "binance-pay", name: "Binance Pay (USDT)", blurb: "Zero gateway fee", percent: 0, fixedCents: 0, icon: (c) => <Coins className={c} /> },
  { id: "local-wallets", name: "Local wallets", blurb: "OVO · GoPay · GrabPay", percent: 1.5, fixedCents: 10, icon: (c) => <Wallet className={c} /> },
];

export function paymentFeeCents(methodId: string, subtotalCents: number): number {
  const m = PAY_METHODS.find((p) => p.id === methodId);
  if (!m) return 0;
  return Math.round((subtotalCents * m.percent) / 100) + m.fixedCents;
}

export function ChPaymentMethodPicker({
  subtotalCents,
  selectedId,
  onChange,
}: {
  subtotalCents: number;
  selectedId?: string;
  onChange?: (method: PayMethod) => void;
}) {
  const [internal, setInternal] = useState<string>("stripe-card");
  const selected = selectedId ?? internal;

  const pick = (m: PayMethod) => {
    setInternal(m.id);
    onChange?.(m);
  };

  return (
    <Tile as="div" tint="card" className="p-5">
      <h3 className="mb-1 font-display text-lg font-bold text-ink">Payment method</h3>
      <p className="mb-4 text-sm text-ink-soft">
        All methods settle in USD. Gateway fees shown per method.
      </p>
      <fieldset className="grid gap-2 sm:grid-cols-2">
        <legend className="sr-only">Choose a payment gateway</legend>
        {PAY_METHODS.map((m) => {
          const active = selected === m.id;
          const fee = paymentFeeCents(m.id, subtotalCents);
          return (
            <label
              key={m.id}
              className={`flex cursor-pointer items-center gap-3 rounded-tile-md border p-3.5 transition-all duration-150 ease-expo ${
                active
                  ? "border-accent bg-accent-soft shadow-tile"
                  : "border-line bg-card-muted hover:border-ink-soft"
              }`}
            >
              <input
                type="radio"
                name="payment-method"
                value={m.id}
                checked={active}
                onChange={() => pick(m)}
                className="peer sr-only"
              />
              <span
                aria-hidden
                className={`flex size-9 shrink-0 items-center justify-center rounded-tile-md bg-card ${active ? "text-accent" : "text-ink-soft"}`}
              >
                {m.icon(`size-4 ${active ? "text-accent" : "text-ink-soft"}`)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-ink">{m.name}</span>
                <span className="block truncate text-2xs text-ink-faint">{m.blurb}</span>
              </span>
              <span className="tnum text-right text-xs font-semibold text-ink-soft">
                {fee === 0 ? "No fee" : `+${formatUSD(fee, { compact: true })}`}
              </span>
            </label>
          );
        })}
      </fieldset>
      <p className="mt-3 text-2xs text-ink-faint">
        Binance Pay settles the order on-chain; confirmations usually land in under 30 seconds.
      </p>
    </Tile>
  );
}
