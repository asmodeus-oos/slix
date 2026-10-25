import Link from "next/link";
import { Zap, Shield, Clock, Chat } from "@/components/icon";

const GROUPS: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: "Top-ups",
    links: [
      { href: "/games", label: "All games" },
      { href: "/gift-cards", label: "Gift cards" },
      { href: "/streaming-apps", label: "Streaming & apps" },
      { href: "/deals", label: "Today's deals" },
      { href: "/bundles", label: "Bundles" },
    ],
  },
  {
    title: "Support",
    links: [
      { href: "/support", label: "Help center" },
      { href: "/support/new-ticket", label: "Open a ticket" },
      { href: "/support/order-lookup", label: "Find my order" },
      { href: "/status", label: "System status" },
      { href: "/authenticity", label: "Official source check" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/reviews", label: "Reviews" },
      { href: "/blog", label: "Blog" },
      { href: "/how-it-works", label: "How it works" },
      { href: "/payment-methods", label: "Payment methods" },
      { href: "/region-selector", label: "Region selector" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/terms", label: "Terms of service" },
      { href: "/privacy", label: "Privacy policy" },
      { href: "/refund-policy", label: "Refund policy" },
      { href: "/aml-policy", label: "AML policy" },
    ],
  },
];

export function StoreFooter() {
  return (
    <footer className="mt-16 border-t border-line">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-10 md:grid-cols-[1.2fr_repeat(4,1fr)]">
          <div>
            <Link href="/" className="flex cursor-pointer items-center gap-2" aria-label="Slix home">
              <span className="flex size-8 items-center justify-center rounded-tile-md bg-ink text-canvas">
                <Zap className="size-4" aria-hidden />
              </span>
              <span className="font-display text-lg font-bold tracking-tight">Slix</span>
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink-soft">
              Official-source game currency, gift cards and credits — delivered in under a minute,
              backed by escrow-grade order tracking.
            </p>
            <ul className="mt-4 flex flex-wrap items-center gap-2 text-2xs text-ink-faint">
              <li className="flex items-center gap-1.5 rounded-pill bg-card px-3 py-2">
                <Shield className="size-3.5 text-ok" aria-hidden /> PCI-DSS payments
              </li>
              <li className="flex items-center gap-1.5 rounded-pill bg-card px-3 py-2">
                <Clock className="size-3.5 text-ok" aria-hidden /> 60s delivery
              </li>
              <li className="flex items-center gap-1.5 rounded-pill bg-card px-3 py-2">
                <Chat className="size-3.5 text-ok" aria-hidden /> 24/7 chat
              </li>
            </ul>
          </div>

          {GROUPS.map((g) => (
            <nav key={g.title} aria-label={g.title}>
              <h2 className="mb-3 text-2xs font-semibold tracking-widest text-ink-faint uppercase">
                {g.title}
              </h2>
              <ul className="space-y-2">
                {g.links.map((l) => (
                  <li key={l.href + l.label}>
                    <Link href={l.href} className="cursor-pointer text-sm text-ink-soft hover:text-ink">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-line pt-6 text-2xs text-ink-faint sm:flex-row">
          <p>© 2026 Slix Technologies FZ-LLC. Not affiliated with any game publisher.</p>
          <p className="tnum">Visa · Mastercard · Apple Pay · PayPal · Crypto · Wallet</p>
        </div>
      </div>
    </footer>
  );
}
