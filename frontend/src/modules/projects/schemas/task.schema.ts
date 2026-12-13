import { z } from "zod";
import { TASK_PRIORITIES } from "../types/task";

const optionalDateTime = z
  .string()
  .optional()
  .or(z.literal(""))
  .transform((v) => (v ? v : undefined));

export const taskCreateSchema = z.object({
  title: z.string().min(1, "عنوان تسک الزامی است").max(250),
  description: z.string().optional().or(z.literal("")),
  code: z.string().max(32).optional().or(z.literal("")),
  priority: z.enum(TASK_PRIORITIES).optional(),
  content_id: z.number().int().positive().nullable().optional(),
  parent_id: z.number().int().positive().nullable().optional(),
  assignee_id: z.number().int().positive().nullable().optional(),
  due_date: optionalDateTime,
  estimated_minutes: z.number().int().positive().nullable().optional(),
  order: z.number().int().min(0).optional(),
});

export type TaskCreateInput = z.input<typeof taskCreateSchema>;
export type TaskCreateParsed = z.output<typeof taskCreateSchema>;

export const taskUpdateSchema = taskCreateSchema.partial();
export type TaskUpdateInput = z.input<typeof taskUpdateSchema>;