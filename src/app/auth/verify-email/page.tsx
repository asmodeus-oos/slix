/* PAGE-045 done — /auth/verify-email */

import { Suspense } from "react";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { Tile } from "@/components/ui/tile";
import { AuthShellLayout, bentoDelay } from "@/components/auth/auth-shell";
import { AuAuthHeading } from "@/components/auth/auth-heading";
import { AuAlert } from "@/components/auth/alert";
import { AuSkeletonPane } from "@/components/auth/auth-skeleton";
import { AuVerifyPanel } from "./verify-panel";

export const metadata = {
  title: "Verify email",
  description: "Confirm your email with a 6-digit code or a signed link.",
};

/* Gate: `?token=` drives three demo variants — demo-valid, demo-expired,
   demo-invalid (or any other value). No token shows the 6-digit panel.     */
async function VerifyGate(Props: PageProps<"/auth/verify-email">) {
  const { token } = await Props.searchParams;

  if (typeof token === "string" && token.length > 0) {
    if (token === "demo-valid") {
      return (
        <div className="space-y-4">
          <AuAlert tone="ok" title="Signed link already accepted">
            {"Email ownership was confirmed for this session — no further action needed. Codes and links are one-shot, so reusing it will not replay."}
          </AuAlert>
          <ButtonLink href="/account/security/2fa/setup" size="sm">
            Continue: set up 2FA
          </ButtonLink>
        </div>
      );
    }
    if (token === "demo-expired") {
      return (
        <div className="space-y-4">
          <AuAlert tone="warn" title="Signed link expired">
            {"Email links carry a 24-hour signature. Grab a fresh code below — codes are shorter-lived and less fragile than links."}
          </AuAlert>
          <p className="text-2xs text-ink-faint">
            Return to the plain verification page to request a new code.
          </p>
        </div>
      );
    }
    /* demo-invalid and anything else unknown */
    return (
      <div className="space-y-4">
        <AuAlert tone="danger" title="Link not recognized">
          {"This signed link is unknown, already used or malformed. Requesting a new one is the only path — links never confirm account existence."}
        </AuAlert>
        <ButtonLink href="/auth/verify-email" variant="secondary" size="sm">
          Back to code entry
        </ButtonLink>
      </div>
    );
  }

  return <AuVerifyPanel />;
}

export default function VerifyEmailPage(Props: PageProps<"/auth/verify-email">) {
  return (
    <AuthShellLayout>
      <div className="grid gap-3 md:grid-cols-12 md:gap-4">
        <Tile
          tint="card"
          className="bento-in col-span-12 p-6 md:col-span-7 md:p-8"
          style={bentoDelay(0)}
        >
          <AuAuthHeading
            eyebrow="Account security"
            title="Verify your email"
            sub="Use the 6-digit code or the signed link from the message in your inbox."
          />
          <div className="mt-8">
            <Suspense fallback={<AuSkeletonPane className="max-w-sm" />}>
              <VerifyGate {...Props} />
            </Suspense>
          </div>
        </Tile>

        <div className="col-span-12 flex flex-col gap-3 md:col-span-5">
          <Tile tint="sky" className="bento-in p-6" style={bentoDelay(1)}>
            <h2 className="font-display text-xl font-bold text-ink">Why codes beat bare links</h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-ink-soft">
              <li className="flex gap-3">
                <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-pill bg-accent" />
                {"Link previews in chat apps and scanners leak tokens; 6-digit codes cannot be previewed away."}
              </li>
              <li className="flex gap-3">
                <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-pill bg-accent" />
                {"Codes expire after 10 minutes and rotate on every resend — old ones are worthless instantly."}
              </li>
              <li className="flex gap-3">
                <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-pill bg-accent" />
                {"Sends are capped at 3 per hour. Anti-enumeration: replies never reveal whether an address is registered."}
              </li>
            </ul>
          </Tile>

          <Tile tint="card-muted" className="bento-in p-5" style={bentoDelay(2)}>
            <p className="mb-2 text-2xs font-semibold tracking-widest text-ink-faint uppercase">
              Demo states
            </p>
            <ul className="space-y-1.5 text-xs text-ink-soft">
              <li>
                <Link href="/auth/verify-email?token=demo-valid" className="tnum font-semibold text-accent">
                  ?token=demo-valid
                </Link>{" — accepted link"}
              </li>
              <li>
                <Link href="/auth/verify-email?token=demo-expired" className="tnum font-semibold text-accent">
                  ?token=demo-expired
                </Link>{" — expired signature"}
              </li>
              <li>
                <Link href="/auth/verify-email?token=demo-invalid" className="tnum font-semibold text-accent">
                  ?token=demo-invalid
                </Link>{" — unknown token"}
              </li>
            </ul>
          </Tile>
        </div>
      </div>
    </AuthShellLayout>
  );
}
