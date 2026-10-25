/* PAGE-019 done — /terms terms of service & digital goods agreement */

import { SfPageHero } from "@/components/storefront/SfPageHero";
import { SfLegalDoc, type LegalSection } from "@/components/storefront/SfLegalDoc";
import Link from "next/link";

export const metadata = { title: "Terms of Service — Slix" };

const SECTIONS: LegalSection[] = [
  {
    id: "acceptance",
    heading: "1. Acceptance & scope",
    body: (
      <p>
        These Terms form a binding agreement between you and Slix Technologies FZ-LLC, the operator
        of slix.example. By placing an order you confirm that you are at least 18 years old (or the
        age of digital majority in your jurisdiction) and that you have read and accepted this
        agreement as updated from time to time. The storefront, checkout, fulfillment pipeline and
        support tools are all governed by these Terms plus the linked policies referenced below.
      </p>
    ),
  },
  {
    id: "irreversibility",
    heading: "2. Digital goods are irreversible",
    body: (
      <div className="space-y-4">
        <p>
          Every product sold on Slix is digital: in-game currency delivered directly to your
          account ID, or voucher codes revealed on screen. Once a top-up lands on your account or a
          code is revealed to you, the value is in your hands or in your game — there is no return
          path and the transaction is final. Two exceptions exist, and they are procedural rather
          than commercial:
        </p>
        <ul>
          <li>
            <strong>Undelivered orders.</strong> If fulfillment fails inside our published delivery
            target, the order is auto-refunded to the original payment method (see the{" "}
            <Link href="/refund-policy" className="font-medium text-accent underline-offset-2 hover:underline">
              Refund &amp; cancellation policy
            </Link>
            ).
          </li>
          <li>
            <strong>Failed verification.</strong> If Slix pre-checks your Player ID, UID or username
            and the nickname on record does not match what you entered, the order is never charged;
            you are asked to correct the ID first.
          </li>
        </ul>
        <p>
          For voucher codes, reveal-the-code IS delivery. A visible code that has not yet been
          redeemed is still mathematically &quot;in your custody,&quot; and our{" "}
          <Link href="/refund-policy" className="font-medium text-accent underline-offset-2 hover:underline">
            refund rules
          </Link>{" "}
          treat it that way.
        </p>
      </div>
    ),
  },
  {
    id: "verification",
    heading: "3. Your verification rights",
    body: (
      <ul>
        <li>
          Before charging you, Slix may — and for direct top-ups will — resolve the nickname,
          server or store-country that the recipient account actually reports. You see that
          pre-check result on the checkout screen.
        </li>
        <li>
          After payment, the full fulfillment trail (received → broker hand-off → credited →
          receipt) is visible on your order page and stays there. You are entitled to an exact
          record of what was delivered and when.
        </li>
        <li>
          If the delivered amount, currency, or listed bonus disagrees with what you paid for, open
          a support ticket with your receipt attached: a human responds within 24 hours and makes
          the correction at our cost, not yours.
        </li>
      </ul>
    ),
  },
  {
    id: "accounts",
    heading: "4. Account responsibilities",
    body: (
      <ul>
        <li>
          You are responsible for the accuracy of Player IDs, UIDs, Riot ID #taglines, usernames
          and store-account countries you supply. Our nickname pre-check gives you a final chance
          to correct them before money moves.
        </li>
        <li>
          <strong>Slix never asks for your game account password.</strong> Any site or &quot;agent&quot;
          requesting credentials for a top-up is impersonating this service; report it to us
          immediately.
        </li>
        <li>
          Maintain one contact identity (email, verified chat handle) so receipts and delivery
          confirmations can reach you. Orders delivered to emails we cannot reach are still
          considered delivered under these Terms.
        </li>
        <li>
          Reselling purchased code volumes for redistribution without our written commercial
          consent is prohibited and voids Slix-side order assistance.
        </li>
      </ul>
    ),
  },
  {
    id: "pricing",
    heading: "5. Pricing, fees & taxes",
    body: (
      <p>
        Prices are shown in your selected store currency before payment. Card and wallet rails are
        fee-free; PayPal adds 2% and crypto adds 1%, disclosed at the rail selector before
        checkout. Because licensed inventory is bought in region-locked bulk lots, prices change
        with supplier cycles — the price you confirm at checkout is the price you are charged, and
        currency conversion is handled by your payment provider, not by Slix.
      </p>
    ),
  },
  {
    id: "limits",
    heading: "6. Purchase limits & risk controls",
    body: (
      <p>
        Flash deals and bundles carry per-customer limits (shown per item) enforced at the account
        level, not per browser. Additional velocity and identity checks apply under our{" "}
        <Link href="/aml-policy" className="font-medium text-accent underline-offset-2 hover:underline">
          AML &amp; fraud policy
        </Link>{" "}
        for unusually high-value or high-frequency baskets. Checks exist to protect the vault, your
        money and the licensed channels we buy from.
      </p>
    ),
  },
  {
    id: "conduct",
    heading: "7. Prohibited conduct",
    body: (
      <ul>
        <li>Uploading cracked, scanned or counterfeit codes into the vault; laundering codes; or reselling with altered denominations.</li>
        <li>Any attempt to use trials, renewals, free tiers or stolen payment instruments against the store.</li>
        <li>Scraping the storefront, attacking gateways, or enumerating order keys that don&apos;t belong to you.</li>
        <li>Impersonation of Slix staff, publishers or payment agents inside support channels.</li>
      </ul>
    ),
  },
  {
    id: "changes",
    heading: "8. Changes, governing law & complaints",
    body: (
      <p>
        These Terms update as our catalog and payment rails evolve — the &quot;Last updated&quot; date at the
        top tracks revisions, and material changes affecting pending orders are announced on the
        status page and by email. The agreement is governed by the laws of the operator&apos;s
        jurisdiction of registration, without prejudice to mandatory consumer protections in your
        country of residence. Complaints go through{" "}
        <Link href="/support" className="font-medium text-accent underline-offset-2 hover:underline">
          support
        </Link>{" "}
        first; if unresolved within 30 days you may escalate to the consumer authority where you
        reside.
      </p>
    ),
  },
];

export default function TermsPage() {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-4 pt-6 md:pt-10">
      <div className="space-y-6">
        <SfPageHero
          eyebrow="Legal"
          tint="sand"
          title="Terms of Service"
          intro="The plain-language agreement behind every Slix order: how digital goods are priced, delivered, verified — and why a delivered code cannot come back. A summary strip below distills a complete, readable document into the six sentences that matter most."
        />
        <SfLegalDoc
          updated="October 25, 2026"
          dataset=" · dataset terms-2026.10 · supersedes 2025.03 edition"
          summary={[
            "All goods are 100% digital — delivered top-ups and revealed codes are final once in your hands.",
            "Slix never asks for your game password; verification happens by ID only.",
            "You always see the verified ID→nickname pre-check result before money moves.",
            "Undelivered and failed-verification orders are auto-refunded to the original rail.",
            "One receipt, one account trail: the exact fulfillment record stays on your order page.",
            "Limits and identity checks apply per account under our AML policy, not per browser.",
          ]}
          sections={SECTIONS}
        />
      </div>
    </div>
  );
}
