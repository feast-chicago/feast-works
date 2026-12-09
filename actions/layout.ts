"use server";

import { supabase } from "@/lib/supabase";
import { Business } from "@/types/business";
import { SiteLayout, SiteLayoutSchema } from "@/types/layout";
import { auth } from "@clerk/nextjs/server";
import z from "zod";

export async function updateLayout(
  businessId: Business["id"],
  layout: SiteLayout,
): Promise<string | null> {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const parsed = SiteLayoutSchema.safeParse(layout);
  if (!parsed.success) {
    console.error(z.prettifyError(parsed.error)); // every failure, readable, in your terminal
    return "Invalid layout data.";
  }

  const { data, error } = await supabase()
    .from("businesses")
    .update({ layout: parsed.data, updated_at: new Date() })
    .eq("id", businessId)
    .select("id");

  if (error) return error.message;
  if (!data?.length) {
    console.error("updateLayout matched no rows for id:", businessId);
    return "Couldn't find your business to save to.";
  }
  return null;
}
