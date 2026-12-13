import { z } from "zod";
import { CONTENT_STATUSES } from "../types/content";

export const contentCreateSchema = z.object({
  title: z.string().min(1, "عنوان کانتنت الزامی است").max(200),
  code: z.string().max(32).optional().or(z.literal("")),
  description: z.string().optional().or(z.literal("")),
  status: z.enum(CONTENT_STATUSES).optional(),
  due_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .or(z.literal(""))
    .transform((v) => (v ? v : undefined)),
  order: z.number().int().min(0).optional(),
});

export type ContentCreateInput = z.input<typeof contentCreateSchema>;
export type ContentCreateParsed = z.output<typeof contentCreateSchema>;

export const contentUpdateSchema = contentCreateSchema.partial();
export type ContentUpdateInput = z.input<typeof contentUpdateSchema>;