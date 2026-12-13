"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { authApi } from "@/core/auth/auth.api";
import { ApiError } from "@/shared/api/client";
import { Button } from "@/shared/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";

export function RegisterForm() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [registered, setRegistered] = useState(false);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    setError(null);
    setFieldErrors({});
    if (password !== passwordConfirm) {
      setFieldErrors({ password_confirm: "تکرار رمز با رمز عبور یکسان نیست." });
      return;
    }

    setPending(true);
    try {
      await authApi.register({
        username: username.trim(),
        password,
        password_confirm: passwordConfirm,
      });
      setRegistered(true);
    } catch (cause) {
      if (cause instanceof ApiError) {
        setError(cause.message);
        setFieldErrors(cause.fieldErrors);
      } else {
        setError("ثبت‌نام انجام نشد. دوباره تلاش کنید.");
      }
    } finally {
      setPending(false);
    }
  }

  if (registered) {
    return (
      <Card className="shadow-none">
        <CardHeader className="text-center">
          <CardTitle className="text-xl">حساب ساخته شد</CardTitle>
          <CardDescription>
            برای ورود با نام کاربری و رمز عبورتان وارد شوید.
          </CardDescription>
        </CardHeader>
        <CardFooter className="justify-center">
          <Button asChild>
            <Link href="/login">رفتن به صفحهٔ ورود</Link>
          </Button>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card className="shadow-none">
      <CardHeader className="text-center">
        <CardTitle className="text-xl">ساخت حساب کاربری</CardTitle>
        <CardDescription>نام کاربری و رمز عبور را وارد کنید.</CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={onSubmit} className="grid gap-4" noValidate>
          <div className="grid gap-2">
            <Label htmlFor="username">نام کاربری</Label>
            <Input
              id="username"
              name="username"
              autoComplete="username"
              dir="ltr"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              maxLength={150}
              required
              disabled={pending}
              aria-invalid={!!fieldErrors.username}
            />
            {fieldErrors.username && (
              <p className="text-xs text-destructive">{fieldErrors.username}</p>
            )}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="password">رمز عبور</Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              dir="ltr"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              disabled={pending}
              aria-invalid={!!fieldErrors.password}
            />
            {fieldErrors.password && (
              <p className="text-xs text-destructive">{fieldErrors.password}</p>
            )}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="password_confirm">تکرار رمز عبور</Label>
            <Input
              id="password_confirm"
              name="password_confirm"
              type="password"
              autoComplete="new-password"
              dir="ltr"
              value={passwordConfirm}
              onChange={(event) => setPasswordConfirm(event.target.value)}
              required
              disabled={pending}
              aria-invalid={!!fieldErrors.password_confirm}
            />
            {fieldErrors.password_confirm && (
              <p className="text-xs text-destructive">
                {fieldErrors.password_confirm}
              </p>
            )}
          </div>

          {error && (
            <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          )}

          <Button type="submit" className="mt-2 w-full" disabled={pending}>
            {pending ? "در حال ساخت حساب..." : "ثبت‌نام"}
          </Button>
        </form>
      </CardContent>

      <CardFooter className="justify-center text-muted-foreground">
        حساب دارید؟
        <Link href="/login" className="ms-1 font-medium text-primary hover:underline">
          وارد شوید
        </Link>
      </CardFooter>
    </Card>
  );
}
