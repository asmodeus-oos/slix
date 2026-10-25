"use client";

import { useState } from "react";
import { Check } from "@/components/icon";

/* AcGameNew — PAGE-093 five-step creation wizard: metadata → delivery
   mechanics → nickname provider → assets → SEO. Demo submit = staged. */

const STEPS = ["Metadata", "Delivery mechanics", "Nickname provider", "Assets", "SEO"] as const;

const TINTS = ["sand", "sage", "sky", "blush", "butter"] as const;

const TINT_BG: Record<(typeof TINTS)[number], string> = {
  sand: "bg-sand",
  sage: "bg-sage",
  sky: "bg-sky",
  blush: "bg-blush",
  butter: "bg-butter",
};

interface Wizard {
  /* 1 metadata */
  name: string;
  publisher: string;
  platform: "mobile" | "pc" | "console" | "app";
  tint: (typeof TINTS)[number];
  category: string;
  /* 2 delivery */
  kind: "direct" | "voucher";
  deliverySeconds: number;
  bulkDiscount: boolean;
  /* 3 provider */
  provider: string;
  idPattern: string;
  probeId: string;
  /* 4 assets */
  glyph: string;
  storefrontTag: "none" | "hot" | "best value" | "new";
  /* 5 seo */
  metaTitle: string;
  metaDescription: string;
}

const INITIAL: Wizard = {
  name: "",
  publisher: "",
  platform: "mobile",
  tint: "sand",
  category: "battle-royale",
  kind: "direct",
  deliverySeconds: 45,
  bulkDiscount: true,
  provider: "Codashop",
  idPattern: "Numeric player ID (5–12 digits)",
  probeId: "",
  glyph: "Zap",
  storefrontTag: "none",
  metaTitle: "",
  metaDescription: "",
};

function StepPips({ current }: { current: number }) {
  return (
    <ol className="mb-4 flex flex-wrap items-center gap-2" aria-label="Wizard progress">
      {STEPS.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={label} className="flex items-center gap-2">
            <span
              className={`flex size-6 items-center justify-center rounded-pill text-2xs font-bold ${
                done ? "bg-ok text-canvas" : active ? "bg-accent text-canvas" : "bg-card-muted text-ink-faint"
              }`}
            >
              {done ? <Check className="size-3.5" aria-hidden /> : i + 1}
            </span>
            <span className={`text-xs font-semibold ${active ? "text-ink" : "text-ink-faint"}`}>
              {label}
              {active && <span className="sr-only"> (current step)</span>}
            </span>
            {i < STEPS.length - 1 && <span aria-hidden className="h-px w-4 bg-line" />}
          </li>
        );
      })}
    </ol>
  );
}

