"use client";

import { useState } from "react";
import Link from "next/link";
import { KeyRound, Shield, User } from "lucide-react";
import { useAuth } from "@/core/auth/auth-provider";
import { ApiError } from "@/shared/api/client";
import { Button } from "@/shared/ui/button";
import { Skeleton } from "@/shared/ui/skeleton";
import { useUpdateProfile } from "../hooks/use-update-profile";
import { ProfileForm } from "../components/profile-form";
import { AccountSecurityPanel } from "../components/account-security-panel";
import type { UpdateProfileInput } from "../api/profile.api";

type Tab = "profile" | "security";

export function ProfileView() {
  const { user, organization, isLoading } = useAuth();
  const updateMut = useUpdateProfile();
  const [tab, setTab] = useState<Tab>("profile");

  if (isLoading || !user) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  const handleSubmit = (input: UpdateProfileInput) => {
    updateMut.mutate(input);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold">پروفایل و امنیت حساب</h1>
        <p className="text-xs text-muted-foreground">
          اطلاعات هویتی و نشست‌های حساب شما
        </p>
      </div>

      <div className="flex gap-1 border-b">
        <TabButton
          active={tab === "profile"}
          onClick={() => setTab("profile")}
          icon={User}
          label="اطلاعات حساب"
        />
        <TabButton
          active={tab === "security"}
          onClick={() => setTab("security")}
          icon={Shield}
          label="امنیت"
        />
      </div>

      {tab === "profile" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_320px]">
          <div className="rounded-xl border bg-card p-4">
            <ProfileForm
              key={`${user.id}:${user.first_name}:${user.last_name}`}
              user={user}
              onSubmit={handleSubmit}
              isSubmitting={updateMut.isPending}
              errorMessage={
                updateMut.error instanceof ApiError
                  ? updateMut.error.message
                  : null
              }
              fieldErrors={
                updateMut.error instanceof ApiError
                  ? updateMut.error.fieldErrors
                  : undefined
              }
            />
          </div>

          <div className="space-y-4">
            <section className="rounded-xl border bg-card p-4 text-sm">
              <h2 className="mb-2 font-semibold">سازمان فعال</h2>
              {organization ? (
                <dl className="space-y-2 text-xs">
                  <InfoRow label="نام" value={organization.name} />
                  <InfoRow label="نقش" value={organization.role} />
                  <InfoRow
                    label="شناسه"
                    value={organization.organization_id}
                    dir="ltr"
                  />
                </dl>
              ) : (
                <p className="text-xs text-muted-foreground">
                  این حساب هنوز عضو سازمانی نیست.
                </p>
              )}
            </section>

            <section className="rounded-xl border bg-card p-4">
              <h2 className="mb-2 text-sm font-semibold">رمز عبور</h2>
              <p className="mb-3 text-xs text-muted-foreground">
                برای ایمن نگه‌داشتن حساب، رمز عبور خود را مدیریت کنید.
              </p>
              <Button asChild variant="outline" size="sm">
                <Link href="/change-password">
                  <KeyRound className="me-1 h-4 w-4" />
                  تغییر رمز
                </Link>
              </Button>
            </section>

            <section className="rounded-xl border bg-card p-4 text-xs">
              <h2 className="mb-2 font-semibold">شناسه حساب</h2>
              <p className="break-all font-mono" dir="ltr">
                {user.id}
              </p>
            </section>
          </div>
        </div>
      )}

      {tab === "security" && <AccountSecurityPanel />}
    </div>
  );
}

function InfoRow({
  label,
  value,
  dir,
}: {
  label: string;
  value: string;
  dir?: "ltr" | "rtl";
}) {
  return (
    <div className="flex justify-between gap-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="break-all text-end" dir={dir}>
        {value}
      </dd>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon: Icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: typeof User;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-3 py-2 text-sm transition-colors ${
        active
          ? "border-b-2 border-primary font-medium text-foreground"
          : "text-muted-foreground hover:text-foreground"
      }`}
    >
      <Icon className="h-4 w-4" />
      {label}
    </button>
  );
}
