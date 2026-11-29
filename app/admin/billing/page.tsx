import { getBusiness } from "@/actions/business";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import PaymentSetup from "./_components/PaymentSetup";

export default async function BillingPage() {
  const { userId, sessionClaims } = await auth();
  if (!userId) redirect("/sign-in");

  const businesses = sessionClaims.metadata?.businesses;
  if (!businesses) return;

  const business = await getBusiness(businesses[0].id);

  return (
    <div className="flex flex-col gap-10">
      <span className="flex justify-between items-center">
        <h1 className="font-secondary text-4xl">Billing</h1>
        <PaymentSetup business={business} />
      </span>
    </div>
  );
}
