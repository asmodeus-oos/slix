/* PAGE-062 done — /account/wishlist (saved items + price-drop alerts) */

import { AcPageTitle } from "@/components/account/kit";
import { AcWishlist } from "@/components/account/wishlist";

export const metadata = { title: "Wishlist" };

export default function WishlistPage() {
  return (
    <div>
      <AcPageTitle
        eyebrow="Saved & alerts"
        title="Wishlist"
        intro="Watched games and denominations with per-item price-drop alerts — toggle notifications on any card."
      />
      <AcWishlist />
    </div>
  );
}
