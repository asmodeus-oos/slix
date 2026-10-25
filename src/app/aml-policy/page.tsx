/* PAGE-022 done — /aml-policy anti-money laundering & fraud policy */

import { SfPageHero } from "@/components/storefront/SfPageHero";
import { SfLegalDoc, type LegalSection } from "@/components/storefront/SfLegalDoc";
import Link from "next/link";

export const metadata = { title: "AML & Fraud Policy — Slix" };

const SECTIONS: LegalSection[] = [
  {
    id: "purpose",
    heading: "1. Purpose & scope",
    body: (
      <p>
        Top-up marketplaces are used to layer illicit funds — converting dirty money into game
        currency and gift-goods is a documented typology. Slix runs a risk-based AML/CTF program
        covering every order, every rail and every reseller account, designed against
        international Financial Action Task Force (FATF) guidance and the operator&apos;s local
        requirements. This page is the customer-facing summary; the full written program is held
        by our compliance department and available to competent authorities on request.
      </p>
    ),
  },
  {
    id: "velocity",
    heading: "2. Velocity & value limits",
    body: (
      <ul>
        <li>
          <strong>Per-transaction soft cap:</strong> baskets above the equivalent of USD 2,500 in
          direct top-ups are queued for a manual 15-minute review before brokers are instructed.
        </li>
        <li>
          <strong>Velocity caps:</strong> more than 8 successful digital-goods orders per rolling
          24 hours from one identity (account or PayID) route into graduated review.
        </li>
        <li>
          <strong>Crypto-specific:</strong> USDT/other stablecoin orders above USD 1,000 or
          sourced from mixing/tumbler-tagged addresses are held until the chain analytics score
          clears.
        </li>
        <li>
          <strong>Vault-code resale:</strong> redemption of {'>'}20 gift-card codes in 7 days tied to
          one redeemed-store fingerprint triggers commercial-account assessment.
        </li>
        <li>
          Limits are enforced to protect you too: fraud often front-runs purchase velocity on
          stolen cards. A flagged order is never charged until it clears.
        </li>
      </ul>
    ),
  },
  {
    id: "kyc",
    heading: "3. KYC & identity verification",
    body: (
      <p>
        When a velocity cap or a risk score fires, Slix requests identity proof before releasing
        the order: government-issued ID plus a liveness selfie, verified by our KYC provider.
        Documents go to the provider only — never stored raw on our servers, never shared with
        publishers or resellers. Until an identity clears we do not fulfill, and the underlying
        speed-to-delivery SLA is paused for the duration of the review; cleared checks never
        repeat for the same rail unless a material risk change occurs. Refusals to complete KYC
        close the order and refund it under the{" "}
        <Link href="/refund-policy" className="font-medium text-accent underline-offset-2 hover:underline">
          refund policy
        </Link>
        .
      </p>
    ),
  },
  {
    id: "monitoring",
    heading: "4. Transaction monitoring",
    body: (
      <ul>
        <li>
          Every order is scored by chain analytics (crypto), bin/device/IP signals (cards) and
          account-graph rules before payment authorization completes.
        </li>
        <li>
          Addresses that later appear on sanctions or chain-abuse lists are swept daily against
          the order history; matches freeze the rail relationships involved.
        </li>
        <li>
          Stolen-card testing patterns (rapid small-value probes across many game IDs, one BIN
          after another) escalate into a hard rate-limit rather than a blanket ban — honest
          customers are never punished just for sharing an IP.
        </li>
      </ul>
    ),
  },
  {
    id: "sanctions",
    heading: "5. Sanctions & prohibited geographies",
    body: (
      <p>
        We do not onboard individuals or entities on UN, US OFAC, EU or UK sanctions lists, nor
        intercept payments from comprehensively-sanctioned jurisdictions. A sanctioned match at
        any lifecycle point freezes the funds path immediately; reporting follows section 6
        whether or not the order was ever completed. License/channel terminations from brokers
        (e.g. a publisher suspends a gateway for a country conflict) pause that sale lane until
        the conflict resolves.
      </p>
    ),
  },
  {
    id: "reporting",
    heading: "6. Suspicious-transaction reporting",
    body: (
      <p>
        Suspected laundering, fraud, or structuring (splitting orders to dodge velocity caps) is
        documented with evidence and reported to the national Financial Intelligence Unit of the
        operator&apos;s jurisdiction, and where applicable to the receiving country&apos;s regulator — you
        will not be notified of a filing, because tipping-off is itself prohibited. We support law
        enforcement requests that arrive through the correct legal channels and keep an auditable
        log of every disclosure made.
      </p>
    ),
  },
  {
    id: "records",
    heading: "7. Record keeping",
    body: (
      <p>
        Order, receipt, KYC and disclosure records are retained for a minimum of five years from
        the transaction or relationship end, per AML record-keeping norms — after which they are
        destroyed (see privacy retention in our{" "}
        <Link href="/privacy" className="font-medium text-accent underline-offset-2 hover:underline">
          privacy policy
        </Link>
        ). Internal training is refreshed twice a year and an independent review of the program&apos;s
        effectiveness is commissioned annually.
      </p>
    ),
  },
  {
    id: "consequences",
    heading: "8. Consequences of misuse",
    body: (
      <p>
        Attempting to use Slix for laundering (layering game currency, converting gift codes for
        cash, converting stolen card spend into digital goods) results in account termination,
        permanent rail blocking by device and identity fingerprint, refusal to refund in-flight
        funds until the compliance review concludes, and where required, law-enforcement referral
        with the complete transaction trail. In short: use Slix to pay for games legally, and none
        of this will ever touch your orders.
      </p>
    ),
  },
];

export default function AmlPolicyPage() {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-4 pt-6 md:pt-10">
      <div className="space-y-6">
        <SfPageHero
          eyebrow="Financial compliance"
          tint="sky"
          title="Anti-Money Laundering &amp; fraud policy"
          intro="Financial regulators require honest, published rules around digital-value flows — this is ours: velocity caps tuned against laundering typologies, KYC-on-flag identity checks, sanctions screening, and suspicious-transaction reporting to the Financial Intelligence Unit. Play fair and none of this touches your orders."
        />
        <SfLegalDoc
          updated="October 25, 2026"
          dataset=" · dataset aml-2026.10 · compliance@slix.example"
          summary={[
            "Risk-based AML/CTF program designed against FATF guidance covers every order and rail.",
            "US$2,500 soft cap per transaction and 8-orders-per-day velocity trigger human review.",
            "KYC (ID + liveness) via our provider only when a cap or risk score fires. Documents never stored raw by Slix.",
            "Sanctions-listed identities or tainted chain addresses freeze the funds path immediately.",
            "Suspicious activity is filed with the FIU — tip-off is prohibited, so filings are confidential.",
            "Records kept 5 years; misuse means termination, fingerprint blocking and referral.",
          ]}
          sections={SECTIONS}
        />
      </div>
    </div>
  );
}
