import { z } from "zod";

export const timeOffCreateSchema = z
  .object({
    membership_id: z.number().int().positive().nullable().optional(),
    start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "تاریخ شروع معتبر نیست"),
    end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "تاریخ پایان معتبر نیست"),
    leave_type: z.enum(["vacation", "sick", "holiday", "other"]),
    status: z.enum(["pending", "approved", "cancelled"]).nullable().optional(),
    daily_minutes_off: z.number().int().min(30).max(1440).nullable().optional(),
    reason: z.string().max(255).optional().or(z.literal("")),
  })
  .refine((v) => v.start_date <= v.end_date, {
    message: "تاریخ شروع نباید بعد از پایان باشد",
    path: ["end_date"],
  });

export type TimeOffCreateParsed = z.output<typeof timeOffCreateSchema>;
export type TimeOffUpdateInput = Partial<z.input<typeof timeOffCreateSchema>>;

export const capacityProfileUpsertSchema = z.object({
  weekly_capacity_minutes: z.number().int().min(60).max(10080),
  daily_capacity_minutes: z.number().int().min(30).max(1440),
  working_days: z
    .array(z.number().int().min(0).max(6))
    .min(1, "حداقل یک روز کاری انتخاب کنید"),
  notes: z.string().optional().or(z.literal("")),
});

export type CapacityProfileUpsertParsed = z.output<
  typeof capacityProfileUpsertSchema
>;