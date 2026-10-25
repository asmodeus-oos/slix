import Link from "next/link";
import { Zap, Shield, Clock, Chat } from "@/components/icon";

const GROUPS: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: "Catalog",
    links: [
      { href: "/shop", label: "Shop all" },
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
    <footer className="mt-16 w-full px-3 pb-6 sm:px-6 lg:px-8 xl:px-10 sm:pb-8">
      {/* Full-screen Deep Inky Organic Bento Card matching KVIST */}
      <div className="w-full rounded-[28px] bg-ink px-6 py-12 text-canvas sm:rounded-[36px] sm:px-12 sm:pt-14 shadow-lift">
        <div className="grid gap-10 md:grid-cols-[1.3fr_2fr] md:gap-14">
          {/* Brand & Vision Column */}
          <div>
            <Link href="/" className="inline-flex cursor-pointer items-center gap-2 font-display text-[24px] font-bold tracking-tight text-canvas" aria-label="Slix home">
              <span className="grid size-8 place-items-center rounded-full bg-canvas text-ink">
                <Zap className="size-4" aria-hidden />
              </span>
              <span>Slix</span>
            </Link>
            <p className="mt-4 max-w-sm font-display text-2xl font-semibold leading-snug tracking-tight text-canvas/90 sm:text-3xl">
              Calm gaming top-ups. Instant digital currency.
            </p>
            <p className="mt-3 max-w-sm text-[14px] leading-relaxed text-canvas/70">
              Official-source top-ups for PUBG, Free Fire, COD, Genshin, Roblox, Steam and TikTok — verified in 60 seconds with escrow-grade cryptographic tracking.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-canvas/10 px-3 py-1 font-mono text-[11px] text-canvas/90">
                <Shield className="size-3 text-ok" aria-hidden /> PCI-DSS 4.0
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-canvas/10 px-3 py-1 font-mono text-[11px] text-canvas/90">
                <Clock className="size-3 text-ok" aria-hidden /> &lt;60s SLA
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-canvas/10 px-3 py-1 font-mono text-[11px] text-canvas/90">
                <Chat className="size-3 text-ok" aria-hidden /> 24/7 Ops
              </span>
            </div>
          </div>

          {/* Navigation Links Grid */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {GROUPS.map((g) => (
              <nav key={g.title} aria-label={g.title}>
                <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-canvas/50">
                  {g.title}
                </h3>
                <ul className="mt-3 space-y-2">
                  {g.links.map((l) => (
                    <li key={l.href + l.label}>
                      <Link
                        href={l.href}
                        className="inline-block text-[14px] text-canvas/80 transition-colors hover:text-canvas hover:translate-x-0.5 duration-150"
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        {/* KVIST Giant Architectural Monogram Watermark */}
        <div className="mt-12 select-none overflow-hidden text-center font-display text-[clamp(4.5rem,18vw,16rem)] font-black leading-none tracking-[-0.06em] text-canvas/[0.05]" aria-hidden>
          SLIX
        </div>

        {/* Bottom Bar with Real-time Status Pulse */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-canvas/15 pt-8 text-[12px] text-canvas/60 sm:flex-row">
          <div className="flex items-center gap-2">
            <span className="relative grid size-2 place-items-center">
              <span className="absolute size-2 animate-ping rounded-full bg-ok/70" />
              <span className="size-2 rounded-full bg-ok" />
            </span>
            <span className="font-mono text-[11px] uppercase tracking-wider text-canvas/80">
              All systems operational · 99.7% automated
            </span>
          </div>
          <p>© 2026 Slix Technologies FZ-LLC. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
