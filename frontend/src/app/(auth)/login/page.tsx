import type { Metadata } from "next";
import { LoginForm } from "@/modules/accounts/components/login-form";

export const metadata: Metadata = { title: "ورود" };

export default function LoginPage() {
  return <LoginForm />;
}