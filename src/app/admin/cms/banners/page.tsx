/* PAGE-144 done — /admin/cms/banners */

import Link from "next/link";
import { AdminShell } from "@/components/admin/admin-shell";
import { AgBannerEditor } from "@/components/admin-growth/AgBannerEditor";

export const metadata = { title: "Banner CMS — Slix" };

export default function BannerCmsPage() {
  return (
    <AdminShell
      title="Banner CMS"
      subtitle="Homepage hero slots, schedulers and drag-to-reorder for every storefront banner"
      actions={
        <Link
          href="/admin/cms/seo"
          className="cursor-pointer rounded-pill bg-card px-4 py-2 text-xs font-semibold text-ink-soft transition-colors hover:shadow-tile"
        >
          SEO manager
        </Link>
      }
    >
      <AgBannerEditor />
    </AdminShell>
  );
}
