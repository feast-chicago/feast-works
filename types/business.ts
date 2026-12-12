import z from "zod";
import { SiteLayoutSchema } from "./layout";
import { MenuSchema } from "./menu";
import { HexColorSchema, WeeklyHoursSchema } from "./shared";

// business.ts: Business-related schemas (i.e., info and platform settings)
const AddressSchema = z.object({
  street_number: z.string().min(1),
  street_name: z.string().min(1),
  city: z.string().min(1),
  state: z.string().min(1),
  state_code: z.string().min(1),
  zip_code: z.string().min(1),
  country: z.string().min(1),
  formatted_address: z.string().min(1),
});
const AdminSchema = z.object({
  first_name: z.string().min(1),
  last_name: z.string().min(1),
  phone: z.number().int().positive(),
  email: z.email(),
});
const GoogleFilesSchema = z.object({
  "100": z.string().nullable(),
  "200": z.string().nullable(),
  "300": z.string().nullable(),
  "500": z.string().nullable(),
  "600": z.string().nullable(),
  "700": z.string().nullable(),
  "800": z.string().nullable(),
  "900": z.string().nullable(),
  regular: z.string().nullable(),
  "100italic": z.string().nullable(),
  "200italic": z.string().nullable(),
  "300italic": z.string().nullable(),
  italic: z.string().nullable(),
  "500italic": z.string().nullable(),
  "600italic": z.string().nullable(),
  "700italic": z.string().nullable(),
  "800italic": z.string().nullable(),
  "900italic": z.string().nullable(),
});
const GoogleFontSchema = z.object({
  family: z.string().min(1),
  variants: z.array(z.string().min(1)),
  subsets: z.array(z.string().min(1)),
  version: z.string().min(1),
  lastModified: z.string().min(1),
  files: GoogleFilesSchema,
  category: z.string().min(1),
  kind: z.string().min(1),
  menu: z.string().min(1),
});
const SettingsSchema = z.object({
  is_menu_page_enabled: z.boolean(),
  is_online_ordering_enabled: z.boolean(),
  online_order_minimum: z.number().nonnegative().multipleOf(0.01),
  // order_options: z.array(z.enum(["drive-thru", "carry-out", "dine-in"])),
  is_scheduled_ordering_enabled: z.boolean(),
  is_group_ordering_enabled: z.boolean(),
  is_pos_enabled: z.boolean(),
  is_reservations_enabled: z.boolean(),
  is_bill_splitting_enabled: z.boolean(),
  is_customer_accounts_enabled: z.boolean(),
  is_rewards_enabled: z.boolean(),
  is_shop_page_enabled: z.boolean(),
  is_catering_enabled: z.boolean(),
  // For Payment integration functionality
  payment_provider: z.enum(["stripe", "square", "paypal"]).nullable(),
  payment_account_id: z.string().nullable(),
  is_payment_charges_enabled: z.boolean(),
  is_payment_details_submitted: z.boolean(),
});
export const ThemeSchema = z.object({
  platform_theme: z.enum([
    "basic",
    // "minimalist",
    // "immersive",
    // "haute",
    // "modern",
    // "chain",
    // "moody",
    // "friendly",
    // "neighborhood",
    // "retro",
  ]),
  primary_logo_url: z.string().nullable(),
  secondary_logo_url: z.string().nullable(),
  primary_color: HexColorSchema,
  primary_color_foreground: HexColorSchema,
  secondary_color: HexColorSchema.nullable(),
  secondary_color_foreground: HexColorSchema.nullable(),
  primary_font: GoogleFontSchema,
  secondary_font: GoogleFontSchema,
  letter_spacing: z.number(),
  padding: z.number(),
  radius: z.enum(["Default", "None", "Small", "Medium", "Large"]),
  is_dark_mode_enabled: z.boolean(),
});
const LocationSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  address: AddressSchema.nullable(),
  is_mobile: z.boolean(),
  phone: z.number().int().positive(),
  email: z.email(),
  hours: WeeklyHoursSchema,
});

export const AnswersSchema = z.object({
  // Business identity
  name: z.string().min(1),
  tagline: z.string().nullable(),
  description: z.string().nullable(),
  slug: z.string().min(1),
  site_urls: z.array(z.string()),
  category: z.enum([
    "Restaurant",
    "Cafe",
    "Bar",
    "Bakery",
    "Food truck",
    "Other",
  ]),
  is_business_open: z.boolean(),
  locations: z.array(LocationSchema),
  billing_address: AddressSchema,
  theme: ThemeSchema,
  admin: AdminSchema,
  settings: SettingsSchema,
});
export const BusinessMetadataSchema = z.object({
  id: z.string(),
  role: z.string(),
});
export const BusinessSchema = AnswersSchema.extend({
  id: z.string().min(1),
  created_at: z.date(),
  updated_at: z.date(),
  layout: SiteLayoutSchema,
  menus: z.array(MenuSchema),
  // TODO: seo_description: z.string(),
  // TODO: keywords: z.array(z.string()),
  // TODO: analyticsId: z.string().nullable(),
});
export const ClerkProvisionSchema = z.object({
  first_name: AdminSchema.shape.first_name,
  last_name: AdminSchema.shape.last_name,
  phone: AdminSchema.shape.phone,
  email: AdminSchema.shape.email,
  businesses: z.array(z.string()).min(1),
});
export const ConfigSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable(),
});

export type Address = z.infer<typeof AddressSchema>;
export type Admin = z.infer<typeof AdminSchema>;
export type Answers = z.infer<typeof AnswersSchema>;
export type Business = z.infer<typeof BusinessSchema>;
export type BusinessMetadata = z.infer<typeof BusinessMetadataSchema>;
export type FeastConfig = z.infer<typeof ConfigSchema>;
export type GoogleFont = z.infer<typeof GoogleFontSchema>;
export type Location = z.infer<typeof LocationSchema>;
export type Settings = z.infer<typeof SettingsSchema>;
export type Theme = z.infer<typeof ThemeSchema>;
