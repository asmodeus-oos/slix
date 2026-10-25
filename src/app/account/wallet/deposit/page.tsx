/* PAGE-060 done — /account/wallet/deposit (add credit) */

import { AcPageTitle } from "@/components/account/kit";
import { AcDeposit } from "@/components/account/deposit-form";

export const metadata = { title: "Deposit funds" };

export default function WalletDepositPage() {
  return (
    <div>
      <AcPageTitle
        eyebrow="Wallet"
        title="Deposit funds"
        intro="Load your Slix balance via card, PayPal, local bank transfer or USDT — then top up games fee-free in about a second."
      />
      <AcDeposit />
    </div>
  );
}
