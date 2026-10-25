import type { ReactNode } from "react";

export function AdminShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="w-full lg:pl-[17.5rem] px-4 py-4 sm:px-6 lg:px-8 xl:px-10">
      <div className="w-full">
        {/* Full-screen KVIST Backoffice Page Header */}
        <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-1 text-[14px] text-ink-soft">
                {subtitle}
              </p>
            )}
          </div>
          {actions && (
            <div className="flex flex-wrap items-center gap-2">
              {actions}
            </div>
          )}
        </header>

        {/* Content surface */}
        <div className="space-y-4">
          {children}
        </div>
      </div>
    </div>
  );
}
