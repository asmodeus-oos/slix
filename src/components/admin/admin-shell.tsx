import type { ReactNode } from "react";
import { AdminMobileNav, AdminNav } from "./admin-chrome";

/* AdminShell — dense 1,400px frame with sidebar for every /admin console page
   (NOT for /admin/auth/* perimeter screens, which are standalone).            */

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
    <div className="mx-auto max-w-[1400px] px-4 py-5">
      <AdminMobileNav />
      <div className="flex gap-6">
        <AdminNav />
        <div className="min-w-0 flex-1">
          <header className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="font-display text-xl font-bold tracking-tight text-ink">{title}</h1>
              {subtitle && <p className="mt-1 text-sm text-ink-soft">{subtitle}</p>}
            </div>
            {actions && <div className="flex items-center gap-2">{actions}</div>}
          </header>
          {children}
        </div>
      </div>
    </div>
  );
}
