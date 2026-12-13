import { z } from "zod";

export const roleCreateSchema = z.object({
  name: z.string().min(1, "نام نقش الزامی است").max(100),
  slug: z
    .string()
    .max(120)
    .regex(/^[-\w]*$/, "فقط حروف، اعداد، خط تیره و زیرخط مجاز است")
    .optional()
    .or(z.literal("")),
  description: z.string().optional().or(z.literal("")),
  is_active: z.boolean().optional(),
  permission_codes: z.array(z.string()).optional(),
});

export type RoleCreateParsed = z.output<typeof roleCreateSchema>;
export type RoleUpdateInput = Partial<z.input<typeof roleCreateSchema>>;