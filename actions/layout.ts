"use server";

import { supabase } from "@/lib/supabase";
import { Business, SiteLayout, SiteLayoutSchema } from "@/schema";
import { auth } from "@clerk/nextjs/server";

export async function updateLayout(
  business: Business,
  layout: SiteLayout,
): Promise<string | null> {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const parsed = SiteLayoutSchema.safeParse(layout);
  if (!parsed.success) return "Invalid layout data.";

  const { error } = await supabase()
    .from("businesses")
    .update({ layout: parsed.data })
    .eq("id", business.id);

  return error ? error.message : null;
}
