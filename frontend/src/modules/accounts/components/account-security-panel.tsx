"use client";

import { useState } from "react";
import { LogOut, ShieldAlert } from "lucide-react";
import type { SecurityEvent } from "@/core/auth/types";
import { ApiError } from "@/shared/api/client";
import { ConfirmDeleteDialog } from "@/shared/components/confirm-delete-dialog";
import { Button } from "@/shared/ui/button";
import { Skeleton } from "@/shared/ui/skeleton";
import { useAccountSecurity } from "../hooks/use-account-security";

const EVENT_LABELS: Record<SecurityEvent["kind"], string> = {
  service_linked: "اتصال هویت سرویس",
  registered: "ایجاد حساب",
  login: "ورود",
  logout: "خروج",
  password_changed: "تغییر رمز عبور",
  sessions_revoked: "ابطال نشست‌ها",
  profile_updated: "به‌روزرسانی پروفایل",
};

export function AccountSecurityPanel() {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [eventsPage, setEventsPage] = useState(1);
  const [identitiesPage, setIdentitiesPage] = useState(1);
  const { eventsQuery, serviceIdentitiesQuery, revokeSessionsMutation } =
    useAccountSecurity(eventsPage, identitiesPage);
  const revokeError =
    revokeSessionsMutation.error instanceof ApiError
      ? revokeSessionsMutation.error.message
      : revokeSessionsMutation.error instanceof Error
        ? revokeSessionsMutation.error.message
        : null;

  return (
    <div className="space-y-4">
      <section className="rounded-xl border bg-card p-4">
        <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-semibold">نشست‌های حساب</h2>
            <p className="text-xs text-muted-foreground">
              این عملیات همهٔ نشست‌ها، از جمله نشست فعلی را باطل می‌کند.
            </p>
          </div>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={() => setConfirmOpen(true)}
            disabled={revokeSessionsMutation.isPending}
          >
            <LogOut className="size-4" />
            خروج از همهٔ نشست‌ها
          </Button>
        </div>
        {revokeError && (
          <p role="alert" className="text-sm text-destructive">
            {revokeError}
          </p>
        )}
      </section>

      <section className="rounded-xl border bg-card p-4">
        <h2 className="mb-3 font-semibold">رویدادهای امنیتی</h2>
        {eventsQuery.isPending ? (
          <div className="space-y-2">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : eventsQuery.error ? (
          <p role="alert" className="text-sm text-destructive">
            دریافت رویدادهای امنیتی ناموفق بود: {eventsQuery.error.message}
          </p>
        ) : eventsQuery.data.results.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            رویداد امنیتی‌ای ثبت نشده است.
          </p>
        ) : (
          <ul className="divide-y">
            {eventsQuery.data.results.map((event) => (
              <li
                key={event.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm"
              >
                <span>{EVENT_LABELS[event.kind]}</span>
                <time
                  className="text-xs text-muted-foreground"
                  dateTime={event.created_at}
                >
                  {new Date(event.created_at).toLocaleString("fa-IR")}
                </time>
              </li>
            ))}
          </ul>
        )}
        {eventsQuery.data && (
          <PageControls
            page={eventsPage}
            hasPrevious={eventsQuery.data.previous !== null}
            hasNext={eventsQuery.data.next !== null}
            onPrevious={() => setEventsPage((page) => page - 1)}
            onNext={() => setEventsPage((page) => page + 1)}
          />
        )}
      </section>

      <section className="rounded-xl border bg-card p-4">
        <h2 className="mb-3 font-semibold">هویت‌های سرویس متصل</h2>
        {serviceIdentitiesQuery.isPending ? (
          <Skeleton className="h-10 w-full" />
        ) : serviceIdentitiesQuery.error ? (
          <p role="alert" className="text-sm text-destructive">
            دریافت هویت‌های سرویس ناموفق بود:{" "}
            {serviceIdentitiesQuery.error.message}
          </p>
        ) : serviceIdentitiesQuery.data.results.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            هویت سرویسی برای این حساب ثبت نشده است.
          </p>
        ) : (
          <ul className="space-y-3">
            {serviceIdentitiesQuery.data.results.map((identity) => (
              <li key={identity.id} className="rounded-lg border p-3 text-xs">
                <p className="mb-1 text-muted-foreground">شناسه محصول</p>
                <p className="break-all font-mono" dir="ltr">
                  {identity.product_id}
                </p>
                <p className="mb-1 mt-3 text-muted-foreground">
                  شناسه کاربر در سرویس
                </p>
                <p className="break-all font-mono" dir="ltr">
                  {identity.service_user_id}
                </p>
              </li>
            ))}
          </ul>
        )}
        {serviceIdentitiesQuery.data && (
          <PageControls
            page={identitiesPage}
            hasPrevious={serviceIdentitiesQuery.data.previous !== null}
            hasNext={serviceIdentitiesQuery.data.next !== null}
            onPrevious={() => setIdentitiesPage((page) => page - 1)}
            onNext={() => setIdentitiesPage((page) => page + 1)}
          />
        )}
      </section>

      <div className="flex items-start gap-2 text-xs text-muted-foreground">
        <ShieldAlert className="mt-0.5 size-4 shrink-0" />
        <p>
          هویت سرویس فقط یک نگاشت شناسه است و به‌تنهایی دسترسی یا اشتراک سرویس را
          اثبات نمی‌کند.
        </p>
      </div>

      <ConfirmDeleteDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="ابطال همهٔ نشست‌ها"
        description="پس از تأیید، از حساب خارج می‌شوید و برای ادامه باید دوباره وارد شوید."
        requireTyping="ابطال همه نشست‌ها"
        confirmLabel="ابطال نشست‌ها"
        isPending={revokeSessionsMutation.isPending}
        errorMessage={revokeError}
        onConfirm={() => revokeSessionsMutation.mutate()}
      />
    </div>
  );
}

function PageControls({
  page,
  hasPrevious,
  hasNext,
  onPrevious,
  onNext,
}: {
  page: number;
  hasPrevious: boolean;
  hasNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
}) {
  return (
    <div className="mt-3 flex items-center justify-between border-t pt-3">
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={!hasPrevious}
        onClick={onPrevious}
      >
        قبلی
      </Button>
      <span className="text-xs text-muted-foreground">صفحهٔ {page}</span>
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={!hasNext}
        onClick={onNext}
      >
        بعدی
      </Button>
    </div>
  );
}
