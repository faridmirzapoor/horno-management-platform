import { z } from "zod";
import { PROJECT_PRIORITIES, PROJECT_STATUSES } from "../types/project";

const optionalDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "تاریخ باید به شکل YYYY-MM-DD باشد")
  .optional()
  .or(z.literal(""))
  .transform((v) => (v ? v : undefined));

/** schema پایه — بدون refine، تا بتوان از آن برای ساخت و ویرایش استفاده کرد. */
const projectBaseSchema = z.object({
  name: z.string().min(1, "نام پروژه الزامی است").max(200),
  code: z.string().max(32).optional().or(z.literal("")),
  description: z.string().optional().or(z.literal("")),
  status: z.enum(PROJECT_STATUSES).optional(),
  priority: z.enum(PROJECT_PRIORITIES).optional(),
  customer_id: z.number().int().positive().nullable().optional(),
  manager_id: z.number().int().positive().nullable().optional(),
  start_date: optionalDate,
  due_date: optionalDate,
  member_ids: z.array(z.number().int().positive()).optional(),
});

/** schema ساخت — با اعتبارسنجی بازهٔ تاریخ. */
export const projectCreateSchema = projectBaseSchema.refine(
  (v) => {
    if (!v.start_date || !v.due_date) return true;
    return v.start_date <= v.due_date;
  },
  { message: "تاریخ شروع نباید بعد از موعد تحویل باشد", path: ["due_date"] },
);

export type ProjectCreateInput = z.input<typeof projectCreateSchema>;
export type ProjectCreateParsed = z.output<typeof projectCreateSchema>;

/** schema ویرایش — همه فیلدها اختیاری، بدون refine (چون مقادیر جزئی ممکن است). */
export const projectUpdateSchema = projectBaseSchema.partial();
export type ProjectUpdateInput = z.input<typeof projectUpdateSchema>;