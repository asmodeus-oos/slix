"use client";

import { usePathname } from "next/navigation";
import { StoreHeader } from "@/components/ui/header";
import { AdminTopbar, AdminFooter } from "@/components/admin/admin-chrome";
import { StoreFooter } from "@/components/ui/footer";

/* Selects the chrome shell by section: storefront gets the store header,
   /admin/* gets the isolated zero-trust admin topbar (no shared nav/cart). */

export function StoreChrome() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return <AdminTopbar />;
  return <StoreHeader />;
}

export function StoreChromeFooter() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return <AdminFooter />;
  return <StoreFooter />;
}
