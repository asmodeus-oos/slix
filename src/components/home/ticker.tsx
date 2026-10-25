import { Check } from "@/components/icon";

/* Live purchase ticker — pure CSS marquee (duplicated track, translateX loop). */

const PURCHASES = [
  { user: "Shadow_9x", game: "PUBG Mobile", amount: "1,800 UC", ago: "32s ago" },
  { user: "AyaanB", game: "Free Fire", amount: "1,060 Diamonds", ago: "48s ago" },
  { user: "mmr_best", game: "Mobile Legends", amount: "706 Diamonds", ago: "1m ago" },
  { user: "Zer0cool", game: "Roblox", amount: "1,700 Robux", ago: "1m ago" },
  { user: "L1lys", game: "Steam Wallet", amount: "$20 card", ago: "2m ago" },
  { user: "Faisal_11", game: "COD Mobile", amount: "2,400 CP", ago: "2m ago" },
  { user: "nadia.k", game: "TikTok", amount: "700 Coins", ago: "3m ago" },
  { user: "Seb_456", game: "Apple / iTunes", amount: "$50 card", ago: "3m ago" },
  { user: "OmarMV", game: "Genshin", amount: "3,280 Crystals", ago: "4m ago" },
  { user: "kaito_", game: "Valorant", amount: "2,050 VP", ago: "4m ago" },
];

export function PurchaseTicker() {
  const row = (key: string, ariaHidden: boolean) => (
    <ul key={key} aria-hidden={ariaHidden} className="flex shrink-0 items-center gap-3 pe-3">
      {PURCHASES.map((p) => (
        <li
          key={key + p.user}
          className="flex items-center gap-2 whitespace-nowrap rounded-pill bg-card px-4 py-2.5 text-sm text-ink-soft shadow-tile"
        >
          <Check className="size-4 text-ok" aria-hidden />
          <span className="font-medium text-ink">{p.user}</span> got {p.amount}
          <span className="text-ink-faint">on {p.game} · {p.ago}</span>
        </li>
      ))}
    </ul>
  );

  return (
    <section aria-label="Recent purchases" className="overflow-hidden py-2">
      <p className="sr-only">Live feed of the most recent successful orders.</p>
      <div className="flex w-max animate-[marquee-x_45s_linear_infinite] motion-reduce:animate-none">
        {row("a", false)}
        {row("b", true)}
      </div>
    </section>
  );
}
