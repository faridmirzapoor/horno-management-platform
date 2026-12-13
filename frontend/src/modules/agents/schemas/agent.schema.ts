import { z } from "zod";

export const agentCreditUpdateSchema = z.object({
  balance: z
    .number({ error: "عدد وارد کنید" })
    .int("عدد صحیح وارد کنید")
    .min(0, "موجودی نمی‌تواند منفی باشد")
    .max(2147483647, "عدد بیش از حد بزرگ است"),
});

export type AgentCreditUpdateParsed = z.output<typeof agentCreditUpdateSchema>;
