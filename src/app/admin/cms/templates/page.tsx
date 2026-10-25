/* PAGE-148 done — /admin/cms/templates */

import Link from "next/link";
import { AdminShell } from "@/components/admin/admin-shell";
import { AgTemplateEditor } from "@/components/admin-growth/AgTemplateEditor";

export const metadata = { title: "Message templates — Slix" };

export default function TemplateEditorPage() {
  return (
    <AdminShell
      title="Message templates"
      subtitle="Omnichannel notification copy for email, SMS, WhatsApp and push — with per-channel previews"
      actions={
        <Link
          href="/admin/marketing/campaigns"
          className="cursor-pointer rounded-pill bg-card px-4 py-2 text-xs font-semibold text-ink-soft transition-colors hover:shadow-tile"
        >
          Campaign builder
        </Link>
      }
    >
      <AgTemplateEditor />
    </AdminShell>
  );
}
