import { z } from "zod";

export const sendMessageSchema = z.object({
  recipient_id: z.number().int().positive(),
  title: z.string().min(1, "عنوان الزامی است").max(250),
  body: z.string().optional().or(z.literal("")),
  action_url: z.string().max(300).optional().or(z.literal("")),
});

export type SendMessageParsed = z.output<typeof sendMessageSchema>;

export const sendNotificationSchema = z
  .object({
    title: z.string().min(1, "عنوان الزامی است").max(250),
    body: z.string().optional().or(z.literal("")),
    event_type: z.string().optional(),
    recipient_ids: z.array(z.number().int().positive()).optional(),
    role_ids: z.array(z.number().int().positive()).optional(),
    all_members: z.boolean().optional(),
    action_url: z.string().max(300).optional().or(z.literal("")),
  })
  .refine(
    (v) =>
      v.all_members ||
      (v.recipient_ids && v.recipient_ids.length > 0) ||
      (v.role_ids && v.role_ids.length > 0),
    { message: "حداقل یک دریافت‌کننده انتخاب کنید", path: ["recipient_ids"] },
  );

export type SendNotificationParsed = z.output<typeof sendNotificationSchema>;

export const preferencesSchema = z.object({
  in_app_enabled: z.boolean().optional(),
  email_enabled: z.boolean().optional(),
  sms_enabled: z.boolean().optional(),
  muted_events: z.array(z.string()).optional(),
});

export type PreferencesParsed = z.output<typeof preferencesSchema>;