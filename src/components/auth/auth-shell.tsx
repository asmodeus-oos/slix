import type { CSSProperties, ReactNode } from "react";

/* Auth shell — bento container for /auth and /account security surfaces.
   Pages compose their own tile grids inside; the shell only fixes the gutter. */

export function AuthShellLayout({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`w-full px-4 sm:px-6 lg:px-8 xl:px-12 pb-20 pt-6 md:pt-10 ${className}`}>{children}</div>
  );
}

/* Stagger helper for the .bento-in reveal (set the --i custom property). */
export function bentoDelay(i: number): CSSProperties {
  return { "--i": i } as CSSProperties;
}
