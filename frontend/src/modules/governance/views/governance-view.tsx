"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "@/core/auth/auth-provider";
import { ApiError } from "@/shared/api/client";
import { PageHeader } from "@/shared/components/page-header";
import { PageSkeleton } from "@/shared/components/page-skeleton";
import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { saasOrganizationsApi } from "@/modules/organizations/api/saas-organizations.api";
import { ServiceManagerAssignments } from "../components/service-manager-assignments";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function GovernanceView() {
  const { isLoading, isOwner, reload } = useAuth();
  const [targetUserId, setTargetUserId] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const mutation = useMutation({
    mutationFn: () =>
      saasOrganizationsApi.transferPlatformOwnership({
        user_id: targetUserId.trim(),
        current_password: currentPassword,
      }),
    onSuccess: async () => {
      setConfirmOpen(false);
      setCurrentPassword("");
      await reload();
    },
  });

  if (isLoading) return <PageSkeleton variant="detail" />;
  if (!isOwner) {
    return (
      <div className="rounded-xl border p-6 text-center text-sm text-muted-foreground">
        این بخش فقط برای مالک پلتفرم در دسترس است.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="حاکمیت پلتفرم"
        description="عملیات مالکیت سراسری با تأیید رمز حساب."
      />
      <section className="space-y-4 rounded-xl border border-destructive/30 p-4">
        <div>
          <h2 className="font-semibold">انتقال مالکیت پلتفرم</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            کاربر مقصد باید فعال باشد. این عملیات نقش مالک پلتفرم شما را منتقل
            کرده و نقش‌های مدیر سراسری شما را حذف می‌کند؛ Django staff یا
            superuser اعطا نمی‌شود. انتقال مالکیت، مجوز داخلی محصولات یا عضویت
            سازمانی ایجاد نمی‌کند.
          </p>
        </div>
        <div className="max-w-xl space-y-3">
          <div className="space-y-2">
            <Label htmlFor="platform-owner-target">شناسهٔ کاربر مقصد (UUID)</Label>
            <Input
              id="platform-owner-target"
              value={targetUserId}
              onChange={(event) => setTargetUserId(event.target.value.trim())}
              dir="ltr"
              autoComplete="off"
              placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
              disabled={mutation.isPending}
              aria-invalid={!!targetUserId && !UUID_PATTERN.test(targetUserId)}
            />
            <p className="text-xs text-muted-foreground">
              API فهرست سراسری کاربران فعال ارائه نمی‌دهد؛ UUID را از منبع
              مطمئن بردارید و پیش از ادامه بررسی کنید.
            </p>
          </div>
          {mutation.error && (
            <p role="alert" className="text-sm text-destructive">
              {mutation.error instanceof ApiError || mutation.error instanceof Error
                ? mutation.error.message
                : "انتقال مالکیت پلتفرم انجام نشد."}
            </p>
          )}
          <Button
            variant="destructive"
            disabled={
              mutation.isPending ||
              !UUID_PATTERN.test(targetUserId) ||
              !targetUserId
            }
            onClick={() => {
              mutation.reset();
              setConfirmOpen(true);
            }}
          >
            انتقال مالکیت پلتفرم
          </Button>
        </div>
      </section>

      <section className="space-y-3 rounded-xl border p-4">
        <div>
          <h2 className="font-semibold">مدیران سراسری سرویس</h2>
          <p className="text-sm text-muted-foreground">
            انتساب مدیر برای سرویس‌های منتخب در سطح پلتفرم.
          </p>
        </div>
        <ServiceManagerAssignments organizationId={null} />
      </section>

      <Dialog
        open={confirmOpen}
        onOpenChange={(open) => {
          if (!mutation.isPending) {
            setConfirmOpen(open);
            if (!open) setCurrentPassword("");
          }
        }}
      >
        <DialogContent showCloseButton={!mutation.isPending}>
          <DialogHeader>
            <DialogTitle>تأیید نهایی انتقال مالکیت</DialogTitle>
            <DialogDescription>
              پس از انتقال، شما دیگر مالک پلتفرم نخواهید بود. رمز فعلی را برای
              تأیید هویت وارد کنید.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <p className="break-all rounded-lg bg-muted p-3 font-mono text-xs" dir="ltr">
              {targetUserId}
            </p>
            <div className="space-y-2">
              <Label htmlFor="platform-owner-password">رمز فعلی</Label>
              <Input
                id="platform-owner-password"
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                disabled={mutation.isPending}
              />
            </div>
            {mutation.error && (
              <p role="alert" className="text-sm text-destructive">
                {mutation.error instanceof ApiError || mutation.error instanceof Error
                  ? mutation.error.message
                  : "انتقال مالکیت پلتفرم انجام نشد."}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              disabled={mutation.isPending}
              onClick={() => setConfirmOpen(false)}
            >
              انصراف
            </Button>
            <Button
              variant="destructive"
              disabled={mutation.isPending || !currentPassword}
              onClick={() => mutation.mutate()}
            >
              {mutation.isPending ? "در حال انتقال…" : "تأیید انتقال"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
