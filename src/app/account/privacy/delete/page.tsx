/* PAGE-071 done — /account/privacy/delete (account closure / right-to-be-forgotten) */

import { ShieldCheck } from "@/components/icon";
import { ButtonLink } from "@/components/ui/button";
import { Tile } from "@/components/ui/tile";
import { AcPageTitle } from "@/components/account/kit";
import { AcDeleteFlow } from "@/components/account/delete-flow";

export const metadata = { title: "Close account" };

export default function PrivacyDeletePage() {
  return (
    <div className="grid gap-3 md:grid-cols-12 md:gap-4">
      <div className="md:col-span-12">
        <AcPageTitle
          eyebrow="Privacy"
          title="Close account"
          intro="Permanent deactivation and anonymization. Read the consequences carefully — after the 30-day security period this is irreversible."
        />
      </div>

      {/* Recommendation strip */}
      <div className="md:col-span-12">
        <Tile tint="sage" className="flex flex-wrap items-center gap-4 p-5">
          <span aria-hidden className="flex size-11 shrink-0 items-center justify-center rounded-tile-md bg-card">
            <ShieldCheck className="size-5 text-ok" />
          </span>
          <p className="min-w-0 flex-1 text-sm text-ink-soft">
            Taking a break instead? You can <span className="font-semibold text-ink">deactivate for 90 days</span> without losing
            balance or history — closure is only for goodbye.
          </p>
          <ButtonLink href="/account/privacy/export" variant="secondary" size="sm">
            Export my data first
          </ButtonLink>
        </Tile>
      </div>

      {/* Danger zone */}
      <Tile tint="blush" className="p-6 md:col-span-9">
        <h2 className="font-display text-lg font-bold text-ink">What closing your account does</h2>
        <div className="mt-4">
          <AcDeleteFlow />
        </div>
      </Tile>

      {/* Grace period explainer */}
      <Tile tint="sand" className="p-6 md:col-span-3">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
          <ShieldCheck className="size-4 text-ok" aria-hidden /> 30-day grace
        </h2>
        <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink-soft">
          <li>Change of mind: sign back in during the grace window and the request is voided.</li>
          <li>Anonymization: profile, identifiers and contact data destroyed; pseudonymous order records kept for finance law (7 years).</li>
          <li>Certified under GDPR Art. 17 — right to be forgotten.</li>
        </ul>
      </Tile>
    </div>
  );
}
