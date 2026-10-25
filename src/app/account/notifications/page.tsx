/* PAGE-065 done — /account/notifications (preference matrix × channels) */

import { Bell } from "@/components/icon";
import { Tile } from "@/components/ui/tile";
import { AcPageTitle } from "@/components/account/kit";
import { AcNotifyMatrix } from "@/components/account/notify-matrix";

export const metadata = { title: "Notifications" };

export default function NotificationsPage() {
  return (
    <div>
      <AcPageTitle
        eyebrow="Account"
        title="Notifications"
        intro="Choose the channel per event — order receipts, delivery pings, price drops, fraud alerts. Security notices are always delivered by email."
      />
      <Tile tint="card" as="div" className="p-4 md:p-5">
        <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink">
          <Bell className="size-4 text-accent" aria-hidden /> Communication matrix
        </p>
        <AcNotifyMatrix />
      </Tile>
    </div>
  );
}
