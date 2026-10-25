/* PAGE-053 done — /account/kyc/tier-1 */

import { Tile } from "@/components/ui/tile";
import { AuthShellLayout, bentoDelay } from "@/components/auth/auth-shell";
import { AuAuthHeading } from "@/components/auth/auth-heading";
import { AuTrustPanel } from "@/components/auth/trust-panel";
import { AuTier1Form } from "./tier1-form";

export const metadata = {
  title: "KYC — Tier 1",
  description:
    "Basic anti-fraud verification: confirm your phone number with an SMS code and your residential address.",
};

function TierProgress() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="inline-flex items-center gap-1.5 rounded-pill bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent">
        <span aria-hidden className="size-1.5 rounded-pill bg-current opacity-80" />
        Tier 1 of 3
      </span>
      <span aria-hidden className="flex gap-1" role="presentation">
        <span className="h-1.5 w-10 rounded-pill bg-accent" />
        <span className="h-1.5 w-10 rounded-pill bg-line" />
        <span className="h-1.5 w-10 rounded-pill bg-line" />
      </span>
      <span className="sr-only">First of three verification tiers</span>
    </div>
  );
}

export default function KycTier1Page() {
  return (
    <AuthShellLayout>
      <div className="grid gap-3 md:grid-cols-12 md:gap-4">
        <Tile
          tint="card"
          className="bento-in col-span-12 p-6 md:col-span-7 md:p-8"
          style={bentoDelay(0)}
        >
          <TierProgress />
          <AuAuthHeading
            className="mt-4"
            eyebrow="KYC verification"
            title="Basic identity checks"
            sub="Confirm the phone number on file with a one-time SMS code and pin down your residential address. Approval typically lands within minutes."
          />
          <div className="mt-8 max-w-md">
            <AuTier1Form />
          </div>
        </Tile>

        <div className="col-span-12 flex flex-col gap-3 md:col-span-5">
          <AuTrustPanel
            badge="Documents stay yours"
            eyebrow="Why we ask"
            title="Fraud happens at the edges"
            items={[
              {
                t: "SMS ownership proof",
                x: "A phone you control rules out throwaway fraud accounts and SIM-registered spam rings.",
              },
              {
                t: "Address on record",
                x: "Residential data anchors dispute handling and regional payment-availability checks.",
              },
              {
                t: "Encrypted end to end",
                x: "Every field is encrypted in transit and at rest; support can only see masked values.",
              },
              {
                t: "One-time SMS codes",
                x: "Codes expire in 5 minutes and never repeat — resends keep the anti-enumeration wording.",
              },
            ]}
          />

          <Tile tint="card-muted" className="bento-in p-5 md:p-6" style={bentoDelay(2)}>
            <p className="text-2xs font-semibold tracking-widest text-ink-faint uppercase">
              What each tier unlocks
            </p>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2">
                  <span aria-hidden className="size-2 rounded-pill bg-ok" />
                  <span className="font-semibold text-ink">Tier 1 — this page</span>
                </span>
                <span className="tnum text-ink-soft">$500 / month</span>
              </li>
              <li className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2">
                  <span aria-hidden className="size-2 rounded-pill bg-line" />
                  <span className="text-ink-soft">Tier 2 — government ID + liveness</span>
                </span>
                <span className="tnum text-ink-soft">$5,000 / month</span>
              </li>
              <li className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2">
                  <span aria-hidden className="size-2 rounded-pill bg-line" />
                  <span className="text-ink-soft">Tier 3 — compliance review</span>
                </span>
                <span className="tnum text-ink-soft">Custom limits</span>
              </li>
            </ul>
          </Tile>
        </div>
      </div>
    </AuthShellLayout>
  );
}
