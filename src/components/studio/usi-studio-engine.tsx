"use client";

import { useId, useMemo, useState } from "react";
import type { CatalogItem } from "@/lib/catalog";
import { PAYMENT_METHODS, type StudioConfig } from "@/lib/studio-config";
import { formatUSD } from "@/components/ui/price";
import { Badge } from "@/components/ui/badge";
import { Tile } from "@/components/ui/tile";
import { PlayerIdForm, type PlayerPayload } from "./usi-player-id-form";
import { DenominationPicker } from "./usi-denomination-picker";
import { PaymentPicker } from "./usi-payment-picker";
import { StickyCheckoutBar } from "./usi-sticky-checkout";

/* ── TopUpStudioEngine — composes the four studio parts with lifted state ────
   Selection state (pack, payment, add-ons, verification status) lives here so
   the sticky checkout bar always reflects the exact cart line. Renders as a
   bento row of tiles + one sticky bar as a direct child (so sticky bottom
   can travel the full engine height).                                     */

const STATUS_HINTS: Record<PlayerPayload["status"], string> = {
  idle: "Verify your game ID first — we confirm the delivery target before you pay.",
  "format-error": "Fix your game ID to continue — credits only route to real accounts.",
  validating: "One sec — confirming your account with the game servers…",
  confirmed: "Delivery starts the moment payment clears.",
};

export function TopUpStudioEngine({
  game,
  config,
  prefill,
}: {
  game: CatalogItem;
  config: StudioConfig;
  prefill?: { id?: string; zone?: string };
}) {
  const uid = useId().replace(/[:]/g, "");
  const selectable = useMemo(
    () => game.denominations.filter((d) => d.stock !== "restocking"),
    [game]
  );

  const [sku, setSku] = useState<string>(selectable[0]?.sku ?? "");
  const [payment, setPayment] = useState<string>(PAYMENT_METHODS[0].id);
  const [server, setServer] = useState<string>(config.servers?.[0]?.value ?? "");
  const [region, setRegion] = useState<string>(config.regions?.[0] ?? "");
  const [addons, setAddons] = useState<readonly string[]>([]);
  const [player, setPlayer] = useState<PlayerPayload>({ status: "idle", display: "" });

  const deno = game.denominations.find((d) => d.sku === sku) ?? null;
  const paymentMethod = PAYMENT_METHODS.find((m) => m.id === payment);
  const chosenAddons = (config.addons ?? []).filter((a) => addons.includes(a.id));
  const addonCents = chosenAddons.reduce((sum, a) => sum + a.priceCents, 0);
  const feeCents = deno ? (paymentMethod?.feeCents ?? 0) : 0;

  const ready = player.status === "confirmed" && deno != null;
  const itemLabel = [
    deno?.label ?? "Pick a pack",
    ...chosenAddons.map((a) => `+ ${a.label}`),
  ].join(" ");
  const reserveNote = deno ? `${deno.label} reserved for 10 minutes` : "items reserved for 10 minutes";

  return (
    <div>
      <div className="grid gap-3 md:grid-cols-12 md:gap-4">
        {/* Step 1 — account verification */}
        <Tile tint="card-muted" className="p-5 md:col-span-5 md:p-6">
          <p className="text-2xs font-semibold tracking-widest text-ink-faint uppercase">
            Step 1
          </p>
          <h2 className="mb-1 font-display text-lg font-bold text-ink">Verify your account</h2>
          <p className="mb-4 text-sm text-ink-soft">
            Read-only lookup — {game.name} never sees your password, because we never log in.
          </p>
          <PlayerIdForm
            uidPrefix={uid}
            gameName={game.name}
            gamePattern={game.idPattern ?? "your in-game identifier"}
            config={config}
            prefill={prefill}
            serverValue={server || config.servers?.[0]?.value}
            onServerChange={setServer}
            regionValue={region}
            onRegionChange={setRegion}
            onStatus={setPlayer}
          />
        </Tile>

        <div className="grid gap-3 md:col-span-7 md:gap-4">
          {/* Step 2 — pack selection */}
          <Tile tint="card" className="p-5 md:p-6">
            <p className="text-2xs font-semibold tracking-widest text-ink-faint uppercase">
              Step 2
            </p>
            <h2 className="mb-1 font-display text-lg font-bold text-ink">Pick a pack</h2>
            <p className="mb-4 text-sm text-ink-soft">
              Every tier is scanned-and-verified before it lands on your account.
            </p>
            <DenominationPicker
              uidPrefix={uid}
              gameName={game.name}
              items={game.denominations}
              value={deno?.sku ?? null}
              onChange={setSku}
            />

            {config.addons && config.addons.length > 0 && (
              <div className="mt-5 border-t border-line pt-4">
                <h3 className="mb-2 text-xs font-semibold text-ink">
                  Add on · {config.addonHeading ?? "extras"}
                </h3>
                <div className="grid gap-2 sm:grid-cols-2">
                  {config.addons.map((addon) => (
                    <label
                      key={addon.id}
                      className={[
                        "flex cursor-pointer gap-2.5 rounded-tile-md border bg-card p-3 transition-all duration-150 ease-expo",
                        "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent",
                        "has-checked:border-accent has-checked:bg-accent-soft",
                        "hover:shadow-tile",
                      ].join(" ")}
                    >
                      <input
                        type="checkbox"
                        checked={addons.includes(addon.id)}
                        onChange={() =>
                          setAddons((set) =>
                            set.includes(addon.id)
                              ? set.filter((id) => id !== addon.id)
                              : [...set, addon.id]
                          )
                        }
                        className="mt-0.5 size-4 shrink-0 cursor-pointer rounded-sm accent-accent"
                      />
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="flex items-baseline justify-between gap-2">
                          <span className="text-xs font-semibold text-ink">{addon.label}</span>
                          <span className="tnum shrink-0 font-display text-xs font-semibold text-ink">
                            + {formatUSD(addon.priceCents, { compact: true })}
                          </span>
                        </span>
                        <span className="text-2xs leading-snug text-ink-faint">
                          {addon.description}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </Tile>

          {/* Step 3 — payment */}
          <Tile tint="card" className="p-5 md:p-6">
            <div className="mb-1 flex items-baseline justify-between gap-2">
              <div>
                <p className="text-2xs font-semibold tracking-widest text-ink-faint uppercase">
                  Step 3
                </p>
                <h2 className="font-display text-lg font-bold text-ink">Pay your way</h2>
              </div>
              <Badge tone="accent" dot={false} className="hidden sm:inline-flex">
                40+ methods at checkout
              </Badge>
            </div>
            <p className="mb-4 text-sm text-ink-soft">
              Pre-selected for {game.currency} — every route is escrow-protected.
            </p>
            <PaymentPicker uidPrefix={uid} value={payment} onChange={setPayment} />
          </Tile>
        </div>
      </div>

      {/* Sticky bar sits as a direct child so `sticky bottom-4` spans the engine */}
      <StickyCheckoutBar
        itemLabel={itemLabel}
        priceCents={(deno?.priceCents ?? 0) + addonCents}
        feeCents={feeCents}
        ready={ready}
        disabledHint={
          deno == null
            ? "No in-stock packs right now — check back shortly."
            : STATUS_HINTS[player.status]
        }
        reserveNote={reserveNote}
      />
      <p className="mt-2 text-center text-2xs text-ink-faint">
        Total shown includes the pack, add-ons and any gateway fee.
      </p>
    </div>
  );
}
