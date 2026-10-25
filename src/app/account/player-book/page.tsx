/* PAGE-058 done — /account/player-book (saved game ID registry, CRUD) */

import { AcPageTitle } from "@/components/account/kit";
import { AcPlayerBook } from "@/components/account/player-book";

export const metadata = { title: "Player book" };

export default function PlayerBookPage() {
  return (
    <div>
      <AcPageTitle
        eyebrow="Wallet & checkout helpers"
        title="Player book"
        intro="Your saved in-game IDs for self, family and friends — one-click checkout without retyping 10-digit IDs. Cards sync to your account once sign-in is live."
      />
      <AcPlayerBook />
    </div>
  );
}
