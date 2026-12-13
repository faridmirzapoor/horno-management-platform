import type { Metadata } from "next";
import { ChangePasswordForm } from "@/modules/accounts/components/change-password-form";

export const metadata: Metadata = { title: "تغییر رمز عبور" };

export default function ChangePasswordPage() {
  return <ChangePasswordForm />;
}