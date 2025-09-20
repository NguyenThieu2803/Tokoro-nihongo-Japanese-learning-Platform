import { z } from "zod";

// Base schema for holiday data
const holidayBaseSchema = z.object({
  day: z.number()
    .int()
    .min(1, { message: "Day must be at least 1" })
    .max(31, { message: "Day cannot exceed 31" }),
  month: z.number()
    .int()
    .min(1, { message: "Month must be at least 1" })
    .max(12, { message: "Month cannot exceed 12" }),
  description: z.string()
    .min(1, { message: "Description is required" })
    .max(255, { message: "Description cannot exceed 255 characters" }),
  calendarType: z.enum(["SOLAR", "LUNAR"], {
    errorMap: () => ({ message: "Calendar type must be either SOLAR or LUNAR" })
  })
});

// Schema for creating a new holiday
export const createHolidaySchema = holidayBaseSchema;

// Schema for updating an existing holiday
export const updateHolidaySchema = holidayBaseSchema.extend({
  id: z.string().uuid({ message: "Invalid holiday ID format" })
});

// For form input validation (accepts string values from form inputs)
export const holidayFormSchema = z.object({
  day: z.string()
    .min(1, { message: "Day is required" })
    .refine(val => !isNaN(Number(val)), { message: "Day must be a number" })
    .refine(val => Number(val) >= 1 && Number(val) <= 31, { message: "Day must be between 1 and 31" }),
  month: z.string()
    .min(1, { message: "Month is required" })
    .refine(val => !isNaN(Number(val)), { message: "Month must be a number" })
    .refine(val => Number(val) >= 1 && Number(val) <= 12, { message: "Month must be between 1 and 12" }),
  description: z.string()
    .min(1, { message: "Description is required" })
    .max(255, { message: "Description cannot exceed 255 characters" }),
  calendarType: z.enum(["SOLAR", "LUNAR"], {
    errorMap: () => ({ message: "Calendar type must be either SOLAR or LUNAR" })
  })
});

// Types based on the schemas
export type CreateHolidayInput = z.infer<typeof createHolidaySchema>;
export type UpdateHolidayInput = z.infer<typeof updateHolidaySchema>;
export type HolidayFormInput = z.infer<typeof holidayFormSchema>;
