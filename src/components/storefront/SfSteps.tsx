/* SfSteps — numbered step list (numerals in circles), matches the
   home "How a Slix order works" tile styling.                            */

export function SfSteps({
  items,
  numbered = true,
}: {
  items: { title: string; body: string }[];
  numbered?: boolean;
}) {
  return (
    <ol className={numbered ? "list-none" : "list-none"}>
      {items.map((s, i) => (
        <li key={s.title} className={i === items.length - 1 ? "" : "mb-4"}>
          <div className="flex gap-4">
            <span
              aria-hidden
              className="tnum flex size-9 shrink-0 items-center justify-center rounded-pill bg-ink font-mono text-sm font-bold text-canvas"
            >
              {i + 1}
            </span>
            <div>
              <p className="font-semibold text-ink">{s.title}</p>
              <p className="text-sm leading-relaxed text-ink-soft">{s.body}</p>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
