import { z } from "zod";

export const memberCreateSchema = z.object({
  first_name: z.string().min(1, "نام الزامی است").max(150),
  last_name: z.string().max(150).optional().or(z.literal("")),
  phone: z.string().min(1, "شماره موبایل الزامی است"),
  email: z
    .string()
    .email("ایمیل معتبر نیست")
    .optional()
    .or(z.literal(""))
    .transform((v) => (v ? v : undefined)),
  username: z.string().max(150).optional().or(z.literal("")),
  password: z.string().min(6, "رمز حداقل ۶ کاراکتر است").optional().or(z.literal("")),
  national_code: z.string().max(10).optional().or(z.literal("")),
  must_change_password: z.boolean().optional(),
  role_ids: z.array(z.number().int().positive()).optional(),
});

export type MemberCreateParsed = z.output<typeof memberCreateSchema>;

export const memberUpdateSchema = z.object({
  status: z.enum(["active", "suspended"]).optional(),
  role_ids: z.array(z.number().int().positive()).optional(),
});

export type MemberUpdateInput = z.input<typeof memberUpdateSchema>;

export const resetPasswordSchema = z
  .object({
    new_password: z.string().min(6, "رمز حداقل ۶ کاراکتر است"),
    new_password_confirm: z.string().min(1),
    must_change_password: z.boolean().optional(),
  })
  .refine((v) => v.new_password === v.new_password_confirm, {
    message: "رمز و تکرار آن یکسان نیستند",
    path: ["new_password_confirm"],
  });

export type ResetPasswordParsed = z.output<typeof resetPasswordSchema>;