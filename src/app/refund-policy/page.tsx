/* PAGE-021 done — /refund-policy refund & cancellation policy for digital goods */

import { SfPageHero } from "@/components/storefront/SfPageHero";
import { SfLegalDoc, type LegalSection } from "@/components/storefront/SfLegalDoc";
import Link from "next/link";

export const metadata = { title: "Refund & Cancellation Policy — Slix" };

const SECTIONS: LegalSection[] = [
  {
    id: "principle",
    heading: "1. The one-line principle",
    body: (
      <p>
        <strong>Delivered digital value does not return; undelivered value always returns.</strong>{" "}
        Everything else on this page is detail around that sentence. Because an in-game top-up or a
        revealed code cannot be recalled by the publisher, a delivered order is final except for
        the three refundable circumstances defined in section 2.
      </p>
    ),
  },
  {
    id: "refundable",
    heading: "2. The three refundable circumstances",
    body: (
      <ol className="list-decimal space-y-3 pl-5">
        <li>
          <strong>Undelivered orders.</strong> No fulfillment occurred by the published delivery
          target (per-gateway targets are shown live on the{" "}
          <Link href="/status" className="font-medium text-accent underline-offset-2 hover:underline">
            status page
          </Link>
          ). The order is auto-refunded without a ticket — and if the rail later reports delivery,
          it does not override the refund.
        </li>
        <li>
          <strong>Failed verification.</strong> Where a Player ID / UID / nickname pre-check
          failed, no charge was attempted. If a charge ever slipped through against a failing
          pre-check (it does not happen, but it is policy), it is refunded in full.
        </li>
        <li>
          <strong>Wrong region.</strong> If Slix shipped a voucher bound to a store region other
          than the one the item was labeled for, the code is exchanged for the correct region or
          refunded — your choice. Region labels are printed on every card listing before payment.
        </li>
      </ol>
    ),
  },
  {
    id: "final",
    heading: "3. Once delivered: what the law and our policy allow",
    body: (
      <ul>
        <li>
          In-game currency credited to the correct ID is exactly what was paid for and cannot be
          unpublished by the publisher. Consumer-law withdrawal doesn&apos;t apply: supply begins
          immediately, by design.
        </li>
        <li>
          Voucher codes <strong>revealed on screen</strong> are treated as delivered whether or
          not they have been redeemed yet — copy them, gift them, or store them safely. Visible
          codes are not returnable.
        </li>
        <li>
          Limits, bonuses and bundles that already applied stay applied — a bonus cannot be
          unapplied by refunding one line of the basket.
        </li>
      </ul>
    ),
  },
  {
    id: "wrongregion",
    heading: "4. Wrong region does NOT mean “the code is wrong”",
    body: (
      <p>
        A code bound to a different store country is <strong>not</strong> a defective product — it
        is exactly what you ordered if you did not check the region label. Every denomination card
        carries a high-contrast region notice before the buy box, and our{" "}
        <Link href="/region-selector" className="font-medium text-accent underline-offset-2 hover:underline">
          region selector
        </Link>{" "}
        tells you which store country your account is set to. Most support tickets that begin
        &quot;my card greys out at checkout&quot; resolve by matching region labels, not by refunds. That is
        why wrong-region codes are refundable only when Slix itself mislabeled the product
        (section 2, item 3).
      </p>
    ),
  },
  {
    id: "failures",
    heading: "5. Failed delivery & SLA shield",
    body: (
      <p>
        Where a gateway degrades mid-order (live rail health is on the{" "}
        <Link href="/status" className="font-medium text-accent underline-offset-2 hover:underline">
          status page
        </Link>
        ), our SLA shield applies: if delivered value misses 2× the published target, the delivery
        fee is refunded automatically and the order is credited toward your next purchase. Partial
        fulfillment is billed as delivered amounts only — anything extra auto-refunds.
      </p>
    ),
  },
  {
    id: "howto",
    heading: "6. How to request a refund",
    body: (
      <ol className="list-decimal space-y-3 pl-5">
        <li>
          Open a ticket under the &quot;Refund&quot; category and attach your receipt (or quote the order
          ID). Wrong-region exchanges state the target country and are re-issued at zero cost
          from the vault during business hours.
        </li>
        <li>
          A human must respond within 24 hours; approved refunds return to the original rail,
          never to a different account, within 1–7 business days by processor.
        </li>
      </ol>
    ),
  },
  {
    id: "chargebacks",
    heading: "7. Disputes & chargebacks",
    body: (
      <p>
        Before filing a chargeback, message us and give the ticket a chance: delivered orders have
        published fast-resolution paths (section 6). Filing a chargeback on a <em>properly</em>{" "}
        delivered sale — where the value did land on your account — doesn&apos;t void the delivery:
        the publisher cannot pull the currency and so the chargeback will be contested with the
        full fulfillment record. We would much rather refund you than win a dispute.
      </p>
    ),
  },
  {
    id: "cancellations",
    heading: "8. Cancellations while pending",
    body: (
      <p>
        An order sits in &quot;pending delivery&quot; until the vault slots it into fulfillment. If you
        change your mind while it is still pending, you can cancel it yourself on the order page
        for a full refund — no questions asked. Once it crosses through fulfillment, cancellation
        closes and the section 2 rules take over.
      </p>
    ),
  },
];

export default function RefundPolicyPage() {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-4 pt-6 md:pt-10">
      <div className="space-y-6">
        <SfPageHero
          eyebrow="Legal"
          tint="blush"
          title="Refund &amp; cancellation policy"
          intro="Digital goods have no return lane — so our policy is written around delivery honesty instead of around 'no refunds'. Three situations always refund, wrong-region mislabels never leave the store, and the live delivery clock decides when 'undelivered' turns into your money back."
        />
        <SfLegalDoc
          updated="October 25, 2026"
          dataset=" · dataset refund-2026.10"
          summary={[
            "Undelivered orders auto-refund — no ticket, no debate.",
            "Failed ID/nickname verification orders are never charged in the first place.",
            "Codes mislabeled to the wrong region are exchanged or refunded at your choice.",
            "Delivered top-ups and revealed codes are final — the publisher can't recall them.",
            "SLA shield: pay nothing for slow rails; fee refunds land automatically at 2× target.",
            "Chargebacks on properly delivered sales are contested with the fulfillment record.",
          ]}
          sections={SECTIONS}
        />
      </div>
    </div>
  );
}
