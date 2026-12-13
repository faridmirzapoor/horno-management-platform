"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/core/auth/auth-provider";
import { ApiError } from "@/shared/api/client";
import { ApiPagination } from "@/shared/components/api-pagination";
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
import { PageHeader } from "@/shared/components/page-header";
import { PageSkeleton } from "@/shared/components/page-skeleton";
import {
  useCreateSaasOrganization,
  useSaasOrganization,
} from "../hooks/use-saas-organization";
import { useSaasMemberships } from "../hooks/use-saas-members";
import { saasOrganizationsApi } from "../api/saas-organizations.api";
import { ServiceManagerAssignments } from "@/modules/governance/components/service-manager-assignments";

export function OrganizationSettingsView() {
  const {
    user,
    isLoading: authLoading,
    orgId,
    organization,
    organizations,
    reload,
    switchOrganization,
  } = useAuth();
  const organizationQuery = useSaasOrganization(orgId);
  const createMutation = useCreateSaasOrganization();
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const requestKey = useRef<{ name: string; key: string } | null>(null);
  const [memberPage, setMemberPage] = useState(1);
  const [transferOpen, setTransferOpen] = useState(false);
  const [transferTargetId, setTransferTargetId] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const organizationAccess = user?.access.organizations.find(
    (item) => item.organization_id === orgId,
  );
  const canTransferOwnership =
    !!orgId && !!organizationAccess?.can_transfer_ownership;
  const canManageServiceManagers =
    !!orgId && !!organizationAccess?.can_manage_service_managers;
  const membershipsQuery = useSaasMemberships(
    canTransferOwnership ? orgId : null,
    memberPage,
  );
  const transferMutation = useMutation({
    mutationFn: () =>
      saasOrganizationsApi.transferOwnership(orgId!, {
        membership_id: transferTargetId,
        current_password: currentPassword,
      }),
    onSuccess: async () => {
      setTransferOpen(false);
      setTransferTargetId("");
      setCurrentPassword("");
      await Promise.all([
        reload(),
        queryClient.invalidateQueries({ queryKey: ["saas-members", orgId] }),
      ]);
    },
  });

  if (authLoading) return <PageSkeleton variant="detail" />;

  const createOrganization = () => {
    const trimmedName = name.trim();
    if (!trimmedName) return;
    if (!requestKey.current || requestKey.current.name !== trimmedName) {
      requestKey.current = {
        name: trimmedName,
        key: crypto.randomUUID(),
      };
    }

    createMutation.mutate(
      {
        name: trimmedName,
        idempotency_key: requestKey.current.key,
      },
      {
        onSuccess: async (created) => {
          await reload();
          switchOrganization(created.id);
          setName("");
          requestKey.current = null;
        },
      },
    );
  };

  const error =
    createMutation.error instanceof ApiError
      ? createMutation.error.message
      : createMutation.error instanceof Error
        ? createMutation.error.message
        : null;
  const detailError =
    organizationQuery.error instanceof ApiError
      ? organizationQuery.error.message
      : organizationQuery.error instanceof Error
        ? organizationQuery.error.message
        : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="سازمان‌ها"
        description="سازمان‌های فعال حساب خود را مدیریت و جابه‌جا کنید."
      />

      <section className="space-y-3 rounded-xl border p-4">
        <h2 className="font-semibold">سازمان‌های من</h2>
        {organizations.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            هنوز عضو هیچ سازمانی نیستید. می‌توانید سازمان خود را ایجاد کنید یا
            با دعوت‌نامه به سازمان دیگری بپیوندید.
          </p>
        ) : (
          <ul className="divide-y">
            {organizations.map((item) => (
              <li
                key={item.organization_id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div>
                  <p className="font-medium">{item.name}</p>
                  <p className="font-mono text-xs text-muted-foreground" dir="ltr">
                    {item.organization_id}
                  </p>
                </div>
                {item.organization_id === orgId ? (
                  <span className="rounded-full bg-primary/10 px-3 py-1 text-xs text-primary">
                    سازمان فعال
                  </span>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => switchOrganization(item.organization_id)}
                  >
                    انتخاب سازمان
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      {orgId && (
        <section className="space-y-3 rounded-xl border p-4">
          <h2 className="font-semibold">جزئیات سازمان فعال</h2>
          {organizationQuery.isPending ? (
            <PageSkeleton variant="detail" />
          ) : organizationQuery.data ? (
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <Info label="نام" value={organizationQuery.data.name} />
              <Info label="شناسه" value={organizationQuery.data.id} mono />
              <Info
                label="تاریخ ایجاد"
                value={new Date(organizationQuery.data.created_at).toLocaleDateString("fa-IR")}
              />
              <Info label="نقش شما" value={organization?.role ?? "—"} />
            </dl>
          ) : (
            <div className="space-y-2 text-sm text-destructive">
              <p>{detailError ?? "دریافت اطلاعات سازمان انجام نشد."}</p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void organizationQuery.refetch()}
              >
                تلاش مجدد
              </Button>
            </div>
          )}
        </section>
      )}

      {canTransferOwnership && (
        <section className="space-y-3 rounded-xl border border-destructive/30 p-4">
          <div>
            <h2 className="font-semibold">انتقال مالکیت سازمان</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              مالکیت فقط به عضو فعال همین سازمان منتقل می‌شود. شما به عضو عادی
              تنزل می‌کنید، overrideهای دسترسی و انتساب‌های مدیر سرویس شما پاک
              می‌شود؛ مالک‌های دیگر حفظ می‌شوند.
            </p>
          </div>
          <Button
            variant="destructive"
            onClick={() => {
              transferMutation.reset();
              setTransferOpen(true);
            }}
          >
            انتقال مالکیت
          </Button>
        </section>
      )}

      {canManageServiceManagers && orgId && (
        <section className="space-y-3 rounded-xl border p-4">
          <div>
            <h2 className="font-semibold">مدیران سرویس سازمان</h2>
            <p className="text-sm text-muted-foreground">
              انتساب‌ها فقط برای محصول و سازمان فعال اعمال می‌شوند.
            </p>
          </div>
          <ServiceManagerAssignments organizationId={orgId} />
        </section>
      )}

      <section className="space-y-3 rounded-xl border p-4">
        <div>
          <h2 className="font-semibold">ایجاد سازمان</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            شما به‌عنوان مالک ایجاد می‌شوید. ایجاد سازمان، اشتراک یا ظرفیت خریداری
            نمی‌کند.
          </p>
        </div>
        <div className="max-w-lg space-y-2">
          <Label htmlFor="organization-name">نام سازمان</Label>
          <Input
            id="organization-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={160}
            disabled={createMutation.isPending}
          />
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button
            onClick={createOrganization}
            disabled={createMutation.isPending || !name.trim()}
          >
            {createMutation.isPending ? "در حال ایجاد..." : "ایجاد سازمان"}
          </Button>
        </div>
      </section>

      <p className="text-sm text-muted-foreground">
        برای مدیریت اعضا و دعوت‌ها به{" "}
        <Link className="text-primary underline" href="/dashboard/settings/members">
          صفحهٔ اعضا
        </Link>{" "}
        بروید.
      </p>

      <Dialog
        open={transferOpen}
        onOpenChange={(open) => {
          if (!transferMutation.isPending) {
            setTransferOpen(open);
            if (!open) {
              setCurrentPassword("");
              setTransferTargetId("");
            }
          }
        }}
      >
        <DialogContent showCloseButton={!transferMutation.isPending}>
          <DialogHeader>
            <DialogTitle>تأیید انتقال مالکیت سازمان</DialogTitle>
            <DialogDescription>
              این تغییر نقش شما را به عضو عادی تبدیل می‌کند. برای تأیید، عضو
              فعال و رمز فعلی حساب را وارد کنید.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="ownership-target">عضو فعال جدید</Label>
              {membershipsQuery.isPending ? (
                <PageSkeleton variant="list" count={2} />
              ) : membershipsQuery.error ? (
                <div className="space-y-2">
                  <p role="alert" className="text-sm text-destructive">
                    {membershipsQuery.error instanceof Error
                      ? membershipsQuery.error.message
                      : "دریافت اعضا ناموفق بود."}
                  </p>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => void membershipsQuery.refetch()}
                  >
                    تلاش مجدد
                  </Button>
                </div>
              ) : (
                <select
                  id="ownership-target"
                  className="h-10 w-full rounded-lg border bg-background px-3 text-sm"
                  value={transferTargetId}
                  onChange={(event) => setTransferTargetId(event.target.value)}
                >
                  <option value="">انتخاب عضو</option>
                  {(membershipsQuery.data?.results ?? [])
                    .filter(
                      (membership) =>
                        membership.is_active &&
                        membership.id !== organization?.membership_id,
                    )
                    .map((membership) => (
                      <option key={membership.id} value={membership.id}>
                        {membership.user_id} — {membership.role}
                      </option>
                    ))}
                </select>
              )}
              <ApiPagination
                page={memberPage}
                count={membershipsQuery.data?.count ?? 0}
                onPageChange={setMemberPage}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ownership-current-password">رمز فعلی</Label>
              <Input
                id="ownership-current-password"
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                disabled={transferMutation.isPending}
              />
            </div>
            {transferMutation.error && (
              <p role="alert" className="text-sm text-destructive">
                {transferMutation.error instanceof ApiError ||
                transferMutation.error instanceof Error
                  ? transferMutation.error.message
                  : "انتقال مالکیت انجام نشد."}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              disabled={transferMutation.isPending}
              onClick={() => setTransferOpen(false)}
            >
              انصراف
            </Button>
            <Button
              variant="destructive"
              disabled={
                transferMutation.isPending ||
                !transferTargetId ||
                !currentPassword
              }
              onClick={() => transferMutation.mutate()}
            >
              {transferMutation.isPending
                ? "در حال انتقال…"
                : "تأیید انتقال"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Info({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="space-y-1">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={mono ? "break-all font-mono" : ""} dir={mono ? "ltr" : undefined}>
        {value}
      </dd>
    </div>
  );
}
