/* Live purchase ticker — KVIST marquee with live pulsing green telemetry */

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
          className="flex items-center gap-2.5 whitespace-nowrap rounded-full border border-line/60 bg-card/90 px-4 py-2 text-[13px] text-ink-soft shadow-tile backdrop-blur-sm"
        >
          <span className="relative grid size-2 place-items-center">
            <span className="absolute size-2 animate-ping rounded-full bg-ok/70" />
            <span className="size-2 rounded-full bg-ok" />
          </span>
          <span className="font-semibold text-ink">{p.user}</span>
          <span>received {p.amount}</span>
          <span className="text-ink-faint font-mono text-[11px]">({p.game} · {p.ago})</span>
        </li>
      ))}
    </ul>
  );

  return (
    <section aria-label="Recent purchases" className="overflow-hidden py-3">
      <p className="sr-only">Live feed of the most recent successful orders.</p>
      <div className="flex w-max animate-[marquee-x_45s_linear_infinite] motion-reduce:animate-none">
        {row("a", false)}
        {row("b", true)}
      </div>
    </section>
  );
}
