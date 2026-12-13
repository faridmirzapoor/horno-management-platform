"use client";

import { useState, type FormEvent } from "react";
import { UserPlus } from "lucide-react";
import { ApiError } from "@/shared/api/client";
import { toLatinDigits } from "@/shared/lib/format";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/shared/ui/sheet";
import { useAddMember, useRoles } from "../hooks";

const INITIAL = {
  first_name: "",
  last_name: "",
  phone: "",
  username: "",
  email: "",
  national_code: "",
  password: "",
  must_change_password: true,
  role_ids: [] as number[],
};

type FormState = typeof INITIAL;

export function AddMemberSheet() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<FormState>(INITIAL);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const roles = useRoles(open);
  const addMember = useAddMember();

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: "" }));
  };

  const toggleRole = (id: number) =>
    set("role_ids", form.role_ids.includes(id) ? form.role_ids.filter((r) => r !== id) : [...form.role_ids, id]);

  function validate(phone: string): Record<string, string> {
    const e: Record<string, string> = {};
    if (!form.first_name.trim() && !form.last_name.trim()) e.first_name = "نام یا نام خانوادگی را وارد کنید";
    if (!/^09\d{9}$/.test(phone)) e.phone = "شماره موبایل معتبر نیست (مثال: 09123456789)";
    if (form.password.length < 8) e.password = "رمز عبور حداقل ۸ کاراکتر باشد";
    if (form.username && !/^[\w.@+-]+$/.test(form.username)) e.username = "نام کاربری فقط حروف لاتین، عدد و . _ - + @ باشد";
    return e;
  }

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    setFormError(null);

    const phone = toLatinDigits(form.phone.trim());
    const v = validate(phone);
    if (Object.keys(v).length) {
      setErrors(v);
      return;
    }

    try {
      await addMember.mutateAsync({
        phone,
        username: toLatinDigits(form.username.trim()) || phone,
        password: form.password,
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        email: form.email.trim() || null,
        national_code: toLatinDigits(form.national_code.trim()) || null,
        must_change_password: form.must_change_password,
        role_ids: form.role_ids,
      });
      setForm(INITIAL);
      setErrors({});
      setOpen(false);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(err.fieldErrors);
        setFormError(Object.keys(err.fieldErrors).length ? null : err.message);
      } else {
        setFormError("خطای غیرمنتظره‌ای رخ داد");
      }
    }
  }

  const field = (id: keyof FormState & string, label: string, opts: { type?: string; ltr?: boolean; optional?: boolean } = {}) => (
    <div className="space-y-1.5">
      <Label htmlFor={id}>
        {label}
        {opts.optional && <span className="ms-1 text-xs text-muted-foreground">(اختیاری)</span>}
      </Label>
      <Input
        id={id}
        type={opts.type ?? "text"}
        dir={opts.ltr ? "ltr" : undefined}
        className={opts.ltr ? "text-start" : undefined}
        value={form[id] as string}
        onChange={(e) => set(id, e.target.value as never)}
        disabled={addMember.isPending}
        aria-invalid={!!errors[id]}
      />
      {errors[id] && <p className="text-xs text-destructive">{errors[id]}</p>}
    </div>
  );

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button className="gap-2">
          <UserPlus className="size-4" />
          عضو جدید
        </Button>
      </SheetTrigger>

      <SheetContent side="left" className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle>افزودن عضو جدید</SheetTitle>
          <SheetDescription>اگر کاربر با این شماره وجود داشته باشد، به سازمان اضافه می‌شود؛ در غیر این صورت حساب جدید ساخته می‌شود.</SheetDescription>
        </SheetHeader>

        <form onSubmit={onSubmit} className="space-y-4 px-4 pb-6" noValidate>
          <div className="grid grid-cols-2 gap-3">
            {field("first_name", "نام")}
            {field("last_name", "نام خانوادگی")}
          </div>
          {field("phone", "شماره موبایل", { ltr: true })}
          {field("username", "نام کاربری", { ltr: true, optional: true })}
          {field("password", "رمز عبور اولیه", { type: "password", ltr: true })}
          {field("email", "ایمیل", { ltr: true, optional: true })}
          {field("national_code", "کد ملی", { ltr: true, optional: true })}

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">نقش‌ها</legend>
            {roles.isPending ? (
              <p className="text-xs text-muted-foreground">در حال دریافت نقش‌ها...</p>
            ) : roles.error ? (
              <p className="text-xs text-destructive">دریافت نقش‌ها ممکن نشد: {roles.error.message}</p>
            ) : (
              <div className="grid gap-2">
                {roles.data?.results
                  .filter((r) => r.is_active)
                  .map((r) => (
                    <label key={r.id} className="flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                      <input
                        type="checkbox"
                        className="size-4 accent-[var(--primary)]"
                        checked={form.role_ids.includes(r.id)}
                        onChange={() => toggleRole(r.id)}
                      />
                      {r.name}
                    </label>
                  ))}
              </div>
            )}
            {errors.role_ids && <p className="text-xs text-destructive">{errors.role_ids}</p>}
          </fieldset>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="size-4 accent-[var(--primary)]"
              checked={form.must_change_password}
              onChange={(e) => set("must_change_password", e.target.checked)}
            />
            کاربر در اولین ورود رمز را تغییر دهد
          </label>

          {formError && (
            <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {formError}
            </p>
          )}

          <Button type="submit" className="w-full" disabled={addMember.isPending}>
            {addMember.isPending ? "در حال ثبت..." : "ثبت عضو"}
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
}