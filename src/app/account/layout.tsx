/* PAGE-055 shell — /account layout: header + sidebar rail + page column. */

import type { ReactNode } from "react";
import { AcHeader } from "@/components/account/account-header";
import { AcSidebar } from "@/components/account/account-sidebar";

export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-16 pt-6 md:pt-10">
      <AcHeader />
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[16rem_1fr]">
        <div className="lg:sticky lg:top-24">
          <AcSidebar />
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
