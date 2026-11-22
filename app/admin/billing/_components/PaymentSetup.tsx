"use client";

import { handleStripe } from "@/actions/business";
import { Button } from "@/components/ui/button";
import { toProperCase } from "@/lib/utils";
import { Business } from "@/schema";
import { Clipboard } from "lucide-react";
import { FaStripeS } from "react-icons/fa6";
import { toast } from "sonner";

export default function PaymentSetup({ business }: { business: Business }) {
  const { payment_account_id, payment_provider } = business.settings;

  const onClick = async () => {
    if (payment_provider === "stripe") {
      handleStripe(business, payment_account_id ? "delete" : "create");
    } else {
      toast.error("Error with payment provider.");
    }
  };
  return (
    <div className="flex gap-10 items-center">
      <span className="flex items-center text-right text-xs text-muted-foreground">
        {toProperCase(payment_provider)} Account ID:
        <Button variant="ghost" size="xs">
          {payment_account_id}
        </Button>
      </span>
      <Button
        className="w-fit bg-[#635BFF] hover:bg-[#6772e5]"
        onClick={onClick}
      >
        <FaStripeS />
        {payment_account_id ? "Disconnect Stripe" : "Set up Stripe"}
      </Button>
    </div>
  );
}
