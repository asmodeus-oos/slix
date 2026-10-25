/* PAGE-014 done — /authenticity official distributor & authenticity */

import { SfPageHero } from "@/components/storefront/SfPageHero";
import { SfSteps } from "@/components/storefront/SfSteps";
import { Tile } from "@/components/ui/tile";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, Bell, Chat, Refresh } from "@/components/icon";

export const metadata = { title: "Authenticity" };

/* Partner authorizations are the point of this page: the licensed
   broker rails our fulfillment runs on, and what "official channel"
   means for a purchase you cannot afford to roll back.                  */

const PARTNERS: { name: string; role: string; channels: string; note: string }[] = [
  { name: "Smile.one", role: "Direct distributor", channels: "PUBG Mobile UC · Mobile Legends diamonds", note: "Midman-credited by player ID through the publisher's own fulfillment API." },
  { name: "UniPin", role: "Regional aggregator", channels: "Free Fire diamonds · COD Mobile CP", note: "Licensed for SEA and global bundles; credits are publisher-acknowledged." },
  { name: "Razer Gold", role: "Wallet partner", channels: "Valorant VP · Genshin crystals", note: "Razor-point rails for titles without a direct broker in-route." },
  { name: "CodeVault Alliance", role: "Voucher supplier pool", channels: "Steam · Apple · Google Play · Xbox · PlayStation", note: "Scanned-and-verified lots with batch authenticity certificates." },
];

export default function AuthenticityPage() {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-4 pt-6 md:pt-10">
      <SfPageHero
        eyebrow="Trust"
        badge={{ tone: "ok", label: "Licensed rails only" }}
        title="Official distributors &amp; authenticity"
        intro="Every Slix order is filled through a licensed distributor channel — Smile.one and UniPin for direct top-ups, Razer Gold for wallet rails, and a scanned voucher alliance for gift cards. No grey-market keys, no account sharing, no rollbacks."
      />

      {/* Partner authorization board */}
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {PARTNERS.map((p) => (
          <Tile key={p.name} tint="card" className="flex h-full flex-col gap-3 p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-ink">{p.name}</h2>
                <p className="text-2xs font-semibold tracking-widest text-ink-faint uppercase">{p.role}</p>
              </div>
              <Badge tone="ok" dot={false}>
                Authorized
              </Badge>
            </div>
            <p className="text-sm font-medium text-ink">{p.channels}</p>
            <p className="text-sm leading-relaxed text-ink-soft">{p.note}</p>
          </Tile>
        ))}
      </div>

      {/* What "official channel" changes for you */}
      <div className="mt-10 grid gap-3 sm:grid-cols-2">
        <Tile tint="sage" className="p-6 md:p-7">
          <ShieldCheck className="mb-2 size-5 text-ok" aria-hidden />
          <h2 className="font-display text-xl font-bold text-ink">What a licensed rail buys you</h2>
          <div className="mt-4">
            <SfSteps
              numbered={false}
              items={[
                { title: "Credits that can't be clawed back", body: "Publisher-side fulfillment means nothing to dispute later — the credit came from inside the house." },
                { title: "No account access, ever", body: "Licensed channels transact by numeric ID. A store asking for your login is telling you where its stock came from." },
                { title: "Money-back window while undelivered", body: "Orders stuck at a failed gateway refund in full — exactly because the escrow never released." },
                { title: "Receipts that match the in-game ledger", body: "Your order receipt lists the SKU, credited units and timestamps the publisher's own API ack'd." },
              ]}
            />
          </div>
        </Tile>
        <Tile tint="butter" className="p-6 md:p-7">
          <h2 className="font-display text-xl font-bold text-ink">Spotting the fakes</h2>
          <ul className="mt-3 flex flex-col gap-2.5 text-sm leading-relaxed text-ink-soft">
            <li className="flex gap-2">
              <span className="mt-0.5 text-warn" aria-hidden>
                <Bell className="size-4" />
              </span>
              <span>
                <strong className="text-ink">Login requests:</strong> no Slix flow ever asks for a game password, email code or 2FA. Any request like that is phishing — end it, then tell support.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="mt-0.5 text-warn" aria-hidden>
                <Refresh className="size-4" />
              </span>
              <span>
                <strong className="text-ink">&quot;Cheaper in-game balance&quot; resellers:</strong> photos of top-ups with usernames cropped out are the classic replay of rolled-back grey stock.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="mt-0.5 text-warn" aria-hidden>
                <Chat className="size-4" />
              </span>
              <span>
                <strong className="text-ink">Off-platform payment:</strong> if &quot;support&quot; moves you to a chat app and asks for gift-card codes as payment, you are being scammed — Slix agents work in the ticket system only.
              </span>
            </li>
          </ul>
        </Tile>
      </div>

      <Tile tint="sky" className="mt-10 p-6 md:p-7">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <h2 className="font-display text-lg font-bold text-ink">Verify our delivery behavior yourself</h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              Gateway health, latency and incidents are public in real time. If a channel we claim
              is authorized misbehaves, you&apos;ll see it before we&apos;d ever let you pay on it.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <a
              href="/status"
              className="inline-flex h-11 items-center rounded-pill bg-ink px-5 text-sm font-medium text-canvas transition-all duration-150 hover:bg-ink/85 active:scale-[0.98]"
            >
              Platform status
            </a>
            <a
              href="/reviews"
              className="inline-flex h-11 items-center rounded-pill border border-ink/15 px-5 text-sm font-medium text-ink transition-colors hover:bg-canvas/30"
            >
              Verified reviews
            </a>
          </div>
        </div>
      </Tile>
    </div>
  );
}
