import { Tile } from "@/components/ui/tile";
import { ShieldCheck } from "@/components/icon";

/* AuTrustPanel — right-hand "why this is safe" shield-checklist bento tile
   shared by every auth / account-security page.                            */

export type TrustItem = { t: string; x: string };

const DEFAULT_ITEMS: TrustItem[] = [
  {
    t: "Argon2id password hashing",
    x: "Passwords are stretched with memory-hard hashing — never stored or compared in plain form.",
  },
  {
    t: "Rate-limited + CAPTCHA'd",
    x: "Missed attempts hit a cooldown; repeated failures meet a Cloudflare Turnstile challenge.",
  },
  {
    t: "Passkey-ready sign-in",
    x: "Touch ID, Face ID and Windows Hello give you phishing-resistant one-tap login.",
  },
  {
    t: "Fraud-watched 24/7",
    x: "Order flow, IP velocity and device fingerprints are scored in real time.",
  },
];

export function AuTrustPanel({
  eyebrow = "Security first",
  title = "How Slix protects this flow",
  badge = "Encryption in transit and at rest",
  items = DEFAULT_ITEMS,
}: {
  eyebrow?: string;
  title?: string;
  badge?: string;
  items?: TrustItem[];
}) {
  return (
    <Tile tint="sky" className="h-full p-6 md:p-7">
      <span className="mb-4 inline-flex items-center gap-1.5 rounded-pill bg-card px-2.5 py-1 text-xs font-semibold text-accent">
        <ShieldCheck className="size-3.5" aria-hidden />
        {badge}
      </span>
      <p className="text-2xs font-semibold tracking-widest text-ink-faint uppercase">{eyebrow}</p>
      <h2 className="mt-1 font-display text-xl font-bold text-ink">{title}</h2>
      <ul className="mt-4 space-y-3.5">
        {items.map((it) => (
          <li key={it.t} className="flex gap-3">
            <span aria-hidden className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-tile-md bg-card">
              <ShieldCheck className="size-4 text-ok" />
            </span>
            <div>
              <p className="text-sm font-semibold text-ink">{it.t}</p>
              <p className="mt-0.5 text-2xs leading-relaxed text-ink-soft">{it.x}</p>
            </div>
          </li>
        ))}
      </ul>
    </Tile>
  );
}
