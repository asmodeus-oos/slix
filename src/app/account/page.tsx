/* /account — KVIST Account Dashboard matching demo.codeandchill.store/kvist/account */

import Link from "next/link";
import { Zap, ShieldCheck, ArrowRight } from "@/components/icon";
import { formatUSD } from "@/components/ui/price";
import {
  AC_WALLET, AC_SECURITY_SCORE, AC_TIER,
  acFmtShortDate, acRecentOrders,
} from "@/components/account/demo-data";

export const metadata = {
  title: "Your Account — Slix",
  description: "Manage your gamer profile, order history, wallet balance, and security credentials.",
};

const ORDER_STEPS = ["Confirmed", "Routing", "Carrier dispatched", "Delivered"];

const STATUS_MAP: Record<string, { label: string; stepIndex: number; tone: "ok" | "warn" | "neutral" | "danger" }> = {
  delivered: { label: "Delivered", stepIndex: 3, tone: "ok" },
  delivering: { label: "Carrier dispatched", stepIndex: 2, tone: "ok" },
  processing: { label: "Routing", stepIndex: 1, tone: "warn" },
  paid: { label: "Confirmed", stepIndex: 0, tone: "neutral" },
  pending: { label: "Confirmed", stepIndex: 0, tone: "neutral" },
  refunded: { label: "Refunded", stepIndex: -1, tone: "warn" },
  failed: { label: "Failed", stepIndex: -1, tone: "danger" },
};

export default function AccountOverviewPage() {
  const orders = acRecentOrders(6);
  const firstName = "Nova";
  const email = "nova@slix.gg";

  return (
    <div className="w-full">
      <div className="grid gap-4 lg:grid-cols-12 w-full">
        {/* ── Left Column: User Profile Card (4 cols) ────────────────────── */}
        <div className="tile flex flex-col justify-between p-6 sm:p-10 lg:col-span-4 rounded-[28px] border border-line/70 bg-card shadow-tile">
          <div>
            {/* Avatar Pill Badge */}
            <span className="grid size-16 place-items-center rounded-full bg-accent font-display text-2xl font-bold text-white shadow-sm">
              {firstName.slice(0, 2).toUpperCase()}
            </span>

            {/* Personalized Headline */}
            <h1 className="font-display mt-6 text-4xl sm:text-5xl font-bold tracking-tight text-ink">
              Hi, {firstName}.
            </h1>
            <p className="mt-2 text-ink-soft text-[14px]">
              {email}
            </p>

            {/* Tier & Demo Notice */}
            <div className="mt-4 rounded-2xl bg-canvas p-4 border border-line/60">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider text-ink-soft">
                  Membership Tier
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-ok">
                  <ShieldCheck className="size-3 text-ok" aria-hidden /> Tier {AC_TIER}
                </span>
              </div>
              <p className="mt-2 text-[12px] text-ink-soft">
                Verified gamer account with instant escrow fulfillment and security score {AC_SECURITY_SCORE}/100.
              </p>
            </div>

            {/* Wallet quick balance tile */}
            <div className="mt-4 rounded-2xl bg-[#E6F3E6] dark:bg-[#152718] p-4 border border-[#B9E0BA]/60 dark:border-[#244228]/60">
              <span className="font-mono text-[11px] uppercase tracking-wider text-ink-soft">
                Wallet balance
              </span>
              <p className="font-display text-2xl font-bold text-ink mt-0.5">
                {formatUSD(AC_WALLET.availableCents)}
              </p>
              <Link
                href="/account/wallet"
                className="mt-2 inline-flex items-center gap-1 text-[12px] font-semibold text-ink hover:underline"
              >
                <span>Deposit / History</span>
                <ArrowRight className="size-3" aria-hidden />
              </Link>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-8 flex flex-col gap-2.5">
            <Link
              href="/admin"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-ink px-6 text-[14px] font-semibold text-canvas transition-all hover:bg-ink/85 active:scale-[0.98]"
            >
              <Zap className="size-4" aria-hidden />
              <span>Open Backoffice</span>
            </Link>
            <Link
              href="/auth/login"
              className="inline-flex h-12 items-center justify-center rounded-full border border-line/80 bg-canvas px-6 text-[14px] font-medium text-ink transition-colors hover:bg-card active:scale-[0.98]"
            >
              Sign out
            </Link>
          </div>
        </div>

        {/* ── Right Column: Orders Feed (8 cols) ─────────────────────────── */}
        <div className="tile p-6 sm:p-10 lg:col-span-8 rounded-[28px] border border-line/70 bg-card shadow-tile">
          {/* Header */}
          <div className="flex items-end justify-between border-b border-line/60 pb-5">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-soft">
                Orders
              </p>
              <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-ink">
                Your orders
              </h2>
            </div>
            <span className="font-mono text-[13px] text-ink-soft">
              {orders.length} total
            </span>
          </div>

          {/* Orders List */}
          <ul className="mt-6 space-y-4">
            {orders.map((o) => {
              const meta = STATUS_MAP[o.status] ?? { label: o.status, stepIndex: 0, tone: "neutral" };
              const currentStep = meta.stepIndex;
              const firstItem = o.items[0];

              return (
                <li
                  key={o.number}
                  className="rounded-3xl bg-canvas p-5 border border-line/60 transition-all hover:border-line"
                >
                  {/* Top info line */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      {/* Item thumbnail icon */}
                      <span className="grid size-12 place-items-center rounded-2xl bg-card border border-line font-display text-base font-black text-ink shadow-xs">
                        {firstItem?.gameName.slice(0, 2).toUpperCase() || "SL"}
                      </span>
                      <div>
                        <Link
                          href={`/account/orders/${o.number}`}
                          className="font-medium text-ink hover:underline font-mono text-[14px]"
                        >
                          {o.number}
                        </Link>
                        <p className="text-[13px] text-ink-soft">
                          {acFmtShortDate(o.placedAt)} · {firstItem?.gameName || "Item"} ({firstItem?.label || ""})
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="font-display text-xl font-bold text-ink">
                        {formatUSD(o.totalCents)}
                      </p>
                      <span className={`inline-flex items-center gap-1 font-mono text-[11px] font-semibold uppercase ${
                        meta.tone === "ok" ? "text-ok" : meta.tone === "warn" ? "text-warn" : "text-ink-soft"
                      }`}>
                        {meta.label}
                      </span>
                    </div>
                  </div>

                  {/* 4-step progress stepper matching KVIST */}
                  {currentStep >= 0 && (
                    <div className="mt-5 grid grid-cols-4 gap-2">
                      {ORDER_STEPS.map((step, idx) => {
                        const isDone = idx <= currentStep;
                        return (
                          <div key={step}>
                            <div className="h-1.5 overflow-hidden rounded-full bg-line">
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${
                                  isDone ? "bg-ink" : "bg-transparent"
                                }`}
                              />
                            </div>
                            <p
                              className={`mt-1.5 text-[11px] font-medium leading-tight ${
                                isDone ? "text-ink" : "text-ink-faint"
                              }`}
                            >
                              {step}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
