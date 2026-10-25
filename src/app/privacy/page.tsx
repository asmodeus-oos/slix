/* PAGE-020 done — /privacy privacy policy & cookie disclosure */

import { SfPageHero } from "@/components/storefront/SfPageHero";
import { SfLegalDoc, type LegalSection } from "@/components/storefront/SfLegalDoc";
import Link from "next/link";

export const metadata = { title: "Privacy Policy — Slix" };

const SECTIONS: LegalSection[] = [
  {
    id: "collect",
    heading: "1. What we collect (and what we never collect)",
    body: (
      <div className="space-y-4">
        <ul>
          <li>
            <strong>Order data:</strong> recipient IDs (Player ID, UID, Rift-tag, username), the
            SKU, amount, delivery timestamps and the full fulfillment trail.
          </li>
          <li>
            <strong>Contact data:</strong> email (or verified chat handle) for receipts and
            delivery confirmations.
          </li>
          <li>
            <strong>Payment metadata:</strong> which rail was used, token references, and the
            processor&apos;s auth result. We never hold raw card numbers — see tokenization below.
          </li>
          <li>
            <strong>Security signals:</strong> IP, device and browser characteristics used for
            fraud rate-limiting, described in section 4.
          </li>
        </ul>
        <p>
          Never collected: game account passwords, gift-card private claim digits, wallet seed
          phrases, government IDs (unless a velocity flag, described in the{" "}
          <Link href="/aml-policy" className="font-medium text-accent underline-offset-2 hover:underline">
            AML policy
          </Link>
          , triggers a KYC request).
        </p>
      </div>
    ),
  },
  {
    id: "bases",
    heading: "2. Why we process it (lawful bases)",
    body: (
      <ul>
        <li>
          <strong>Contract performance</strong> (GDPR Art. 6(1)(b)) — to fulfill the exact order
          you paid for and show it to you.
        </li>
        <li>
          <strong>Legitimate interests</strong> (Art. 6(1)(f)) — fraud prevention, rate-limiting
          and abuse detection, weighed against your privacy by design review each release.
        </li>
        <li>
          <strong>Consent</strong> (Art. 6(1)(a)) — optional analytics cookies and marketing
          emails, withdrawable at any time from the footer&apos;s preferences link.
        </li>
        <li>
          <strong>Legal obligation</strong> (Art. 6(1)(c)) — AML/KYC records, tax duty and
          disclosure to competent financial authorities.
        </li>
      </ul>
    ),
  },
  {
    id: "cookies",
    heading: "3. Cookies & tracking disclosure",
    body: (
      <ul>
        <li>
          <strong>Essential (always on):</strong> session integrity, cart state, fraud
          risk-scoring and payment-redirect handling. Consent banners don&apos;t gate these because the
          store cannot function without them.
        </li>
        <li>
          <strong>Preference:</strong> selected display currency and region reminder (localStorage,
          not third-party).
        </li>
        <li>
          <strong>Analytics (cookie-gated):</strong> privacy-preserving aggregate visit counts with
          no cross-site identifiers. Declining changes nothing visible.
        </li>
        <li>
          <strong>Advertising:</strong> Slix runs no third-party ad trackers on storefront pages.
        </li>
      </ul>
    ),
  },
  {
    id: "fingerprinting",
    heading: "4. Device fingerprinting",
    body: (
      <p>
        To stop voucher theft and card testing, checkout may compute a short-lived device
        fingerprint (inline screen/locale/UA vector + IP) used purely as a risk score for that
        transaction. It is <strong>not</strong> used to track you across sites, is not shared with
        advertising networks, and is retained only for the fraud window described in section 6.
        Persistent profiling does not occur on Slix.
      </p>
    ),
  },
  {
    id: "tokenization",
    heading: "5. Payment tokenization (PCI)",
    body: (
      <p>
        Cards enter a PCI DSS Level-1 processor iframe; Slix receives back only a processor token
        and an auth verdict. Apple Pay/Google Pay hand over network tokens, so even a merchant-
        token leak exposes nothing. Crypto payments hash the watch-only address chain. Because no
        cardholder data exists in Slix systems, the card data breach surface is architecturally
        zero.
      </p>
    ),
  },
  {
    id: "rights",
    heading: "6. Your rights — GDPR (EU/UK), CCPA (California) & APPI (Japan)",
    body: (
      <ul>
        <li>
          <strong>Access / copy / portability:</strong> email the DPO for an export of every field
          we hold, within 30 days (usually under 5).
        </li>
        <li>
          <strong>Rectification:</strong> fix order-notes and account email instantly in
          order-lookup history.
        </li>
        <li>
          <strong>Erasure:</strong> on request, order records are pseudonymized to &quot;erased-XXXX&quot;
          while AML retention windows (section 7) complete; contact data expires first.
        </li>
        <li>
          <strong>Objection/opt-out:</strong> analytics and marketing opt-outs take effect on the
          next page load.
        </li>
        <li>
          <strong>CCPA (California residents):</strong> statutory rights to know, delete and opt out
          of any &quot;sale&quot; or &quot;sharing&quot; — Slix makes none, so there is no sale to opt out of.
        </li>
        <li>
          <strong>APPI (Japan):</strong> personal data is handled under a published purpose
          statement; complaints may be filed against Slix Technologies FZ-LLC directly, and
          cross-border transfer safeguards are documented to the PPC where required.
        </li>
      </ul>
    ),
  },
  {
    id: "retention",
    heading: "7. Retention, transfers & breach",
    body: (
      <ul>
        <li>
          Order records + receipts: retained for the statutory AML window (5 years), pseudonymized
          after 12 months of inactivity.
        </li>
        <li>
          Security signals &amp; fingerprints: 13 months, then rotating-deleted.
        </li>
        <li>
          Support tickets: 36 months from closure.
        </li>
        <li>
          Hosting is arranged in the EU and Singapore with SCCs where a service crosses regions; a
          copy of the transfer register is available from the DPO on request.
        </li>
        <li>
          In the event of a personal-data breach, we notify authorities and affected users within
          72 hours, with the scope and a remediation plan.
        </li>
      </ul>
    ),
  },
  {
    id: "dpo",
    heading: "8. Data Protection Officer & children",
    body: (
      <p>
        The DPO can be reached at dpo@slix.example and generally responds within one business day.
        Slix is for ages 18 and older; where an account turns out to belong to a minor, records are
        erased and the order&apos;s contact email is locked until the young person reaches site age. A
        parent who believes a minor shopped at Slix may write to the DPO with proof of custody.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-4 pt-6 md:pt-10">
      <div className="space-y-6">
        <SfPageHero
          eyebrow="Legal"
          tint="sage"
          title="Privacy Policy &amp; cookie disclosure"
          intro="A store where the checkout asks for less than most stores ask to browse. This policy covers GDPR, CCPA and APPI rights, the two cookie classes we actually set, what device fingerprinting does (and never does), and how payment tokenization keeps card data architecturally out of our systems."
        />
        <SfLegalDoc
          updated="October 25, 2026"
          dataset=" · dataset privacy-2026.10 · dpo@slix.example"
          summary={[
            "We process order data, contact data and fraud signals — never game passwords or card numbers.",
            "Cardholder data never touches Slix servers: tokens only, at a PCI DSS Level-1 processor.",
            "Two cookie classes: essential session prefs and cookie-gated analytics. No ad trackers.",
            "Device fingerprinting is a per-transaction risk score, never a cross-site profile.",
            "GDPR, CCPA and APPI rights honored: access, rectification, erasure, opt-out, transfer register.",
            "Breach alert within 72 hours to authorities and affected users, with scope and a plan.",
          ]}
          sections={SECTIONS}
        />
      </div>
    </div>
  );
}
