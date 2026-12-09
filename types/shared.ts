import z from "zod";

export interface StorageItem {
  id: string;
  path: string;
  fullPath: string;
}

// Shared schemas and types
export const HexColorSchema = z
  .string()
  .regex(/^#[0-9A-Fa-f]{6}$/)
  .or(z.literal(""));
export const TimeRangeSchema = z.object({
  opens: z.number().int().min(0), // Minutes since midnight
  closes: z.number().int().min(0), // If "closes" <= "opens", the business runs past midnight
});
export const DayHoursSchema = z.discriminatedUnion("status", [
  z.object({ status: z.literal("closed") }),
  // z.object({ status: z.literal("open_24_hours") }),
  z.object({
    status: z.literal("open"),
    ranges: z.array(TimeRangeSchema).min(1),
  }),
]);
export const WeeklyHoursSchema = z
  .object({
    sun: DayHoursSchema,
    mon: DayHoursSchema,
    tue: DayHoursSchema,
    wed: DayHoursSchema,
    thu: DayHoursSchema,
    fri: DayHoursSchema,
    sat: DayHoursSchema,
  })
  .nullable();

export type WeeklyHours = z.infer<typeof WeeklyHoursSchema>;
