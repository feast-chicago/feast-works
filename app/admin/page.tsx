import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function AdminPage() {
  const { userId, sessionClaims } = await auth();
  if (!userId) redirect("/sign-in");

  const businesses = sessionClaims.metadata?.businesses;
  if (!businesses) return;

  return (
    <div className="flex flex-col gap-10">
      <h1 className="font-secondary text-4xl">Home</h1>
    </div>
  );
}
