import { getBusiness } from "@/actions/business";
import { currentUser } from "@clerk/nextjs/server";
import PaymentSetup from "./_components/PaymentSetup";

export default async function BillingPage() {
  const user = await currentUser();
  if (!user) return null;

  const business = await getBusiness(user.publicMetadata.businesses[0].id);

  return (
    <div className="flex flex-col gap-10">
      <span className="flex justify-between items-center">
        <h1 className="font-secondary text-4xl">Billing</h1>
        <PaymentSetup business={business} />
      </span>
    </div>
  );
}
