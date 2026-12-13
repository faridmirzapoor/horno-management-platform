"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/core/auth/auth-provider";
import type { OrganizationSummary } from "@/core/auth/types";
import { ApiError } from "@/shared/api/client";
import { toLatinDigits } from "@/shared/lib/format";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";

function safeNext(): string {
  if (typeof window === "undefined") return "/dashboard";
  const next = new URLSearchParams(window.location.search).get("next");
  // فقط مسیر داخلی؛ «//» و «\» می‌توانند به دامنهٔ بیرونی تعبیر شوند
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) return "/dashboard";
  return next;
}

export function LoginForm() {
  const router = useRouter();
  const { login, switchOrganization } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [orgChoices, setOrgChoices] = useState<OrganizationSummary[] | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (pending) return;

    const normalizedUsername = toLatinDigits(username.trim());
    if (!normalizedUsername || !password) {
      setError("نام کاربری و رمز عبور را وارد کنید");
      return;
    }

    setError(null);
    setPending(true);
    try {
      const currentUser = await login(normalizedUsername, password);
      if (currentUser.organizations.length > 1) {
        setOrgChoices(currentUser.organizations);
        setPending(false);
        return;
      }
      router.replace(
        currentUser.organizations.length === 0
          ? "/dashboard/profile"
          : safeNext(),
      );
    } catch (err) {
      if (err instanceof ApiError) {
        setError(
          err.status === 401 || err.status === 400
            ? "نام کاربری یا رمز عبور اشتباه است"
            : err.message,
        );
      } else {
        setError("خطای غیرمنتظره‌ای رخ داد");
      }
      setPending(false);
    }
  }

  function chooseOrg(orgId: string) {
    switchOrganization(orgId);
    router.replace(safeNext());
  }

  if (orgChoices) {
    return (
      <div className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-semibold">سازمان را انتخاب کنید</h2>
          <p className="text-sm text-muted-foreground">شما عضو چند سازمان هستید. هر زمان می‌توانید سازمان را عوض کنید.</p>
        </div>
        <div className="grid gap-2">
          {orgChoices.map((o) => (
            <button
              key={o.organization_id}
              type="button"
              onClick={() => chooseOrg(o.organization_id)}
              className="flex w-full items-center justify-between gap-3 rounded-lg border px-3 py-3 text-start text-sm transition-colors hover:border-primary hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="font-medium">{o.name}</span>
              <span className="text-xs text-muted-foreground">
                {o.is_owner ? "مالک" : o.role}
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <div className="space-y-2">
        <Label htmlFor="username">نام کاربری</Label>
        <Input
          id="username"
          autoComplete="username"
          inputMode="text"
          dir="ltr"
          className="text-start"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          disabled={pending}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">رمز عبور</Label>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          dir="ltr"
          className="text-start"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={pending}
        />
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "در حال ورود..." : "ورود"}
      </Button>

      <p className="text-center text-xs text-muted-foreground">
        حساب ندارید؟{" "}
        <Link href="/register" className="font-medium text-primary hover:underline">
          ثبت‌نام کنید
        </Link>
      </p>
    </form>
  );
}