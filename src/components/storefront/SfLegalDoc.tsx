import type { ReactNode } from "react";
import Link from "next/link";
import { ShieldCheck, Clock } from "@/components/icon";

/* SfLegalDoc — shared legal-page scaffold (PAGE-019…022):
   plain-language summary strip → on-page TOC → anchored sections.        */

export interface LegalSection {
  id: string;
  heading: string;
  body: ReactNode;
}

export function SfLegalDoc({
  updated,
  fontSize = "base",
  summary,
  dataset,
  sections,
}: {
  /** Page h1 lives in SfPageHero above; this doc renders only the body. */
  updated: string;
  fontSize?: "base" | "sm" | "xs";
  summary: string[];
  dataset?: string;
  sections: LegalSection[];
}) {
  return (
    <>
      <div className="rounded-tile bg-sand shadow-tile p-6 md:p-8">
        <p className="mb-1 text-2xs font-semibold tracking-widest text-ink-faint uppercase">
          Plain-language summary
        </p>
        <ul className="grid gap-3 text-sm text-ink-soft md:grid-cols-2">
          {summary.map((s) => (
            <li key={s.slice(0, 40)} className="flex gap-2.5">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-ok" aria-hidden />
              <span className="leading-relaxed text-ink">{s}</span>
            </li>
          ))}
        </ul>
        <p className="tnum mt-5 flex items-center gap-2 text-2xs text-ink-faint">
          <Clock className="size-3.5" aria-hidden />
         {"Last updated "}
          {updated}
          {dataset ?? ""}
        </p>
      </div>

      <nav aria-label="On this page" className="rounded-tile bg-card-muted p-5 md:p-6">
        <p className="mb-2 text-2xs font-semibold tracking-widest text-ink-faint uppercase">On this page</p>
        <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {sections.map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                className="cursor-pointer font-medium text-accent underline-offset-2 hover:underline"
              >
                {s.heading}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="space-y-10">
        {sections.map((s) => (
          <section key={s.id} aria-labelledby={s.id} id={s.id} className="scroll-mt-24">
            <h2 className="mb-3 font-display text-xl font-bold text-ink md:text-2xl">{s.heading}</h2>
            <div
              className={
                fontSize === "sm"
                  ? "space-y-4 text-sm leading-relaxed text-ink-soft"
                  : "space-y-4 text-base leading-relaxed text-ink-soft"
              }
            >
              {s.body}
            </div>
          </section>
        ))}
      </div>

      <p className="rounded-tile-md bg-card-muted p-5 text-2xs leading-relaxed text-ink-faint">
        Slix Technologies FZ-LLC is the operator of slix.example and is not affiliated with any game
        publisher or platform provider. Product names, in-game currencies, and vouchers may
        reference trademarks that remain the property of their respective owners. Questions about this policy?
        {" "}
        <Link href="/support" className="font-medium text-accent underline-offset-2 hover:underline">
          Contact support
        </Link>
        {" "}— a ticket gets a human within 24 hours.
      </p>
    </>
  );
}
