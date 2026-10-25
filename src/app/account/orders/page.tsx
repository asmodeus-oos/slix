/* PAGE-056 done — /account/orders (archive + filters + pagination shell) */

import { AcPageTitle } from "@/components/account/kit";
import { AcOrdersView } from "@/components/account/orders-view";

export const metadata = { title: "Order history" };

export default function AccountOrdersPage() {
  return (
    <div>
      <AcPageTitle
        eyebrow="Orders"
        title="Order history"
        intro="Every top-up you've made on Slix — filter by status, open any order for its full receipt, timeline and refund options."
      />
      <AcOrdersView />
    </div>
  );
}
