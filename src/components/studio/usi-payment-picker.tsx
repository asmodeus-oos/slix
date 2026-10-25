"use client";

import { GiftCard, Globe, Wallet, Zap, Coins } from "@/components/icon";
import { PAYMENT_METHODS } from "@/lib/studio-config";

/* ── PaymentPicker — static radio cards for the studio checkout (023–030) ────
   Kept deliberately dumb: methods don't differ by game yet. Fee chips are
   informational; `feeCents` feeds the sticky-total math in the engine.     */

const ICONS: Record<string, typeof GiftCard> = {
  card: GiftCard,
  "apple-pay": Wallet,
  paypal: Globe,
  crypto: Coins,
  wallet: Zap,
};

export function PaymentPicker({
  uidPrefix,
  value,
  onChange,
}: {
  uidPrefix: string;
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">Payment method</legend>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {PAYMENT_METHODS.map((method) => {
          const Icon = ICONS[method.id] ?? GiftCard;
          return (
            <label
              key={method.id}
              className={[
                "flex cursor-pointer flex-col justify-between gap-2 rounded-tile-md border bg-card p-3 transition-all duration-150 ease-expo",
                "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent",
                "has-checked:border-accent has-checked:bg-accent-soft",
                "hover:shadow-tile hover:cursor-pointer",
              ].join(" ")}
            >
              <input
                type="radio"
                name={`${uidPrefix}-payment`}
                value={method.id}
                checked={value === method.id}
                onChange={() => onChange(method.id)}
                className="sr-only"
              />
              <span className="flex items-center gap-2">
                <Icon className="size-4 shrink-0 text-ink-soft" aria-hidden />
                <span className="text-xs font-semibold leading-tight text-ink">{method.label}</span>
              </span>
              <span className="flex flex-col gap-0.5">
                <span className="text-2xs text-ink-faint">{method.note}</span>
                <span className="tnum text-2xs font-semibold text-ok">{method.feeChip}</span>
              </span>
              {value === method.id && <span className="sr-only">selected</span>}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
