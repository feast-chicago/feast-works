"use server";

import { supabase } from "@/lib/supabase";
import { Business } from "@/types/business";
import { Menu } from "@/types/menu";
import { auth } from "@clerk/nextjs/server";
import { getBusiness } from "./business";
import { revalidatePath } from "next/cache";

export async function createMenu(
  businessId: Business["id"],
  menu: Menu,
): Promise<{ error: string | null }> {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const business = await getBusiness(businessId);
  const menus = [...business.menus, menu];

  const { data, error } = await supabase()
    .from("businesses")
    .update({ menus, updated_at: new Date() })
    .eq("id", businessId)
    .select("id");

  if (error) return { error: error.message };
  if (!data?.length) {
    console.error("createMenu matched no rows for id:", businessId);
    return { error: "Couldn't find your business to save to." };
  }

  revalidatePath("/admin/menu");
  return { error: null };
}
