import { getBusiness } from "@/actions/business";
import { SiteLayout, SiteLayoutSchema } from "@/types/layout";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Builder from "./_components/Builder";

export default async function BuilderPage() {
  const { userId, sessionClaims } = await auth();
  if (!userId) redirect("/sign-in");

  const businesses = sessionClaims.metadata?.businesses;
  if (!businesses) return;

  const business = await getBusiness(businesses[0].id);
  const layout: SiteLayout = SiteLayoutSchema.parse(business.layout ?? {});

  return <Builder initialLayout={layout} business={business} />;
}
