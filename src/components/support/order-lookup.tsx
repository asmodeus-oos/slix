"use client";

import { FormEvent, useState } from "react";
import { Truck, ShieldCheck, Check, Search } from "@/components/icon";
import { Input } from "@/components/ui/input";
import { buttonClass } from "@/components/ui/button";
import { fauxOrderFor } from "@/components/support/data";

/* PAGE-081 — guest order tracker. Resolves any SLX-XXXX into a faux
   order card (demo): deterministic game/pack per number, masked email. */

function maskEmail(email: string) {
  const [name, domain] = email.split("@");
  const first = name.slice(0, 1);
  return `${first}${"*".repeat(Math.max(name.length - 1, 2))}@${domain}`;
}

export function SpOrderLookup() {
  const [order, setOrder] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ orderNumber: string; email: string } | null>(null);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const o = order.trim().toUpperCase().replace(/\s+/g, "");
    const m = email.trim();
    if (!/^SLX-\d{4,8}$/.test(o)) {
      setError("Order numbers look like SLX-4821 — 1 letter pair, 4-8 digits. Try any example number.");
      setResult(null);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m)) {
      setError("That email won't validate — include the domain (e.g. ada@example.com).");
      setResult(null);
      return;
    }
    setError(null);
    setResult({ orderNumber: o, email: m });
  };

  return (
    <div className="flex flex-col gap-5">
      <form onSubmit={onSubmit} className="flex flex-col gap-5 rounded-tile bg-card p-6 md:p-8 shadow-tile">
        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            id="ol-order"
            label="Order number"
            required
            inputMode="text"
            autoComplete="off"
            placeholder="SLX-4821"
            hint="Guest checkout orders: the number was emailed after payment."
            value={order}
            onChange={(e) => setOrder(e.target.value)}
          />
          <Input
            id="ol-email"
            label="Email used at checkout"
            type="email"
            required
            autoComplete="email"
            placeholder="ada@example.com"
            hint="Never matches? Guest orders accept any email in this demo."
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        {error && (
          <p role="alert" className="flex items-start gap-1.5 text-sm font-medium text-danger">
            <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
            {error}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" className={buttonClass("primary", "md")}>
            <Search className="size-4" aria-hidden />
            Find my order
          </button>
          <p className="text-2xs text-ink-faint">
            Demo: any properly formatted SLX-XXXX resolves to a sample order.
          </p>
        </div>
      </form>

      {result && (
        <OutputCard orderNumber={result.orderNumber} email={result.email} />
      )}
    </div>
  );
}

function OutputCard({ orderNumber, email }: { orderNumber: string; email: string }) {
  const faux = fauxOrderFor(orderNumber);
  return (
    <section aria-label="Order result" className="flex flex-col gap-5 rounded-tile bg-sage p-6 md:p-8 shadow-tile">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-2xs font-semibold tracking-widest text-ink-faint uppercase">Order found</p>
          <p className="tnum font-display text-2xl font-bold text-ink">{orderNumber}</p>
          <p className="tnum text-xs text-ink-soft">{maskEmail(email)} · receipt masked</p>
        </div>
        <span className="flex items-center gap-2 rounded-pill bg-card px-4 py-2 text-xs font-semibold text-ok">
          <Check className="size-3.5" aria-hidden />
          Delivered
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-4 rounded-tile-md bg-card p-5">
        <span aria-hidden className="flex size-12 items-center justify-center rounded-tile-md bg-sage text-sm font-bold text-ink">
          {faux.game.slice(0, 2).toUpperCase()}
        </span>
        <div className="min-w-40">
          <p className="text-sm font-semibold text-ink">{faux.game}</p>
          <p className="tnum text-xs text-ink-soft">{faux.pack}</p>
        </div>
        <p className="tnum ml-auto font-display text-lg font-semibold text-ink">
          ${((faux.cents / 100) % 60) + 9}
        </p>
      </div>

      <ol className="grid gap-3 sm:grid-cols-3" aria-label="Delivery progress">
        {faux.statusSteps.map((s, i) => (
          <li key={s.label} className="flex items-center gap-3 rounded-tile-md bg-card p-4">
            <span
              className={`tnum flex size-9 shrink-0 items-center justify-center rounded-pill font-mono text-xs font-bold ${
                s.done ? "bg-ink text-canvas" : "bg-card-muted text-ink-faint"
              }`}
            >
              {s.done ? <Check className="size-4" aria-hidden /> : i + 1}
            </span>
            <div>
              <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                {s.label === "Delivered" && <Truck className="size-3.5 text-ok" aria-hidden />}
                {s.label}
              </p>
              <p className="tnum text-2xs text-ink-faint">{s.at}</p>
            </div>
          </li>
        ))}
      </ol>

      <p className="text-xs text-ink-soft">
        Recipient nickname attached to this order: <span className="font-semibold text-ink">GDQ · Vixen</span> — picked
        up from the in-game recharge history. Median delivery for this game was {faux.eta}.
      </p>
    </section>
  );
}
