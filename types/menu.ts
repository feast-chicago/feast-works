import z from "zod";
import { WeeklyHoursSchema } from "./shared";

// menu.ts: Menu-, promotion-, and cart-related schemas
const CentsSchema = z.number().int();
const AmountSchema = z.enum(["light", "regular", "heavy", "extra"]);
const SelectedAmountSchema = z.union([AmountSchema, z.literal("none")]); // "none" = removed
export const ALLERGENS = [
  "milk",
  "eggs",
  "fish",
  "shellfish",
  "tree_nuts",
  "peanuts",
  "wheat",
  "soy",
  "sesame",
] as const;
const AllergenSchema = z.enum(ALLERGENS);
const DietaryTagSchema = z.enum([
  "vegetarian",
  "vegan",
  "gluten_free",
  "dairy_free",
  "halal",
  "kosher",
  "spicy",
]);
const PriceSchema = z.object({
  id: z.uuid(),
  label: z.string(), // e.g., "Regular", "Large", "6 pc.", etc.
  price_cents: CentsSchema,
});
const IngredientSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  is_removable: z.boolean(),
  default_amount: AmountSchema,
  offered_amounts: z.array(
    z.object({ amount: AmountSchema, price_delta_cents: CentsSchema }),
  ),
});
const NutrientSchema = z.object({
  min: z.number().min(0),
  max: z.number().min(0),
});
const NutritionSchema = z.object({
  serving: z.string(), // e.g., "1 plate (about 450 g)"
  calories: NutrientSchema.nullable(),
  carbs_g: NutrientSchema.nullable(),
  sugars_g: NutrientSchema.nullable(),
  fiber_g: NutrientSchema.nullable(),
  protein_g: NutrientSchema.nullable(),
  fat_g: NutrientSchema.nullable(),
  sodium_mg: NutrientSchema.nullable(),
  source: z.enum(["calculated", "lab_tested", "supplier", "estimated"]),
  verified_at: z.date(),
});
const AllergensSchema = z
  .object({
    contains: z.array(AllergenSchema),
    may_contain: z.array(AllergenSchema),
  })
  .refine((a) => !a.contains.some((x) => a.may_contain.includes(x)), {
    message: "An allergen can't be both “contains” and “may contain”.",
  });

const MenuItemSchema = z.object({
  id: z.uuid(),
  business_id: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  image_url: z.url().nullable(),
  prices: z.array(PriceSchema).min(1),
  ingredients: z.array(IngredientSchema),
  allergens: AllergensSchema.nullable(), // A null state refers to unreviewed, which is not the same as "no" allergens.
  dietary_tags: z.array(DietaryTagSchema),
  nutrition: NutritionSchema.nullable(),
  is_available: z.boolean(), // the "86 it" switch
  available_from: z.date().nullable(), // For seasonal and limited-time items
  available_until: z.date().nullable(), // For seasonal and limited-time items
  pos_item_id: z.string().nullable(),
  created_at: z.date(),
  updated_at: z.date(),
});
const SectionItemSchema = z.object({
  item_id: z.uuid(),
  sort_order: z.number().int(),
  price_overrides: z.record(z.string(), CentsSchema),
});
const MenuSectionSchema = z.object({
  id: z.uuid(),
  menu_id: z.uuid(),
  name: z.string(),
  description: z.string().nullable(),
  sort_order: z.number().int(),
  schedule: WeeklyHoursSchema, // If null, the section follows the menu
  items: z.array(SectionItemSchema),
});
export const MenuSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  description: z.string().nullable(),
  is_active: z.boolean(),
  is_online_ordering_enabled: z.boolean(),
  sort_order: z.number().int(),
  schedule: WeeklyHoursSchema, // If null, it is always available
  locations: z.array(z.uuid()), // If empty, it is available at every location
  sections: z.array(MenuSectionSchema),
});

export type MenuItem = z.infer<typeof MenuItemSchema>;
export type MenuSection = z.infer<typeof MenuSectionSchema>;
export type Menu = z.infer<typeof MenuSchema>;
