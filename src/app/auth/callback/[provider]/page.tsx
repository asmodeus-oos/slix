/* PAGE-052 done — /auth/callback/[provider] */

import { Suspense } from "react";
import Link from "next/link";
import { Tile } from "@/components/ui/tile";
import { AuthShellLayout, bentoDelay } from "@/components/auth/auth-shell";
import { AuAuthHeading } from "@/components/auth/auth-heading";
import { AuAlert } from "@/components/auth/alert";
import { AuSkeletonPane } from "@/components/auth/auth-skeleton";
import { AuCallbackResolver } from "./resolve-demo";

export const metadata = {
  title: "Sign-in redirect",
  description: "Finishing a social sign-in — state validation and redirect resolver.",
};

const PROVIDER_NAMES: Record<string, string> = {
  google: "Google",
  apple: "Apple",
  x: "X",
  discord: "Discord",
  steam: "Steam",
};

/* Gate: params carry the provider, searchParams carry exchange status and
   the deep-link `intent` a user was heading toward. Everything dynamic
   lives here so the shell can stream first (Cache Components rules).     */
async function CallbackGate({
  params,
  searchParams,
}: {
  params: Promise<{ provider: string }>;
  searchParams: Promise<{ status?: string; intent?: string }>;
}) {
  const { provider } = await params;
  const { status, intent } = await searchParams;

  const name = PROVIDER_NAMES[provider ?? ""] ?? null;

  if (!name) {
    return (
      <div className="space-y-4">
        <AuAlert tone="danger" title="Unknown sign-in provider">
          {`/auth/callback${typeof provider === "string" ? `/${provider}` : ""} is not a configured OAuth route. Known providers here: Google, Apple, X, Discord and Steam. Anything else never leaves this page — no token exchange is attempted.`}
        </AuAlert>
      </div>
    );
  }

  if (status === "fail") {
    return (
      <div className="space-y-4">
        <AuAlert tone="danger" title={`${name} sign-in failed`}>
          {`${name} cancelled or refused the handshake — state token expired or the session was closed mid-redirect. Nothing was exchanged, so nothing is half-authorized; just try again.`}
        </AuAlert>
        <p className="text-sm text-ink-soft">
          <a
            href={`/auth/callback/${provider}${intent ? `?intent=${encodeURIComponent(intent)}` : ""}`}
            className="font-semibold text-accent"
          >
            Retry the {name} redirect
          </a>
        </p>
      </div>
    );
  }

  /* status absent → the loading-and-resolve demo variant */
  return <AuCallbackResolver provider={name} intent={intent} />;
}

export default function OAuthCallbackPage({
  params,
  searchParams,
}: {
  params: Promise<{ provider: string }>;
  searchParams: Promise<{ status?: string; intent?: string }>;
}) {
  return (
    <AuthShellLayout className="max-w-6xl">
      <div className="grid gap-3 md:grid-cols-12 md:gap-4">
        <Tile
          tint="card"
          className="bento-in col-span-12 p-6 md:col-span-7 md:p-8"
          style={bentoDelay(0)}
        >
          <AuAuthHeading
            eyebrow="Signing you in"
            title="Finishing the redirect"
            sub="The provider sent you back with a signed handshake. Slix validates the state token, swaps it for an account session and continues on your way."
          />
          <div className="mt-8">
            <Suspense fallback={<AuSkeletonPane className="max-w-sm" />}>
              <CallbackGate params={params} searchParams={searchParams} />
            </Suspense>
          </div>
        </Tile>

        <div className="col-span-12 flex flex-col gap-3 md:col-span-5">
          <Tile tint="sky" className="bento-in h-full p-6 md:p-7" style={bentoDelay(1)}>
            <p className="text-2xs font-semibold tracking-widest text-ink-faint uppercase">
              Under the hood
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-ink">
              The state check happens first
            </h2>
            <ul className="mt-4 space-y-3.5 text-sm leading-relaxed text-ink-soft">
              <li className="flex gap-3">
                <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-pill bg-accent" />
                {"This page only reports what the exchange returned — no code sits in the URL for anyone to replay."}
              </li>
              <li className="flex gap-3">
                <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-pill bg-accent" />
                {"The state token was minted at the redirect start; wrong or stale states fail loudly, paying CSRF defense."}
              </li>
              <li className="flex gap-3">
                <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-pill bg-accent" />
                {"Existing-password accounts link through — an email match asks before merging wallets and orders."}
              </li>
            </ul>
          </Tile>

          <Tile tint="card-muted" className="bento-in p-5" style={bentoDelay(2)}>
            <p className="mb-2 text-2xs font-semibold tracking-widest text-ink-faint uppercase">
              Demo states
            </p>
            <ul className="space-y-1.5 text-xs text-ink-soft">
              <li>
                <Link href="/auth/callback/google" className="tnum font-semibold text-accent">
                  /auth/callback/google
                </Link>{" — resolve to success"}
              </li>
              <li>
                <Link href="/auth/callback/steam?status=fail" className="tnum font-semibold text-accent">
                  /auth/callback/steam?status=fail
                </Link>{" — failed handshake"}
              </li>
              <li>
                <Link href="/auth/callback/google?intent=/cart" className="tnum font-semibold text-accent">
                  ?intent=/cart
                </Link>{" — deep-link continues to a page"}
              </li>
              <li>
                <Link href="/auth/callback/unknown" className="tnum font-semibold text-accent">
                  /auth/callback/unknown
                </Link>{" — unknown provider (hard-gated)"}
              </li>
            </ul>
          </Tile>
        </div>
      </div>
    </AuthShellLayout>
  );
}
