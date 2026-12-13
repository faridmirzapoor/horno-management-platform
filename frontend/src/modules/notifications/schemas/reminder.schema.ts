import { z } from "zod";

export const reminderCreateSchema = z.object({
  target_type: z.enum(["task", "project"]),
  task_id: z.number().int().positive().nullable().optional(),
  project_id: z.number().int().positive().nullable().optional(),
  recipient_id: z.number().int().positive().nullable().optional(),
  trigger_type: z
    .enum(["before_deadline", "at_deadline", "after_deadline", "custom_datetime"])
    .optional(),
  offset_minutes: z.number().int().min(1).max(525600).nullable().optional(),
  remind_at: z.string().nullable().optional(),
  title: z.string().max(250).optional().or(z.literal("")),
  message: z.string().optional().or(z.literal("")),
});

export type ReminderCreateParsed = z.output<typeof reminderCreateSchema>;

export const reminderUpdateSchema = z.object({
  trigger_type: z
    .enum(["before_deadline", "at_deadline", "after_deadline", "custom_datetime"])
    .optional(),
  offset_minutes: z.number().int().min(0).max(525600).nullable().optional(),
  remind_at: z.string().nullable().optional(),
  title: z.string().max(250).optional(),
  message: z.string().optional(),
  status: z.enum(["pending", "cancelled"]).optional(),
});

export type ReminderUpdateInput = z.input<typeof reminderUpdateSchema>;