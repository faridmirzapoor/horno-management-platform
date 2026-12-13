"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/core/auth/auth-provider";
import { ApiError } from "@/shared/api/client";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";

const INITIAL = {
  current_password: "",
  new_password: "",
  new_password_confirm: "",
};
type FormState = typeof INITIAL;

export function ChangePasswordForm() {
  const router = useRouter();
  const { isLoading, isAuthenticated, changePassword, logout } = useAuth();

  const [form, setForm] = useState<FormState>(INITIAL);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) router.replace("/login");
  }, [isLoading, isAuthenticated, router]);

  const set = (key: keyof FormState, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: "" }));
  };

  function validate(): Record<string, string> {
    const e: Record<string, string> = {};
    if (!form.current_password) e.current_password = "رمز فعلی را وارد کنید";
    if (!form.new_password) e.new_password = "رمز جدید را وارد کنید";
    else if (form.new_password === form.current_password) e.new_password = "رمز جدید باید با رمز فعلی متفاوت باشد";
    if (form.new_password_confirm !== form.new_password) e.new_password_confirm = "تکرار رمز با رمز جدید یکسان نیست";
    return e;
  }

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    if (pending) return;
    setFormError(null);

    const v = validate();
    if (Object.keys(v).length) {
      setErrors(v);
      return;
    }

    setPending(true);
    try {
      await changePassword(form);
      router.replace("/dashboard/profile");
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(err.fieldErrors);
        setFormError(Object.keys(err.fieldErrors).length ? null : err.message);
      } else {
        setFormError("خطای غیرمنتظره‌ای رخ داد");
      }
      setPending(false);
    }
  }

  async function handleLogout() {
    try {
      await logout();
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "خروج از حساب انجام نشد.",
      );
    }
  }

  const field = (id: keyof FormState, label: string, autoComplete: string) => (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type="password"
        dir="ltr"
        className="text-start"
        autoComplete={autoComplete}
        value={form[id]}
        onChange={(e) => set(id, e.target.value)}
        disabled={pending}
        aria-invalid={!!errors[id]}
      />
      {errors[id] && <p className="text-xs text-destructive">{errors[id]}</p>}
    </div>
  );

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <div className="space-y-1">
        <h2 className="font-semibold">تغییر رمز عبور</h2>
        <p className="text-sm text-muted-foreground">
          رمز فعلی و رمز جدید را وارد کنید.
        </p>
      </div>

      {field("current_password", "رمز فعلی", "current-password")}
      {field("new_password", "رمز جدید", "new-password")}
      {field("new_password_confirm", "تکرار رمز جدید", "new-password")}

      {formError && (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {formError}
        </p>
      )}

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "در حال ذخیره..." : "ذخیرهٔ رمز جدید"}
      </Button>

      <button type="button" onClick={() => void handleLogout()} className="block w-full text-center text-sm text-muted-foreground underline">
        خروج از حساب
      </button>
    </form>
  );
}