/* / — Full KVIST Scandinavian Storefront matching demo.codeandchill.store/kvist/ */

import Link from "next/link";
import { Zap, Shield, ArrowRight, ShieldCheck, Clock, Chat, GiftCard, Star, Flame, Truck } from "@/components/icon";
import { GAMES, GIFT_CARDS, STREAMING_APPS, type CatalogItem } from "@/lib/catalog";
import { KvistFavourites, KvistNewsletter } from "@/components/home/kvist-storefront-client";

export const metadata = {
  title: "Slix — Calm gaming credits for real players",
  description: "Official-source top-ups for PUBG, Free Fire, COD, Genshin, Roblox, and gift cards. Delivered in under 60 seconds with escrow-grade cryptographic tracking.",
};

const MARQUEE_ITEMS = [
  "Instant delivery in 60s",
  "100% official sources",
  "Escrow protected",
  "40+ payment gateways",
  "No passwords required",
  "24/7 human ops",
  "Zero-glitch warranty",
];

const CATEGORIES = [
  {
    id: "battle-royale",
    name: "Battle Royale",
    count: "4 titles",
    tint: "bg-[#F7F6F2] dark:bg-[#1A1A18] border-[#E8E6DF] dark:border-[#2C2A24]",
    href: "/category/battle-royale",
    featured: true,
    tag: "PUBG · Free Fire · COD Mobile",
  },
  {
    id: "moba",
    name: "MOBA & Tactical",
    count: "3 titles",
    tint: "bg-[#E3EFFB] dark:bg-[#142334] border-[#B2D3F5]/60 dark:border-[#1F3954]/60",
    href: "/category/moba",
    tag: "Mobile Legends · Valorant",
  },
  {
    id: "gift-card",
    name: "Gift Cards",
    count: "6 brands",
    tint: "bg-[#FEF5D9] dark:bg-[#2C2410] border-[#FBE599]/60 dark:border-[#483B18]/60",
    href: "/gift-cards",
    tag: "Steam · Apple · Google Play",
  },
  {
    id: "rpg",
    name: "RPG & Shooters",
    count: "4 titles",
    tint: "bg-[#FBE8E5] dark:bg-[#2C1816] border-[#F2C5BD]/60 dark:border-[#4A2622]/60",
    href: "/category/rpg",
    tag: "Genshin Impact · Honkai",
  },
  {
    id: "social",
    name: "Streaming & Apps",
    count: "4 services",
    tint: "bg-[#E6F3E6] dark:bg-[#152718] border-[#B9E0BA]/60 dark:border-[#244228]/60",
    href: "/streaming-apps",
    tag: "TikTok Coins · Discord Nitro",
  },
];

const PROMISES = [
  {
    value: "24",
    suffix: "s",
    title: "Median dispatch",
    text: "In-stock top-ups land in your player account within seconds.",
    tint: "bg-[#E3EFFB] dark:bg-[#142334] border-[#B2D3F5]/60 dark:border-[#1F3954]/60",
    icon: <Clock className="size-5 text-accent" />,
  },
  {
    value: "100",
    suffix: "%",
    title: "Official source",
    text: "Direct integration with licensed publisher routes. Zero gray market.",
    tint: "bg-[#FBE8E5] dark:bg-[#2C1816] border-[#F2C5BD]/60 dark:border-[#4A2622]/60",
    icon: <ShieldCheck className="size-5 text-ok" />,
  },
  {
    value: "0",
    suffix: " risk",
    title: "Escrow guarantee",
    text: "Automatic refund or code re-dispatch if carrier times out.",
    tint: "bg-[#FEF5D9] dark:bg-[#2C2410] border-[#FBE599]/60 dark:border-[#483B18]/60",
    icon: <Shield className="size-5 text-warn" />,
  },
  {
    value: "24/7",
    suffix: "",
    title: "Human support",
    text: "Real gaming support engineers on live chat, every hour of the day.",
    tint: "bg-[#E6F3E6] dark:bg-[#152718] border-[#B9E0BA]/60 dark:border-[#244228]/60",
    icon: <Chat className="size-5 text-ok" />,
  },
];

