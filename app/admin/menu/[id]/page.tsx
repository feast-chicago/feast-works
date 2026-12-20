import { getMenu } from "@/actions/menu";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function MenuPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { userId, sessionClaims } = await auth();
  if (!userId) redirect("/sign-in");

  const businessId = sessionClaims.metadata?.businesses?.[0]?.id;
  if (!businessId) return; // TODO: redirect to onboarding.

  const { id } = await params;
  const menu = await getMenu(businessId, id);

  return (
    <>
      <p>{JSON.stringify(menu)}</p>
    </>
  );
}
