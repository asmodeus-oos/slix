/* PAGE-047 done — /auth/reset-password */

import { Suspense } from "react";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { Tile } from "@/components/ui/tile";
import { AuthShellLayout, bentoDelay } from "@/components/auth/auth-shell";
import { AuAuthHeading } from "@/components/auth/auth-heading";
import { AuAlert } from "@/components/auth/alert";
import { AuSkeletonPane } from "@/components/auth/auth-skeleton";
import { AuResetForm } from "./reset-form";

export const metadata = {
  title: "Reset password",
  description:
    "Set a new password with a signed reset token — optionally revoking every other active session.",
};

/* Gate: a `?token=` query param is mandatory. Any well-formed token is
   accepted as "valid" for the demo, except the demo-expired marker.
   Missing / unknown tokens land on the generic invalid state.           */
async function ResetGate(Props: PageProps<"/auth/reset-password">) {
  const { token } = await Props.searchParams;

  if (typeof token !== "string" || token.length < 8) {
    return (
      <div className="space-y-4">
        <AuAlert tone="danger" title="Reset link invalid">
          {"This reset link is missing its token, already used, or malformed — no password can be changed through it. Opening the message fresh from your inbox, or requesting a new link, is the only way in."}
        </AuAlert>
        <ButtonLink href="/auth/forgot-password" variant="secondary" size="sm">
          Request a new reset link
        </ButtonLink>
      </div>
    );
  }

  if (token === "demo-expired") {
    return (
      <div className="space-y-4">
        <AuAlert tone="warn" title="This reset link expired">
          {"Reset tokens live for 15 minutes — this one is past that. Nothing was changed on the account; request a fresh link and set your new password in one go."}
        </AuAlert>
        <ButtonLink href="/auth/forgot-password" variant="secondary" size="sm">
          Request a new reset link
        </ButtonLink>
      </div>
    );
  }

  return <AuResetForm />;
}

export default function ResetPasswordPage(Props: PageProps<"/auth/reset-password">) {
  return (
    <AuthShellLayout>
      <div className="grid gap-3 md:grid-cols-12 md:gap-4">
        <Tile
          tint="card"
          className="bento-in col-span-12 p-6 md:col-span-7 md:p-8"
          style={bentoDelay(0)}
        >
          <AuAuthHeading
            eyebrow="Password recovery"
            title="Set a new password"
            sub="Your reset token is validated before this form unlocks. Choose something strong — the meter gives live feedback."
          />
          <div className="mt-8 max-w-md">
            <Suspense fallback={<AuSkeletonPane className="max-w-sm" />}>
              <ResetGate {...Props} />
            </Suspense>
          </div>
        </Tile>

        <div className="col-span-12 flex flex-col gap-3 md:col-span-5">
          <Tile tint="sky" className="bento-in p-6 md:p-7" style={bentoDelay(1)}>
            <p className="text-2xs font-semibold tracking-widest text-ink-faint uppercase">
              While you are here
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-ink">
              One checkbox signs everything else out
            </h2>
            <ul className="mt-4 space-y-3.5 text-sm leading-relaxed text-ink-soft">
              <li className="flex gap-3">
                <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-pill bg-accent" />
                {"Revoke all other active sessions — the default. Any browser, tablet or phone still signed in stops working within a minute."}
              </li>
              <li className="flex gap-3">
                <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-pill bg-accent" />
                {"Reset tokens are one-shot. Submitting this form burns the link in your inbox — it cannot be reused, replayed or shared."}
              </li>
              <li className="flex gap-3">
                <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-pill bg-accent" />
                {"New password requirements: 8+ characters with at least one letter and one number. Symbols and mixed case push strength to Strong."}
              </li>
            </ul>
          </Tile>

          <Tile tint="card-muted" className="bento-in p-5" style={bentoDelay(2)}>
            <p className="mb-2 text-2xs font-semibold tracking-widest text-ink-faint uppercase">
              Demo states
            </p>
            <ul className="space-y-1.5 text-xs text-ink-soft">
              <li>
                <Link href="/auth/reset-password?token=demo-valid" className="tnum font-semibold text-accent">
                  ?token=demo-valid
                </Link>{" — full reset form"}
              </li>
              <li>
                <Link href="/auth/reset-password?token=demo-expired" className="tnum font-semibold text-accent">
                  ?token=demo-expired
                </Link>{" — expired signature"}
              </li>
              <li>
                <Link href="/auth/reset-password" className="tnum font-semibold text-accent">
                  no token
                </Link>{" — generic invalid state"}
              </li>
            </ul>
          </Tile>
        </div>
      </div>
    </AuthShellLayout>
  );
}
