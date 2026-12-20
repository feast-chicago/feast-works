"use server";

import { supabase } from "@/lib/supabase";
import { Business } from "@/types/business";
import { Menu, MenuSchema } from "@/types/menu";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import z from "zod";
import { getBusiness } from "./business";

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

export async function getMenu(
  businessId: Business["id"],
  menuId: Menu["id"],
): Promise<Menu | null> {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  if (!z.uuid().safeParse(menuId).success) return null;

  const { data, error } = await supabase()
    .from("businesses")
    .select("menus")
    .eq("id", businessId)
    .maybeSingle()
    .overrideTypes<{ menus: Menu[] }, { merge: false }>();

  if (error) throw new Error(`Failed to fetch menu(s): ${error.message}`);
  if (!data) return null;

  const raw = (Array.isArray(data.menus) ? data.menus : []).find(
    (menu) => menu.id === menuId,
  );
  if (!raw) return null;

  const parsed = MenuSchema.safeParse(raw);
  if (!parsed.success) {
    throw new Error(
      `Menu ${menuId} doesn't match MenuSchema:\n${z.prettifyError(parsed.error)}`,
    );
  }
  return parsed.data;
}

export async function updateMenu(
  businessId: Business["id"],
  menu: Menu,
): Promise<{ error: string | null }> {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const business = await getBusiness(businessId);
  const { menus } = business;
  const targetMenuIndex = menus.findIndex((m) => m.id === menu.id);

  if (targetMenuIndex === -1) {
    console.error("Menu not found", menu.id);
    return { error: "Couldn't find your menu to update." };
  }

  const updatedMenus = [...menus];
  updatedMenus[targetMenuIndex] = menu; // Replaces old menu with new one at exact index.

  const { data, error } = await supabase()
    .from("businesses")
    .update({ menus: updatedMenus, updated_at: new Date() })
    .eq("id", businessId)
    .select("id");

  if (error) return { error: error.message };
  if (!data?.length) {
    console.error("updateMenu matched no rows for id:", businessId);
    return { error: "Couldn't find your business to save to." };
  }

  revalidatePath("/admin/menu");
  return { error: null };
}

export async function deleteMenu(
  businessId: Business["id"],
  menuId: Menu["id"],
): Promise<{ error: string | null }> {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const business = await getBusiness(businessId);
  const updatedMenus = business.menus.filter((m) => m.id !== menuId);

  const { data, error } = await supabase()
    .from("businesses")
    .update({ menus: updatedMenus, updated_at: new Date() })
    .eq("id", businessId)
    .select("id");

  if (error) return { error: error.message };
  if (!data?.length) {
    console.error("deleteMenu matched no rows for id:", businessId);
    return { error: "Couldn't find your business to save to." };
  }

  revalidatePath("/admin/menu");
  return { error: null };
}
