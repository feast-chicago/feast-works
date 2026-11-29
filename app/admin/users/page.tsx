import { getBusiness } from "@/actions/business";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function UsersPage() {
  const { userId, sessionClaims } = await auth();
  if (!userId) redirect("/sign-in");

  const businesses = sessionClaims.metadata?.businesses;
  if (!businesses) return;

  const business = await getBusiness(businesses[0].id);
  return (
    <div className="flex flex-col gap-10">
      <h1 className="font-secondary text-4xl">Users & Patrons</h1>
    </div>
  );
}
