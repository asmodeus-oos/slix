/* PAGE-013 done — /payment-methods payment methods & fees transparency */

import { SfPageHero } from "@/components/storefront/SfPageHero";
import { Tile } from "@/components/ui/tile";
import { Badge } from "@/components/ui/badge";
import { formatUSD } from "@/components/ui/price";
import { Wallet, Zap, Coins, Shield, ShieldCheck, Clock } from "@/components/icon";

export const metadata = { title: "Payment methods & fees" };

interface Method {
  id: string;
  name: string;
  icon: React.ReactNode;
  fee: string;
  feeNote: string;
  min: number;
  max: number;
  time: string;
  status: string;
  regions: string;
}

/* Same fee table the buy flows price live (card/wallet 0%, PayPal 2%,
   crypto 1%, balance 0%) — kept in one place here and mirrored by
   SfBuyFlow so the sticker and the sticky bar never disagree.          */

const METHODS: Method[] = [
  { id: "card", name: "Credit / debit card (Visa, Mastercard)", icon: <Wallet className="size-5" />, fee: "0%", feeNote: "No Slix fee; your bank may apply FX", min: 99, max: 50000, time: "Instant auth", status: "3-D Secure v2", regions: "Global" },
  { id: "wallet-pay", name: "Apple Pay / Google Pay", icon: <Zap className="size-5" />, fee: "0%", feeNote: "Tokenized one-tap", min: 99, max: 50000, time: "Instant auth", status: "Device-bound tokens", regions: "Global" },
  { id: "paypal", name: "PayPal", icon: <Coins className="size-5" />, fee: "+2%", feeNote: "Processor pass-through", min: 99, max: 25000, time: "Instant auth · up to 2 checks/higher risk", status: "Buyer protection applies", regions: "Global" },
  { id: "crypto", name: "Crypto (USDT TRC20 / ERC20)", icon: <Coins className="size-5" />, fee: "+1%", feeNote: "Network transfer paper trail", min: 500, max: 200000, time: "Releases after 1 confirmation (~1–3 min)", status: "On-chain receipt", regions: "Global" },
  { id: "balance", name: "Slix balance (deposited wallet)", icon: <Wallet className="size-5" />, fee: "0%", feeNote: "Pre-funded, no chargeback risk", min: 99, max: 100000, time: "Instant", status: "Escrow-protected orders", regions: "Global" },
];

export default function PaymentMethodsPage() {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-4 pt-6 md:pt-10">
      <SfPageHero
        eyebrow="Transparency"
        badge={{ tone: "ok", label: "Same fees as the sticky checkout bar" }}
        title="Payment methods &amp; fees"
        intro="Every gateway we support, with its real fee, its real limits and its real processing behavior — no asterisk pricing. The fee shown on any product page is the one this table shows."
      />

      {/* Fee & limits table — keyboard-focusable scroll region */}
      <div
        tabIndex={0}
        role="region"
        aria-label="Supported payment methods with fees and limits"
        className="mt-6 overflow-x-auto rounded-tile bg-card p-5 shadow-tile md:p-6"
      >
        <table className="w-full min-w-md border-collapse text-sm">
          <caption className="mb-4 text-start font-display text-lg font-bold text-ink">
            Gateways, fees and limits
          </caption>
          <thead>
            <tr className="text-2xs uppercase tracking-wider text-ink-faint">
              <th scope="col" className="pb-2 text-start font-semibold">Method</th>
              <th scope="col" className="pb-2 text-start font-semibold">Slix fee</th>
              <th scope="col" className="pb-2 text-start font-semibold">Per order</th>
              <th scope="col" className="pb-2 text-start font-semibold">Processing</th>
              <th scope="col" className="pb-2 text-start font-semibold">Availability</th>
            </tr>
          </thead>
          <tbody className="tnum divide-y divide-line">
            {METHODS.map((m) => (
              <tr key={m.id} className="align-top text-ink">
                <td className="py-3.5 pe-4">
                  <span className="flex items-start gap-2.5">
                    <span className="mt-0.5 text-accent" aria-hidden>{m.icon}</span>
                    <span>
                      <span className="block font-medium">{m.name}</span>
                      <span className="tnum block text-2xs text-ink-faint">
                        {formatUSD(m.min, { compact: true })} min · {formatUSD(m.max, { compact: true })} max
                      </span>
                    </span>
                  </span>
                </td>
                <td className="py-3.5 pe-4 font-semibold">
                  {m.fee === "0%" ? <Badge tone="ok" dot={false}>No fee</Badge> : <Badge tone="warn" dot={false}>{m.fee}</Badge>}
                  <span className="mt-1 block text-2xs font-normal text-ink-faint">{m.feeNote}</span>
                </td>
                <td className="py-3.5 pe-4 text-ink-soft">
                  {formatUSD(m.min, { compact: true })} – {formatUSD(m.max, { compact: true })}
                </td>
                <td className="py-3.5 pe-4 text-ink-soft">{m.time}</td>
                <td className="py-3.5 text-2xs leading-snug text-ink-faint">
                  {m.status} · {m.regions}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-10 grid gap-3 sm:grid-cols-3">
        <Tile tint="sage" className="flex items-start gap-3 p-6">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-ok" aria-hidden />
          <div>
            <h2 className="font-semibold text-ink">No card data, ever</h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              Cards are tokenized by the processor — Slix stores an order reference, not the
              number. Wallet pay goes further: biometrics authorize on your device alone.
            </p>
          </div>
        </Tile>
        <Tile tint="sky" className="flex items-start gap-3 p-6">
          <Shield className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
          <div>
            <h2 className="font-semibold text-ink">Escrow on every rail</h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              Funds sit in escrow until your credits confirm on the gateway — suppliers are paid
              after deliveries land, not before.
            </p>
          </div>
        </Tile>
        <Tile tint="butter" className="flex items-start gap-3 p-6">
          <Clock className="mt-0.5 size-5 shrink-0 text-warn" aria-hidden />
          <div>
            <h2 className="font-semibold text-ink">Fastest pays first</h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              Stuck on a busy window? Wallet pay and balance orders queue ahead of processor
              reviews — PayPal occasionally adds manual checks on new accounts.
            </p>
          </div>
        </Tile>
      </div>

      <Tile tint="card" className="mt-3 p-6">
        <h2 className="font-display text-lg font-bold text-ink">Regional rails on the roadmap</h2>
        <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-ink-soft">
          Mada (SAR), UPI (INR), JazzCash &amp; Easypaisa (PKR), GCash (PHP), OXXO (MXN) and
          konbini (JPY) activate with localized currencies on the{" "}
          <a href="/region-selector" className="font-semibold text-accent underline-offset-2 hover:underline">
            region selector
          </a>{" "}
          — each will appear on this table with its own fee disclosure the day it goes live.
          Until then every region checks out on the five rails above.
        </p>
      </Tile>
    </div>
  );
}
