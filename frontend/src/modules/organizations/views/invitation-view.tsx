"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/core/auth/auth-provider";
import type { AuthUser } from "@/core/auth/types";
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
import { saasMembersApi } from "../api/saas-members.api";

export function InvitationView({ token }: { token: string }) {
  const router = useRouter();
  const {
    isAuthenticated,
    isLoading: authLoading,
    organizations,
    reload,
    switchOrganization,
  } = useAuth();
  const queryClient = useQueryClient();
  const organizationIdsBeforeAccept = useRef<string[]>([]);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [registered, setRegistered] = useState(false);

  const inspectionQuery = useQuery({
    queryKey: ["invitation-inspection", token],
    queryFn: () => saasMembersApi.inspectInvitation(token),
    enabled: !!token,
    retry: false,
    staleTime: 0,
  });

  const acceptMutation = useMutation({
    mutationFn: () => saasMembersApi.acceptInvitation(token),
    onSuccess: async () => {
      await reload();
      const session = queryClient.getQueryData<AuthUser>(["auth", "me"]);
      const targetOrganizations = session?.organizations.filter(
        (organization) =>
          !organizationIdsBeforeAccept.current.includes(
            organization.organization_id,
          ) &&
          organization.name === inspectionQuery.data?.organization_name,
      );
      const targetOrganization =
        targetOrganizations?.length === 1 ? targetOrganizations[0] : undefined;
      if (targetOrganization) {
        switchOrganization(targetOrganization.organization_id);
      }
      router.replace("/dashboard/settings/members");
    },
  });

  const registerMutation = useMutation({
    mutationFn: () =>
      saasMembersApi.registerFromInvitation({
        token,
        username: username.trim(),
        password,
        password_confirm: passwordConfirm,
      }),
    onSuccess: () => setRegistered(true),
  });

  async function handleRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (password !== passwordConfirm) {
      registerMutation.reset();
      setPasswordConfirm("");
      return;
    }
    registerMutation.mutate();
  }

  const error =
    inspectionQuery.error ?? acceptMutation.error ?? registerMutation.error;
  const errorMessage =
    error instanceof ApiError
      ? error.message
      : error instanceof Error
        ? error.message
        : null;
  const registerErrors =
    registerMutation.error instanceof ApiError
      ? registerMutation.error.fieldErrors
      : {};

  if (inspectionQuery.isPending || authLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>بررسی دعوت‌نامه</CardTitle>
          <CardDescription>در حال بررسی اعتبار دعوت‌نامه…</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (!inspectionQuery.data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>دعوت‌نامه در دسترس نیست</CardTitle>
          <CardDescription>
            دعوت‌نامه معتبر نیست، منقضی شده یا قبلاً استفاده شده است.
          </CardDescription>
        </CardHeader>
        {errorMessage && (
          <CardContent>
            <p role="alert" className="text-sm text-destructive">
              {errorMessage}
            </p>
          </CardContent>
        )}
        <CardFooter className="justify-center">
          <Button asChild variant="outline">
            <Link href="/login">رفتن به ورود</Link>
          </Button>
        </CardFooter>
      </Card>
    );
  }

  const inspection = inspectionQuery.data;

  if (registered) {
    return (
      <Card>
        <CardHeader className="text-center">
          <CardTitle>عضویت ثبت شد</CardTitle>
          <CardDescription>
            حساب شما ساخته و به سازمان «{inspection.organization_name}» اضافه
            شد. برای ادامه وارد حساب شوید.
          </CardDescription>
        </CardHeader>
        <CardFooter className="justify-center">
          <Button asChild>
            <Link href="/login">ورود به حساب</Link>
          </Button>
        </CardFooter>
      </Card>
    );
  }

  if (isAuthenticated) {
    return (
      <Card>
        <CardHeader className="text-center">
          <CardTitle>دعوت به سازمان</CardTitle>
          <CardDescription>
            با پذیرش دعوت، به «{inspection.organization_name}» می‌پیوندید.
            دسترسی‌های محصول جداگانه مدیریت می‌شوند.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {errorMessage && (
            <p role="alert" className="text-sm text-destructive">
              {errorMessage}
            </p>
          )}
          <Button
            className="w-full"
            onClick={() => {
              organizationIdsBeforeAccept.current = organizations.map(
                (organization) => organization.organization_id,
              );
              acceptMutation.mutate();
            }}
            disabled={acceptMutation.isPending}
          >
            {acceptMutation.isPending ? "در حال پذیرش..." : "پذیرش دعوت"}
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!inspection.registration_allowed) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>برای پذیرش دعوت وارد شوید</CardTitle>
          <CardDescription>
            این دعوت برای حساب موجود است. ابتدا با همان حساب وارد شوید و سپس
            دوباره لینک دعوت را باز کنید.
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
    <Card>
      <CardHeader className="text-center">
        <CardTitle>پیوستن به سازمان</CardTitle>
        <CardDescription>
          برای عضویت در «{inspection.organization_name}» حساب کاربری بسازید.
          این دعوت تا{" "}
          {new Date(inspection.expires_at).toLocaleDateString("fa-IR")} معتبر
          است.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleRegister} className="grid gap-4" noValidate>
          <div className="grid gap-2">
            <Label htmlFor="invite-username">نام کاربری</Label>
            <Input
              id="invite-username"
              autoComplete="username"
              dir="ltr"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              maxLength={150}
              required
              disabled={registerMutation.isPending}
            />
            {registerErrors.username && (
              <p className="text-xs text-destructive">
                {registerErrors.username}
              </p>
            )}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="invite-password">رمز عبور</Label>
            <Input
              id="invite-password"
              type="password"
              autoComplete="new-password"
              dir="ltr"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              disabled={registerMutation.isPending}
            />
            {registerErrors.password && (
              <p className="text-xs text-destructive">
                {registerErrors.password}
              </p>
            )}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="invite-password-confirm">تکرار رمز عبور</Label>
            <Input
              id="invite-password-confirm"
              type="password"
              autoComplete="new-password"
              dir="ltr"
              value={passwordConfirm}
              onChange={(event) => setPasswordConfirm(event.target.value)}
              required
              disabled={registerMutation.isPending}
            />
            {registerErrors.password_confirm && (
              <p className="text-xs text-destructive">
                {registerErrors.password_confirm}
              </p>
            )}
          </div>
          {errorMessage && (
            <p role="alert" className="text-sm text-destructive">
              {errorMessage}
            </p>
          )}
          {password !== passwordConfirm && passwordConfirm && (
            <p role="alert" className="text-xs text-destructive">
              تکرار رمز عبور یکسان نیست.
            </p>
          )}
          <Button
            type="submit"
            className="w-full"
            disabled={
              registerMutation.isPending ||
              !username.trim() ||
              !password ||
              !passwordConfirm ||
              password !== passwordConfirm
            }
          >
            {registerMutation.isPending
              ? "در حال ایجاد حساب و عضویت..."
              : "ساخت حساب و پیوستن"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
