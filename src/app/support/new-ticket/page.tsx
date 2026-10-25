/* PAGE-074 done — /support/new-ticket (ticket wizard) */

import Link from "next/link";
import { Tile } from "@/components/ui/tile";
import { SpNewTicketForm } from "@/components/support/new-ticket-form";
import { Clock, ArrowRight } from "@/components/icon";

export const metadata = {
  title: "Submit a ticket",
  description: "Guided support ticket wizard — order number, UID and screenshots collected upfront.",
};

export default function NewTicketPage() {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-4 pt-6 md:pt-10">
      <Tile tint="card" className="bento-in max-w-4xl p-7 md:p-10">
        <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-1.5 text-2xs text-ink-faint">
          <Link href="/support" className="cursor-pointer font-semibold text-accent hover:underline">
            Help center
          </Link>
          <span aria-hidden>/</span>
          <span>New ticket</span>
        </nav>
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink md:text-4xl">
          Open a support ticket
        </h1>
        <p className="mt-3 max-w-xl text-sm text-ink-soft">
          The wizard locks in everything an agent needs before they even open the file — one pass,
          no back-and-forth. Attachments stay private between you and the investigations desk.
        </p>
        <div className="mt-6">
          <SpNewTicketForm />
        </div>
      </Tile>

      {/* Cross-links rail */}
      <div className="mx-auto mt-6 grid max-w-4xl gap-3 sm:grid-cols-3">
        {[
          { href: "/support/order-lookup", icon: <ArrowRight className="size-4 text-accent" />, t: "Just need an order status?", x: "Guest lookup answers instantly." },
          { href: "/support/disputes/topup", icon: <Clock className="size-4 text-warn" />, t: "Coins paid but not delivered?", x: "Run the dispute wizard instead." },
          { href: "/support/live-chat", icon: <ArrowRight className="size-4 text-ok" />, t: "Prefer a human now?", x: "Live chat median wait 90 seconds." },
        ].map((c) => (
          <Link
            key={c.href}
            href={c.href}
            className="flex cursor-pointer flex-col gap-1 rounded-tile-md bg-card p-4 transition-shadow hover:shadow-tile"
          >
            <span className="flex items-center gap-2 text-sm font-semibold text-ink">
              {c.icon}
              {c.t}
            </span>
            <span className="text-2xs text-ink-soft">{c.x}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