export function AcGameNew() {
  const [step, setStep] = useState(0);
  const [w, setW] = useState<Wizard>(INITIAL);
  const [stagedName, setStagedName] = useState<string | null>(null);

  const step1 = w.name.trim() && w.publisher.trim();
  const regexOk =
    w.probeId.trim() === "" ||
    /* demo validation: numeric-id pattern accepts 5–12 digits */
    /^\d{5,12}$/.test(w.probeId.replace(/\s/g, ""));
  const canCreate = step1 && regexOk;

  if (stagedName) {
    return (
      <div className="rounded-tile bg-ok-soft p-8 text-center">
        <p className="mb-2 flex items-center justify-center gap-2 font-display text-lg font-bold text-ok">
          <Check className="size-5" aria-hidden /> “{stagedName}” staged
        </p>
        <p className="mx-auto max-w-sm text-sm text-ink-soft">
          Draft saved with 0 SKUs. Attach denominations and a supplier route, then flip the game out of
          downtime via Catalog → Games → Edit.
        </p>
        <button
          type="button"
          onClick={() => {
            setStagedName(null);
            setW(INITIAL);
            setStep(0);
          }}
          className="mt-4 h-11 cursor-pointer rounded-pill border border-line bg-card px-6 text-sm font-semibold text-ink"
        >
          Stage another game
        </button>
      </div>
    );
  }

  return (
    <form
      aria-label="Create game wizard"
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (canCreate) setStagedName(w.name.trim());
      }}
    >
      <StepPips current={step} />
      <div className="rounded-tile border border-line bg-card p-5">
        <h2 className="mb-4 font-display text-base font-bold text-ink">
          Step {step + 1} of 5 · {STEPS[step]}
        </h2>

        {step === 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="nw-name" className="text-2xs font-semibold text-ink-faint uppercase">
                Game name
              </label>
              <input id="nw-name" value={w.name} onChange={(e) => setW({ ...w, name: e.target.value })} placeholder="e.g. Star Wars Galaxy" className="h-9 cursor-text rounded-tile-md border border-line bg-canvas px-3 text-xs text-ink placeholder:text-ink-faint" />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="nw-pub" className="text-2xs font-semibold text-ink-faint uppercase">
                Publisher
              </label>
              <input id="nw-pub" value={w.publisher} onChange={(e) => setW({ ...w, publisher: e.target.value })} placeholder="e.g. Electronic Arts" className="h-9 cursor-text rounded-tile-md border border-line bg-canvas px-3 text-xs text-ink placeholder:text-ink-faint" />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="nw-plat" className="text-2xs font-semibold text-ink-faint uppercase">
                Platform
              </label>
              <select id="nw-plat" value={w.platform} onChange={(e) => setW({ ...w, platform: e.target.value as Wizard["platform"] })} className="h-9 cursor-pointer rounded-tile-md border border-line bg-canvas px-3 text-xs text-ink capitalize">
                <option value="mobile">Mobile</option>
                <option value="pc">PC</option>
                <option value="console">Console</option>
                <option value="app">App</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="nw-cat" className="text-2xs font-semibold text-ink-faint uppercase">
                Category
              </label>
              <select id="nw-cat" value={w.category} onChange={(e) => setW({ ...w, category: e.target.value })} className="h-9 cursor-pointer rounded-tile-md border border-line bg-canvas px-3 text-xs text-ink">
                <option value="battle-royale">Battle royale</option>
                <option value="moba">MOBA</option>
                <option value="rpg">RPG &amp; shooter</option>
                <option value="sandbox">Sandbox</option>
                <option value="social">Social &amp; streaming</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-2xs font-semibold text-ink-faint uppercase">Storefront tint</span>
              <div role="group" aria-label="Storefront tint" className="flex gap-1.5">
                {TINTS.map((t) => (
                  <button key={t} type="button" aria-pressed={w.tint === t} onClick={() => setW({ ...w, tint: t })} className={`size-7 cursor-pointer rounded-tile-md ${TINT_BG[t]} ${w.tint === t ? "ring-2 ring-accent ring-offset-1 ring-offset-card" : ""}`} title={t}>
                    <span className="sr-only">{t}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="nw-kind" className="text-2xs font-semibold text-ink-faint uppercase">
                Delivery kind
              </label>
              <select id="nw-kind" value={w.kind} onChange={(e) => setW({ ...w, kind: e.target.value as Wizard["kind"] })} className="h-9 cursor-pointer rounded-tile-md border border-line bg-canvas px-3 text-xs text-ink">
                <option value="direct">Direct top-up via API</option>
                <option value="voucher">Voucher / code vault</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="nw-sec" className="text-2xs font-semibold text-ink-faint uppercase">
                Target delivery (seconds)
              </label>
              <input id="nw-sec" type="number" min={5} max={600} value={w.deliverySeconds} onChange={(e) => setW({ ...w, deliverySeconds: Number(e.target.value) })} className="h-9 cursor-text rounded-tile-md border border-line bg-canvas px-3 text-xs text-ink tnum" />
            </div>
            <label className="flex items-center gap-2 self-end text-xs font-medium text-ink-soft">
              <input type="checkbox" checked={w.bulkDiscount} onChange={(e) => setW({ ...w, bulkDiscount: e.target.checked })} className="size-4 accent-accent" />
              Bulk discount ladder enabled
            </label>
            <p className="col-span-full rounded-tile-md bg-card-muted px-4 py-3 text-2xs text-ink-soft">
              Direct games stream credits through the supplier API per checkout; voucher codes are pulled
              from the vault at deliver-time. Kind changes after a game has orders are blocked in Phase 2.
            </p>
          </div>
        )}

        {step === 2 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="nw-prov" className="text-2xs font-semibold text-ink-faint uppercase">
                Nickname-provider route
              </label>
              <select id="nw-prov" value={w.provider} onChange={(e) => setW({ ...w, provider: e.target.value })} className="h-9 cursor-pointer rounded-tile-md border border-line bg-canvas px-3 text-xs text-ink">
                <option>Codashop</option>
                <option>Smile.one</option>
                <option>UniPin</option>
                <option>Internal crawler</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="nw-pat" className="text-2xs font-semibold text-ink-faint uppercase">
                Player-ID pattern
              </label>
              <select id="nw-pat" value={w.idPattern} onChange={(e) => setW({ ...w, idPattern: e.target.value })} className="h-9 cursor-pointer rounded-tile-md border border-line bg-canvas px-3 text-xs text-ink">
                <option>Numeric player ID (5–12 digits)</option>
                <option>Server tag + ID (e.g. Asia#12345)</option>
                <option>Nickname only (exact match)</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="nw-probe" className="text-2xs font-semibold text-ink-faint uppercase">
                Verifier probe (bench test)
              </label>
              <input
                id="nw-probe"
                value={w.probeId}
                onChange={(e) => setW({ ...w, probeId: e.target.value })}
                placeholder="Try an ID to test the regex"
                className={`h-9 cursor-text rounded-tile-md border bg-canvas px-3 text-xs text-ink placeholder:text-ink-faint ${regexOk ? "border-line" : "border-danger"}`}
                aria-invalid={!regexOk}
              />
              <p className={`text-2xs ${regexOk ? "text-ink-faint" : "text-danger"}`} role="status">
                {regexOk ? "Probe accepted by the verifier" : "Probe rejected — pattern mismatch for the selected pattern"}
              </p>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="nw-glyph" className="text-2xs font-semibold text-ink-faint uppercase">
                Icon glyph
              </label>
              <select id="nw-glyph" value={w.glyph} onChange={(e) => setW({ ...w, glyph: e.target.value })} className="h-9 cursor-pointer rounded-tile-md border border-line bg-canvas px-3 text-xs text-ink">
                <option>Zap</option>
                <option>Gamepad</option>
                <option>Coins</option>
                <option>Coin</option>
                <option>Ticket</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="nw-tag" className="text-2xs font-semibold text-ink-faint uppercase">
                Storefront badge
              </label>
              <select id="nw-tag" value={w.storefrontTag} onChange={(e) => setW({ ...w, storefrontTag: e.target.value as Wizard["storefrontTag"] })} className="h-9 cursor-pointer rounded-tile-md border border-line bg-canvas px-3 text-xs text-ink">
                <option value="none">None</option>
                <option value="hot">Hot</option>
                <option value="best value">Best value</option>
                <option value="new">New</option>
              </select>
            </div>
            <div className="rounded-tile-md bg-card-muted p-3 text-2xs text-ink-soft">
              {`Preview: ${w.name || "Untitled"} shows as a ${w.tint} tile with the ${w.glyph} glyph${w.storefrontTag !== "none" ? ` and a ${w.storefrontTag} badge` : ""}.`}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <label htmlFor="nw-meta" className="text-2xs font-semibold text-ink-faint uppercase">
                Meta title
              </label>
              <input id="nw-meta" value={w.metaTitle} onChange={(e) => setW({ ...w, metaTitle: e.target.value })} placeholder={`${w.name || "Untitled"} top-up — instant UC, diamonds`} className="h-9 cursor-text rounded-tile-md border border-line bg-canvas px-3 text-xs text-ink placeholder:text-ink-faint" />
              <p className="text-2xs text-ink-faint">{w.metaTitle.length} / 60 chars</p>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="nw-mdesc" className="text-2xs font-semibold text-ink-faint uppercase">
                Meta description
              </label>
              <textarea id="nw-mdesc" value={w.metaDescription} onChange={(e) => setW({ ...w, metaDescription: e.target.value })} placeholder="One sentence the storefront <title> and SEO sheet reuse verbatim." className="min-h-16 rounded-tile-md border border-line bg-canvas px-3 py-2 text-xs text-ink placeholder:text-ink-faint" />
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
          className="h-9 cursor-pointer rounded-pill border border-line bg-card px-4 text-xs font-semibold text-ink-soft disabled:cursor-not-allowed disabled:opacity-45"
        >
          Back
        </button>
        {step < STEPS.length - 1 ? (
          <button
            type="button"
            onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
            disabled={step === 0 && !step1}
            className="h-9 cursor-pointer rounded-pill bg-ink px-4 text-xs font-semibold text-canvas transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-45"
          >
            Continue
          </button>
        ) : (
          <button
            type="submit"
            disabled={!canCreate}
            className="h-9 cursor-pointer rounded-pill bg-ink px-4 text-xs font-semibold text-canvas transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-45"
          >
            Stage game draft
          </button>
        )}
        <span className="text-2xs text-ink-faint">
          Delivery target {w.deliverySeconds}s · provider {w.provider}
        </span>
      </div>
      <p className="text-2xs text-ink-faint">Draft games launch with 0 SKUs — prices are staged on the denomination editor.</p>
    </form>
  );
}
