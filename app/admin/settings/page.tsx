import { fetchGoogleFonts } from "@/actions/fonts";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import SettingsClient from "./_components/SettingsClient";

export default async function SettingsPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const fonts = await fetchGoogleFonts();
  return <SettingsClient fonts={fonts} />;
}
