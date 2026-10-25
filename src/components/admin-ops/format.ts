/* ── Slix Ops formatting helpers (admin-ops pages 102-121) ────────────────
   All times UTC to match the audit-log timezone; money is integer cents.  */

const dateFmt = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });
const dateTimeFmt = new Intl.DateTimeFormat("en-US", {
  month: "short", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false, timeZone: "UTC",
});

export function fmtDate(iso: string): string {
  return dateFmt.format(new Date(iso));
}

export function fmtDateTime(iso: string): string {
  return `${dateTimeFmt.format(new Date(iso))} UTC`;
}

/** Integer-cents → "$1,234.56" (tabular-nums friendly). */
export function money(cents: number): string {
  return `$${(cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** Integer-cents → "$1,234" for big dashboards tiles. */
export function moneyCompact(cents: number): string {
  return `$${(cents / 100).toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}
