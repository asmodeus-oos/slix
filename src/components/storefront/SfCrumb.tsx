import Link from "next/link";

/* SfCrumb — breadcrumb trail. ol items, last entry is aria-current. */

export function SfCrumb({ items }: { items: { href?: string; label: string }[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1.5 text-xs text-ink-faint">
        {items.map((c, i) => {
          const last = i === items.length - 1;
          const inner = (
            <span
              className={
                last
                  ? "font-medium text-ink-soft"
                  : "cursor-pointer font-medium underline-offset-2 hover:text-ink hover:underline"
              }
            >
              {c.label}
            </span>
          );
          return (
            <li key={c.label} className="flex items-center gap-1.5">
              {last ? (
                <span aria-current="page">{inner}</span>
              ) : (
                <Link href={c.href ?? "/"}>{inner}</Link>
              )}
              {!last && <span aria-hidden>/</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