const REVIEWS = [
  {
    name: "Tarik Al-Mansoor",
    game: "PUBG Mobile · 1,800 UC",
    text: "Received the UC while I was literally still in the lobby queue. Did not need to log into any third-party app or share credentials. Flawless.",
    avatar: "T",
  },
  {
    name: "Sophie Chen",
    game: "Genshin Impact · 3,280 Crystals",
    text: "Cheapest crystals I could find anywhere, and customer support answered my question about UID region within 45 seconds on chat.",
    avatar: "S",
  },
  {
    name: "Kasper Lindqvist",
    game: "Steam Wallet · $50 code",
    text: "Code was revealed instantly with clean copy-paste and zero captcha hassle. Used it right away on the Steam Summer Sale.",
    avatar: "K",
  },
];

export default function HomePage() {
  const allForShowcase: CatalogItem[] = [...GAMES, ...GIFT_CARDS, ...STREAMING_APPS];
  const productsForTabs = allForShowcase.map((p) => ({
    id: p.slug,
    name: p.name,
    category: p.category,
    currency: p.currency,
    priceCents: Math.min(...p.denominations.map((d) => d.priceCents)),
    rating: p.rating,
    deliverySeconds: p.deliverySeconds,
    tint: p.tint,
    href: p.category === "gift-card" ? `/gift-cards/${p.slug}` : `/topup/${p.slug}`,
  }));

  return (
    <div className="w-full">
      {/* ── Section 1: Hero Bento Section (Matching KVIST Bs) ─────────────── */}
      <section className="px-3 pt-3 sm:px-6 sm:pt-6 lg:px-8 xl:px-10 2xl:px-12">
        <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:min-h-[660px] lg:grid-cols-12 lg:grid-rows-6">
          {/* Hero Tile 1: Main Editorial Manifesto (7 cols, 4 rows) */}
          <div className="tile relative flex flex-col justify-between overflow-hidden p-6 sm:col-span-2 sm:p-10 lg:col-span-7 lg:row-span-4 rounded-[28px]">
            {/* Top status indicator */}
            <div className="inline-flex w-fit items-center gap-2 rounded-full bg-canvas py-1.5 pl-2.5 pr-4 text-[12px] font-medium border border-line/60 sm:text-[13px]">
              <span className="relative grid size-2.5 place-items-center">
                <span className="absolute size-2.5 animate-ping rounded-full bg-ok/70" />
                <span className="size-2 rounded-full bg-ok" />
              </span>
              <span className="text-ink">All systems delivering · &lt;25s median top-up</span>
            </div>

            {/* Display Headline */}
            <div className="mt-5 sm:mt-8">
              <h1 className="font-display text-[2.6rem] font-bold leading-[1.08] tracking-tight text-ink sm:text-[clamp(3.2rem,5.5vw,5.5rem)]">
                Calm gaming credits. Delivered instantly.
              </h1>
              <p className="mt-4 max-w-[42ch] text-[15px] leading-relaxed text-ink-soft sm:text-[16px]">
                Official-source top-ups for PUBG, Free Fire, COD, Genshin, Roblox and Steam. No passwords, no logins, delivered before your next lobby starts.
              </p>

              {/* Action Buttons */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href="/games"
                  className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-ink px-6 text-[15px] font-medium text-canvas transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-ink/85 active:scale-[0.98]"
                >
                  <span>Shop the edit</span>
                  <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
                </Link>
                <Link
                  href="/gift-cards"
                  className="inline-flex h-12 items-center justify-center rounded-full border border-line/80 bg-card px-6 text-[15px] font-medium text-ink shadow-tile transition-all duration-300 hover:bg-canvas active:scale-[0.98]"
                >
                  Explore gift cards
                </Link>
              </div>
            </div>

            {/* Social Proof Footer */}
            <div className="mt-8 flex items-center gap-3 border-t border-line/60 pt-5 sm:mt-10">
              <div className="flex -space-x-2.5">
                {["A", "K", "S"].map((initial, i) => (
                  <span
                    key={initial + i}
                    className="grid size-10 place-items-center rounded-full bg-ink text-canvas font-display text-[13px] font-bold ring-[3px] ring-card shadow-sm"
                  >
                    {initial}
                  </span>
                ))}
              </div>
              <div className="text-[13px] leading-tight">
                <p className="flex items-center gap-1 font-semibold text-ink">
                  <Star className="size-3.5 fill-ink text-ink" aria-hidden /> 4.9 average rating
                </p>
                <p className="text-ink-soft">from 14,280 verified gamer orders</p>
              </div>
            </div>
          </div>

          {/* Hero Tile 2: Bestseller Product Feature (5 cols, 6 rows) */}
          <div className="relative min-h-[440px] overflow-hidden rounded-[28px] bg-[#E6F3E6] dark:bg-[#152718] border border-[#B9E0BA]/60 dark:border-[#244228]/60 sm:col-span-2 sm:min-h-[560px] lg:col-span-5 lg:row-span-6 lg:min-h-0 p-6 sm:p-8 flex flex-col justify-between shadow-tile">
            {/* Header */}
            <div className="relative z-10 flex items-start justify-between">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-soft">
                  Bestseller
                </p>
                <p className="mt-1 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                  PUBG Mobile · 660 UC
                </p>
              </div>
              <span className="rounded-full bg-card/80 px-3 py-1 font-mono text-[11px] font-semibold text-ink backdrop-blur-xs">
                HOT LOT
              </span>
            </div>

            {/* Centered Graphic Emblem */}
            <div className="relative my-auto flex items-center justify-center py-8">
              <div className="grid size-36 place-items-center rounded-full bg-card/85 text-ink shadow-lift backdrop-blur-md transition-transform duration-700 hover:scale-105">
                <div className="text-center">
                  <Zap className="mx-auto size-10 text-accent" aria-hidden />
                  <span className="font-display text-xl font-black tracking-tight mt-1 block">660 UC</span>
                  <span className="text-[11px] font-mono text-ok font-semibold">+60 Bonus</span>
                </div>
              </div>
            </div>

            {/* Bottom Glassmorphism Quick Card */}
            <div className="relative z-10 flex items-center justify-between rounded-2xl bg-card/90 p-4 shadow-tile backdrop-blur-md border border-line/60">
              <div>
                <p className="text-[12px] font-mono uppercase tracking-wider text-ink-soft">Direct Top-up</p>
                <p className="font-display text-2xl font-bold text-ink">$9.99</p>
              </div>
              <Link
                href="/topup/pubg-mobile"
                className="inline-flex h-10 items-center justify-center rounded-full bg-ink px-4 text-[13px] font-semibold text-canvas transition-colors hover:bg-ink/80"
              >
                Top up now →
              </Link>
            </div>
          </div>

          {/* Hero Tile 3: Flash Lot Bonus (4 cols, 2 rows) */}
          <div className="tile relative flex flex-col justify-between overflow-hidden p-6 sm:min-h-[220px] lg:col-span-4 lg:row-span-2 bg-[#FEF5D9] dark:bg-[#2C2410] border border-[#FBE599]/60 dark:border-[#483B18]/60 rounded-[28px]">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-soft">
                Flash lot
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-warn">
                <Flame className="size-3.5" aria-hidden /> +600 bonus
              </span>
            </div>
            <div>
              <p className="font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
                Genshin 3,280 Crystals
              </p>
              <p className="mt-1 text-[13px] text-ink-soft">
                Cheapest anywhere right now · Instant UID delivery
              </p>
            </div>
            <Link
              href="/topup/genshin-impact"
              className="group inline-flex items-center gap-1 text-[13px] font-semibold text-ink hover:text-accent"
            >
              <span>Claim bonus $49.99</span>
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
          </div>

          {/* Hero Tile 4: Delivery Promise with Moving Highway (3 cols, 2 rows) */}
          <div className="tile relative flex flex-col justify-between gap-4 overflow-hidden p-6 sm:min-h-[220px] lg:col-span-3 lg:row-span-2 rounded-[28px]">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-soft">
                Dispatch SLA
              </p>
              <p className="mt-1 font-display text-2xl font-bold tracking-tight text-ink">
                &lt; 60 seconds
              </p>
              <p className="text-[13px] text-ink-soft">Direct escrow pipeline</p>
            </div>

            {/* Moving Highway Animation */}
            <div className="relative h-7 overflow-hidden rounded-full bg-canvas/80 border border-line/60" aria-hidden>
              <div className="absolute inset-x-0 top-1/2 h-0.5 border-t-2 border-dashed border-line -translate-y-1/2" />
              <div className="absolute inset-y-0 flex items-center animate-[marquee-x_8s_linear_infinite]">
                <span className="grid size-6 place-items-center rounded-full bg-accent text-white shadow-xs">
                  <Truck className="size-3" />
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Section 2: Infinite Marquee Strip (Matching KVIST Ps) ─────────── */}
      <section className="py-7 text-ink sm:py-10 border-y border-line/60 overflow-hidden w-full my-10 sm:my-16 bg-card/40">
        <div className="flex w-max animate-[marquee-x_35s_linear_infinite] motion-reduce:animate-none">
          {[0, 1].map((copyIndex) => (
            <ul key={copyIndex} className="flex shrink-0 items-center gap-8 px-4 sm:gap-12" aria-hidden={copyIndex === 1}>
              {MARQUEE_ITEMS.map((item) => (
                <li key={item + copyIndex} className="flex items-center gap-3 font-display text-[16px] font-semibold tracking-tight text-ink/80 sm:text-[18px]">
                  <span>{item}</span>
                  <span className="size-1.5 rounded-full bg-ink/30" aria-hidden />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </section>

      {/* ── Section 3: Category Bento Grid — "Find your corner" (KVIST qs) ── */}
      <section className="px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 my-10 sm:my-16">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-soft">
              Browse
            </p>
            <h2 className="font-display text-[clamp(2.15rem,4.5vw,4.25rem)] font-bold tracking-tight text-ink mt-2">
              Find your game
            </h2>
          </div>
          <Link
            href="/games"
            className="group inline-flex items-center gap-2 text-[15px] font-medium text-ink hover:text-accent"
          >
            <span>All categories</span>
            <span className="grid size-9 place-items-center rounded-full bg-card shadow-tile border border-line transition-transform duration-300 group-hover:translate-x-1">
              <ArrowRight className="size-4" aria-hidden />
            </span>
          </Link>
        </div>

        {/* Bento Grid: 1 large card + 4 quadrant cards */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:grid-rows-2">
          {CATEGORIES.map((cat, index) => {
            const isLarge = index === 0;
            return (
              <Link
                key={cat.id}
                href={cat.href}
                className={`group relative flex flex-col justify-between overflow-hidden rounded-[28px] border p-5 sm:p-7 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:shadow-lift ${cat.tint} ${
                  isLarge ? "col-span-2 lg:col-span-2 lg:row-span-2 min-h-[300px] lg:min-h-[480px]" : "min-h-[200px]"
                }`}
              >
                {/* Top Row */}
                <div className="relative z-10 flex items-start justify-between gap-2">
                  <div>
                    <h3 className={`font-display font-bold tracking-tight text-ink ${isLarge ? "text-3xl sm:text-5xl" : "text-xl sm:text-2xl"}`}>
                      {cat.name}
                    </h3>
                    <p className="mt-1 text-[13px] font-mono text-ink-soft">{cat.count}</p>
                    <p className="mt-1 text-[12px] text-ink-soft/80">{cat.tag}</p>
                  </div>
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-card/85 shadow-sm border border-line/60 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-rotate-45 group-hover:bg-ink group-hover:text-canvas">
                    <ArrowRight className="size-4" aria-hidden />
                  </span>
                </div>

                {/* Bottom decorative insignia */}
                <div className="mt-auto pt-6 text-right select-none opacity-10 group-hover:opacity-20 transition-opacity">
                  <span className="font-display text-7xl font-black uppercase text-ink">
                    {cat.name.slice(0, 2)}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ── Section 4: Most Loved Tabbed Showcase (Matching KVIST Xs) ─────── */}
      <section className="px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 my-14 sm:my-24">
        <div className="mb-6 sm:mb-8">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-soft">
            Most loved
          </p>
          <h2 className="font-display text-[clamp(2.15rem,4.5vw,4.25rem)] font-bold tracking-tight text-ink mt-2">
            This week’s favourites
          </h2>
        </div>

        <KvistFavourites products={productsForTabs} />
      </section>

      {/* ── Section 5: Our Way / Brand Philosophy Split Tile (KVIST Qs) ───── */}
      <section className="px-3 pt-10 sm:px-6 sm:pt-16 lg:px-8 xl:px-10 2xl:px-12 my-10 sm:my-16">
        <div className="grid gap-4 lg:grid-cols-12">
          {/* Left: Manifesto Quote & Core Metrics */}
          <div className="tile flex flex-col justify-between p-6 sm:p-12 lg:col-span-6 rounded-[28px] border border-line/70">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-soft">
                Our way
              </p>
              <blockquote className="mt-6 font-display text-[clamp(1.75rem,3.2vw,3rem)] font-semibold leading-[1.12] tracking-tight text-ink sm:mt-8">
                “Every top-up is verified by escrow. Paid now, loaded in seconds, zero surprise lockouts. We build for the long game.”
              </blockquote>
            </div>

            {/* 3 Metric columns */}
            <div className="mt-8 grid grid-cols-3 gap-3 border-t border-line/60 pt-6 sm:mt-12 sm:gap-4 sm:pt-8">
              <div>
                <p className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">2.9M+</p>
                <p className="mt-1 text-[13px] text-ink-soft">orders delivered</p>
              </div>
              <div>
                <p className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">99.7%</p>
                <p className="mt-1 text-[13px] text-ink-soft">automated pipeline</p>
              </div>
              <div>
                <p className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">&lt;25s</p>
                <p className="mt-1 text-[13px] text-ink-soft">median delivery</p>
              </div>
            </div>
          </div>

          {/* Right: Rich Showcase Card with Floating Tag */}
          <div className="relative min-h-[420px] overflow-hidden rounded-[28px] lg:col-span-6 lg:min-h-[520px] bg-[#E3EFFB] dark:bg-[#142334] border border-[#B2D3F5]/60 dark:border-[#1F3954]/60 p-6 sm:p-10 flex flex-col justify-between shadow-tile">
            <div>
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-soft">
                Verified Carrier
              </span>
              <h3 className="font-display text-3xl font-bold tracking-tight text-ink mt-2 sm:text-4xl">
                Escrow-sealed delivery
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-ink-soft max-w-md">
                Each voucher lot is pre-scanned and stored in an encrypted vault. The moment your payment settles, the secret is decrypted in an isolated worker and delivered straight to your account.
              </p>
            </div>

            {/* Floating Glassmorphism Tag */}
            <div className="flex items-center justify-between rounded-2xl bg-card/90 p-4 backdrop-blur-md border border-line/60 shadow-lift">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-ink text-canvas font-display font-bold">
                  FF
                </span>
                <div>
                  <p className="text-[14px] font-semibold text-ink">Free Fire · 1,060 Diamonds</p>
                  <p className="text-[12px] text-ink-soft">Trending now · $8.99</p>
                </div>
              </div>
              <Link
                href="/topup/free-fire"
                className="grid size-9 place-items-center rounded-full bg-ink text-canvas transition-transform hover:scale-105"
                aria-label="View Free Fire"
              >
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Section 6: The Promise (4 Nordic Pastel Bento Tiles - KVIST tc) ── */}
      <section className="px-3 pt-14 sm:px-6 sm:pt-24 lg:px-8 xl:px-10 2xl:px-12 my-10 sm:my-16">
        <div className="mb-6 sm:mb-8">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-soft">
            The promise
          </p>
          <h2 className="font-display text-[clamp(2.15rem,4.5vw,4.25rem)] font-bold tracking-tight text-ink mt-2">
            Buy once, deliver calm
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {PROMISES.map((item) => (
            <div
              key={item.title}
              className={`group flex h-full flex-col justify-between gap-5 rounded-[28px] border p-5 sm:min-h-[260px] sm:p-7 shadow-tile transition-all duration-300 hover:-translate-y-1 hover:shadow-lift ${item.tint}`}
            >
              <span className="grid size-11 place-items-center rounded-2xl bg-card shadow-xs">
                {item.icon}
              </span>
              <div>
                <p className="font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
                  {item.value}
                  <span className="text-xl sm:text-2xl font-semibold text-ink-soft">{item.suffix}</span>
                </p>
                <p className="mt-2 text-[15px] font-bold text-ink sm:mt-3">{item.title}</p>
                <p className="mt-1 text-[13px] leading-snug text-ink-soft sm:text-[14px]">
                  {item.text}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Section 7: Player Reviews — "Lived in, loved back" (KVIST rc) ──── */}
      <section className="px-3 pt-14 sm:px-6 sm:pt-24 lg:px-8 xl:px-10 2xl:px-12 my-10 sm:my-16">
        <div className="mb-6 sm:mb-8">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-soft">
            Reviews
          </p>
          <h2 className="font-display text-[clamp(2.15rem,4.5vw,4.25rem)] font-bold tracking-tight text-ink mt-2">
            Lived in, loved back
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {REVIEWS.map((review) => (
            <figure
              key={review.name}
              className="tile flex flex-col justify-between p-6 rounded-[28px] border border-line/70 shadow-tile transition-all duration-300 hover:shadow-lift hover:-translate-y-1"
            >
              <div>
                <div className="flex gap-1" aria-label="5 out of 5 stars">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="size-4 fill-ink text-ink" aria-hidden />
                  ))}
                </div>
                <blockquote className="mt-4 text-[16px] leading-relaxed text-ink sm:text-[17px]">
                  &ldquo;{review.text}&rdquo;
                </blockquote>
              </div>
              <figcaption className="mt-6 flex items-center gap-3 border-t border-line/50 pt-4">
                <span className="grid size-10 place-items-center rounded-full bg-ink text-canvas font-display font-bold">
                  {review.avatar}
                </span>
                <div className="text-[13px]">
                  <p className="font-semibold text-ink">{review.name}</p>
                  <p className="text-ink-soft">{review.game}</p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* ── Section 8: The Letter / Newsletter Bento (KVIST ic) ───────────── */}
      <section className="px-3 py-14 sm:px-6 sm:py-24 lg:px-8 xl:px-10 2xl:px-12">
        <div className="relative grid overflow-hidden rounded-[28px] sm:rounded-[36px] lg:grid-cols-2 shadow-lift">
          {/* Left Inky Card */}
          <div className="relative z-10 bg-ink p-8 text-canvas sm:p-14 flex flex-col justify-between">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-canvas/60">
                The letter
              </p>
              <h2 className="font-display text-[clamp(2.15rem,4.5vw,4.25rem)] font-bold tracking-tight mt-3 text-canvas">
                First look at flash drops.
              </h2>
              <p className="mt-3 max-w-md text-[15px] leading-relaxed text-canvas/70 sm:text-base">
                One short note when seasonal passes or flash voucher lots drop. Never more than twice a month. Zero spam.
              </p>
              <KvistNewsletter />
            </div>
            <div className="mt-8 flex items-center gap-4 text-[12px] text-canvas/50">
              <span>Instant unsubscribe anytime</span>
              <span>·</span>
              <span>Encrypted list</span>
            </div>
          </div>

          {/* Right Mood Graphic Card */}
          <div className="relative flex items-center justify-center bg-[#E3EFFB] dark:bg-[#142334] p-10 min-h-[300px] border-t lg:border-t-0 lg:border-l border-line/40">
            <div className="text-center">
              <GiftCard className="mx-auto size-16 text-accent mb-4" aria-hidden />
              <p className="font-display text-2xl font-bold text-ink">Slix VIP Dispatch</p>
              <p className="text-[13px] text-ink-soft max-w-xs mt-1">
                Early access codes, season pass giveaways, and weekend tournament bonus lots.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
