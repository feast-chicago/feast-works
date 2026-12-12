"use server";

import { stripe } from "@/lib/stripe";
import { supabase } from "@/lib/supabase";
import { Business } from "@/types/business";
import { StorageItem } from "@/types/shared";
import { auth } from "@clerk/nextjs/server";
import { unstable_cache } from "next/cache";
import { redirect } from "next/navigation";

async function fetchFromSupabase(id: string): Promise<Business> {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const { data, error } = await supabase()
    .from("businesses")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw new Error(`Failed to fetch business: ${error.message}`);
  if (!data) throw new Error("Business not found");

  return data as Business;
}

const fetchBusinessCached = unstable_cache(fetchFromSupabase, ["business"], {
  revalidate: 3600,
  tags: ["business"],
});

export async function handleStripe(
  business: Business,
  operation: "create" | "read" | "update" | "delete",
) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const { locations, id, name, settings } = business;
  const { payment_account_id } = settings;
  const website = process.env.WEBSITE_URL!;

  let accountId = payment_account_id;

  // Fetch the business' settings to perform an operation with it.
  const data = await fetchFromSupabase(id);

  // https://docs.stripe.com/api/v2/core/accounts?lang=node
  if (operation === "create") {
    const account = await stripe.v2.core.accounts.create({
      contact_email: locations[0].email,
      display_name: name,
    });

    accountId = account.id;

    // Update the business' settings with the new Stripe ID.
    await supabase()
      .from("businesses")
      .update({
        settings: {
          ...data.settings,
          payment_account_id: accountId,
        },
      })
      .eq("id", id);

    const link = await stripe.accountLinks.create({
      account: accountId,
      type: "account_onboarding",
      refresh_url: `${website}/admin/billing?refresh=true`,
      return_url: `${website}/admin/billing?return=true`,
    });
    redirect(link.url);
  } else if (operation === "delete") {
    if (!accountId) return;

    await stripe.v2.core.accounts.close(accountId);

    // Update the business' settings to remove the Stripe ID.
    await supabase()
      .from("businesses")
      .update({
        settings: {
          ...data.settings,
          payment_account_id: null,
        },
      })
      .eq("id", id);
  }
}

export async function getBusiness(businessId: string): Promise<Business> {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  // In development, skip the cache entirely so changes show up immediately.
  if (process.env.NODE_ENV === "development") {
    return fetchFromSupabase(businessId);
  }
  return fetchBusinessCached(businessId);
}

export async function uploadImage(
  file: File,
  businessId: string,
): Promise<{
  data: StorageItem;
  publicUrl: string;
}> {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");
  if (!file) throw new Error("No file provided.");

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/svg+xml",
  ];
  if (!allowedTypes.includes(file.type))
    throw new Error("Invalid file type. Use a JPG, JPEG, PNG, WebP, or SVG.");

  if (file.size > 5 * 1024 * 1024)
    throw new Error("File too large. Max size is 5MB.");

  const pathname = `${businessId}/${file.name}`;

  const { data: uploadData, error: uploadError } = await supabase()
    .storage.from("images")
    .upload(pathname, file, { upsert: true, contentType: file.type });

  if (uploadError)
    throw new Error(`Failed to upload image: ${uploadError.message}`);
  if (!uploadData) throw new Error("Upload returned no data.");

  const { data: urlData } = supabase()
    .storage.from("images")
    .getPublicUrl(uploadData.path);

  return { data: uploadData as StorageItem, publicUrl: urlData.publicUrl };
}
