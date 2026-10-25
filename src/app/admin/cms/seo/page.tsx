/* PAGE-149 done — /admin/cms/seo */

import Link from "next/link";
import { AdminShell } from "@/components/admin/admin-shell";
import { AgSeoManager } from "@/components/admin-growth/AgSeoManager";

export const metadata = { title: "SEO manager — Slix" };

export default function SeoAdminPage() {
  return (
    <AdminShell
      title="SEO manager"
      subtitle="Sitemap budgets, per-game metadata and global storefront SEO defaults"
      actions={
        <Link
          href="/admin/cms/banners"
          className="cursor-pointer rounded-pill bg-card px-4 py-2 text-xs font-semibold text-ink-soft transition-colors hover:shadow-tile"
        >
          Banner CMS
        </Link>
      }
    >
      <AgSeoManager />
    </AdminShell>
  );
}
