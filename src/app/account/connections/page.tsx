/* PAGE-064 done — /account/connections (OAuth / social logins) */

import { Check, Globe, X } from "@/components/icon";
import { Badge } from "@/components/ui/badge";
import { Tile } from "@/components/ui/tile";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { AcPageTitle } from "@/components/account/kit";

export const metadata = { title: "Connections" };

const PROVIDERS = [
  { name: "Google", desc: "Sign in with your Google account", connected: "2024-02-11", primary: true },
  { name: "Discord", desc: "Discord Nitro deliveries + community", connected: "2025-08-30", primary: false },
  { name: "Steam", desc: "Gift-card wallet auto-apply", connected: null, primary: false },
  { name: "Apple", desc: "Hide My Email private relay", connected: null, primary: false },
];

export default function ConnectionsPage() {
  const connectedCount = PROVIDERS.filter((p) => p.connected).length;

  return (
    <div>
      <AcPageTitle
        eyebrow="Account"
        title="Connected accounts"
        intro="Link providers for one-click sign-in and delivery perks. At least one login method outside your password is recommended — keeping too many is fine too."
      />

      <p className="tnum mb-4 text-sm text-ink-soft">
        {connectedCount} of {PROVIDERS.length} linked
      </p>

      <ul className="grid gap-3 sm:grid-cols-2">
        {PROVIDERS.map((p) => (
          <Tile
            key={p.name}
            tint={p.connected ? "sage" : "card"}
            className="flex h-full flex-col gap-2 p-5"
            as="li"
          >
            <div className="flex items-start justify-between gap-3">
              <span aria-hidden className="flex size-11 items-center justify-center rounded-tile-md bg-card text-sm font-bold text-ink">
                {p.name.slice(0, 2).toUpperCase()}
              </span>
              {p.connected ? (
                <Badge tone="ok"><Check className="size-3" aria-hidden /> Linked</Badge>
              ) : (
                <Badge tone="neutral"><X className="size-3" aria-hidden /> Not linked</Badge>
              )}
            </div>
            <p className="font-display font-bold text-ink">{p.name}</p>
            <p className="text-sm text-ink-soft">{p.desc}</p>
            {p.connected && (
              <p className="tnum text-2xs text-ink-faint">linked since {p.connected}</p>
            )}
            {p.connected ? (
              <div className="mt-auto flex gap-2 pt-2">
                <Button variant="secondary" size="sm">Manage</Button>
                <Button
                  variant="danger" size="sm"
                  disabled={p.primary}
                  title={p.primary ? "Keep one non-password method before unlinking your only provider" : undefined}
                >
                  Unlink
                </Button>
              </div>
            ) : (
              <Button variant="secondary" size="sm" className="mt-auto w-fit">Connect {p.name}</Button>
            )}
          </Tile>
        ))}
      </ul>

      <EmptyState
        icon={<Globe className="size-6" />}
        title="No revoked logins"
        body="Provider sign-in attempts that failed are logged for 30 days in the security center."
        action={<Button variant="secondary" size="sm">View login history</Button>}
      />
    </div>
  );
}
