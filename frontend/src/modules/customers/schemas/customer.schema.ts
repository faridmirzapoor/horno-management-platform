import { z } from "zod";

const optionalEmail = z
  .string()
  .email("ایمیل معتبر نیست")
  .optional()
  .or(z.literal(""))
  .transform((v) => (v ? v : undefined));

export const customerCreateSchema = z.object({
  name: z.string().min(1, "نام مشتری الزامی است").max(150),
  code: z.string().max(50).optional().or(z.literal("")),
  company_name: z.string().max(150).optional().or(z.literal("")),
  phone: z
    .string()
    .optional()
    .or(z.literal(""))
    .transform((v) => (v ? v : undefined)),
  email: optionalEmail,
  notes: z.string().optional().or(z.literal("")),
});

export type CustomerCreateParsed = z.output<typeof customerCreateSchema>;
export type CustomerUpdateInput = Partial<z.input<typeof customerCreateSchema>>;

/** برای فرم پورتال مشتری */
export const customerPortalSchema = z.object({
  phone: z
    .string()
    .optional()
    .or(z.literal(""))
    .transform((v) => (v ? v : undefined)),
  username: z.string().max(150).optional().or(z.literal("")),
  password: z.string().optional().or(z.literal("")),
  must_change_password: z.boolean().optional(),
});

export type CustomerPortalParsed = z.output<typeof customerPortalSchema>;