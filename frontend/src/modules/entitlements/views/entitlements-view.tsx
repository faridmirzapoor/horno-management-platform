"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/core/auth/auth-provider";
import { PERMS } from "@/core/auth/permissions";
import { ApiError } from "@/shared/api/client";
import { ApiPagination } from "@/shared/components/api-pagination";
import { PageHeader } from "@/shared/components/page-header";
import { PageSkeleton } from "@/shared/components/page-skeleton";
import { Button } from "@/shared/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/shared/ui/dialog";
import {
  useCommercialGrant,
  useCommercialGrants,
  useEntitlementSync,
  useFeatureAccess,
  useOrganizationSections,
} from "../hooks/use-entitlements";

const REASON_LABELS = {
  unlicensed: "بدون مجوز تجاری",
  scheduled: "زمان‌بندی‌شده",
  active: "فعال",
  expired: "منقضی",
  revoked: "لغوشده",
} as const;

const GRANT_STATUS_LABELS = {
  active: "فعال",
  scheduled: "زمان‌بندی‌شده",
  expired: "منقضی",
  revoked: "لغوشده",
} as const;

const SYNC_STATUS_LABELS = {
  blocked_mapping: "نگاشت محصول ناقص",
  pending: "در انتظار تأیید adapter",
  acknowledged: "تأییدشده",
} as const;

export function EntitlementsView() {
  const {
    can,
    isLoading: authLoading,
    orgId,
    organization,
  } = useAuth();
  const canViewSections = can(PERMS.sectionsView);
  const canViewGrants = can(PERMS.entitlementsView);
  const isOrganizationOwner = organization?.role === "owner";
  const [grantPage, setGrantPage] = useState(1);
  const [syncPage, setSyncPage] = useState(1);
  const [selectedFeature, setSelectedFeature] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [selectedGrantId, setSelectedGrantId] = useState<string | null>(null);

  const sectionsQuery = useOrganizationSections(
    orgId && canViewSections ? orgId : null,
  );
  const grantsQuery = useCommercialGrants(
    orgId && canViewGrants ? orgId : null,
    grantPage,
  );
  const syncQuery = useEntitlementSync(
    orgId && isOrganizationOwner ? orgId : null,
    syncPage,
  );
  const featureAccessQuery = useFeatureAccess(
    orgId && canViewSections ? orgId : null,
    selectedFeature?.id ?? null,
  );
  const grantDetailQuery = useCommercialGrant(
    orgId && canViewGrants ? orgId : null,
    selectedGrantId,
  );

  if (authLoading) return <PageSkeleton variant="detail" />;
  if (!orgId) {
    return (
      <div className="rounded-xl border p-6 text-center">
        <p className="font-semibold">ابتدا یک سازمان انتخاب کنید.</p>
        <Button asChild className="mt-3" variant="outline">
          <Link href="/dashboard/settings/organization">مدیریت سازمان‌ها</Link>
        </Button>
      </div>
    );
  }
  if (!canViewSections && !canViewGrants && !isOrganizationOwner) {
    return (
      <div className="rounded-xl border p-6 text-center text-sm text-muted-foreground">
        برای مشاهدهٔ مجوزهای تجاری به مجوزهای sections.view یا entitlements.view
        نیاز دارید.
      </div>
    );
  }

  const hasData =
    !!sectionsQuery.data || !!grantsQuery.data || !!syncQuery.data;
  const isLoading =
    (canViewSections && sectionsQuery.isPending) ||
    (canViewGrants && grantsQuery.isPending) ||
    (isOrganizationOwner && syncQuery.isPending);

  if (isLoading && !hasData) return <PageSkeleton variant="detail" />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="مجوزهای تجاری"
        description="نمایش فقط‌خواندنیِ مجوز محصولات، قابلیت‌ها و وضعیت همگام‌سازی."
      />
      <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-4 text-sm">
        مجوز تجاری فقط نشان می‌دهد سازمان محصول/قابلیت را خریداری یا دریافت کرده
 است؛ این داده نه دسترسی کاربر را تعیین می‌کند و نه ثابت می‌کند entitlement به
 سرویس محصول همگام شده است. ظرفیت خریداری‌شده نیز صندلی یا عضو تخصیص‌یافته نیست.
      </div>

      {canViewSections && (
        <section className="space-y-3">
          <h2 className="font-semibold">محصولات سازمان</h2>
          {sectionsQuery.error ? (
            <InlineError
              error={sectionsQuery.error}
              onRetry={() => void sectionsQuery.refetch()}
            />
          ) : (sectionsQuery.data ?? []).length === 0 ? (
            <div className="rounded-xl border p-6 text-sm text-muted-foreground">
              اطلاعات محصولی برای این سازمان برگشت داده نشد.
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {(sectionsQuery.data ?? []).map((section) => (
                <article key={section.product_id} className="space-y-3 rounded-xl border p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold">{section.name}</h3>
                      <p className="font-mono text-xs text-muted-foreground" dir="ltr">
                        {section.code}
                      </p>
                    </div>
                    <span className={section.licensed ? "rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs text-emerald-700" : "rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground"}>
                      {section.licensed ? "دارای مجوز تجاری" : "بدون مجوز تجاری"}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    نیاز محصول به authorization:{" "}
                    {section.product_authorization_required ? "بله" : "خیر"}
                  </p>
                  <ul className="space-y-2">
                    {section.features.map((feature) => (
                      <li
                        key={feature.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-muted/40 p-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium">{feature.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {feature.description}
                          </p>
                          <p className="break-all font-mono text-[10px] text-muted-foreground" dir="ltr">
                            {feature.code}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs">
                            {feature.licensed ? "مجاز برای سازمان" : "فاقد مجوز"}
                          </span>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              setSelectedFeature({
                                id: feature.id,
                                name: feature.name,
                              })
                            }
                          >
                            وضعیت مجوز
                          </Button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {canViewGrants && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="font-semibold">سوابق مجوزهای تجاری</h2>
              <p className="text-xs text-muted-foreground">
                شامل مجوزهای فعال، آینده، منقضی و لغوشده است.
              </p>
            </div>
            <span className="text-xs text-muted-foreground">
              {grantsQuery.data?.count ?? 0} مجوز
            </span>
          </div>
          {grantsQuery.error ? (
            <InlineError
              error={grantsQuery.error}
              onRetry={() => void grantsQuery.refetch()}
            />
          ) : (grantsQuery.data?.results ?? []).length === 0 ? (
            <div className="rounded-xl border p-6 text-sm text-muted-foreground">
              سابقهٔ مجوزی برای نمایش وجود ندارد.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border">
              <table className="w-full min-w-[760px] text-sm">
                <thead className="bg-muted/40 text-start">
                  <tr>
                    <th className="px-4 py-3 font-medium">قابلیت</th>
                    <th className="px-4 py-3 font-medium">ظرفیت تجاری</th>
                    <th className="px-4 py-3 font-medium">شروع</th>
                    <th className="px-4 py-3 font-medium">پایان</th>
                    <th className="px-4 py-3 font-medium">وضعیت</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {grantsQuery.data?.results.map((grant) => (
                    <tr key={grant.id}>
                      <td className="px-4 py-3">
                        <span className="break-all font-mono text-xs" dir="ltr">
                          {grant.feature_id}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {grant.licensed_user_limit.toLocaleString("fa-IR")} کاربر
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {formatDate(grant.starts_at)}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {formatDate(grant.ends_at)}
                      </td>
                      <td className="px-4 py-3">
                        {grant.revoked_at
                          ? "لغوشده"
                          : (
                            <Button
                              size="sm"
                              variant="link"
                              className="h-auto p-0"
                              onClick={() => setSelectedGrantId(grant.id)}
                            >
                              مشاهدهٔ وضعیت دقیق
                            </Button>
                          )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <ApiPagination
            page={grantPage}
            count={grantsQuery.data?.count ?? 0}
            onPageChange={setGrantPage}
          />
        </section>
      )}

      {isOrganizationOwner && (
        <section className="space-y-3">
          <div>
            <h2 className="font-semibold">همگام‌سازی entitlement</h2>
            <p className="text-xs text-muted-foreground">
              فقط مالک سازمان. تأیید broker به‌تنهایی به معنی اعمال‌شدن در پایگاه
              دادهٔ سرویس نیست؛ این API فقط خواندنی است.
            </p>
          </div>
          {syncQuery.error ? (
            <InlineError
              error={syncQuery.error}
              onRetry={() => void syncQuery.refetch()}
            />
          ) : (syncQuery.data?.results ?? []).length === 0 ? (
            <div className="rounded-xl border p-6 text-sm text-muted-foreground">
              رویداد همگام‌سازی‌ای برای نمایش وجود ندارد.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border">
              <table className="w-full min-w-[650px] text-sm">
                <thead className="bg-muted/40 text-start">
                  <tr>
                    <th className="px-4 py-3 font-medium">محصول</th>
                    <th className="px-4 py-3 font-medium">نسخه</th>
                    <th className="px-4 py-3 font-medium">اعمال‌شده</th>
                    <th className="px-4 py-3 font-medium">وضعیت</th>
                    <th className="px-4 py-3 font-medium">آخرین تأیید</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {syncQuery.data?.results.map((sync) => (
                    <tr key={sync.id}>
                      <td className="max-w-56 break-all px-4 py-3 font-mono text-xs" dir="ltr">
                        {sync.product_id}
                      </td>
                      <td className="px-4 py-3">{sync.revision}</td>
                      <td className="px-4 py-3">{sync.applied_revision}</td>
                      <td className="px-4 py-3">
                        {SYNC_STATUS_LABELS[sync.status]}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {sync.acknowledged_at
                          ? formatDate(sync.acknowledged_at)
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <ApiPagination
            page={syncPage}
            count={syncQuery.data?.count ?? 0}
            onPageChange={setSyncPage}
          />
        </section>
      )}

      <Dialog
        open={!!selectedFeature}
        onOpenChange={(open) => {
          if (!open) setSelectedFeature(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>وضعیت مجوز قابلیت: {selectedFeature?.name}</DialogTitle>
          </DialogHeader>
          {featureAccessQuery.isPending ? (
            <PageSkeleton variant="detail" />
          ) : featureAccessQuery.error ? (
            <p role="alert" className="text-sm text-destructive">
              {featureAccessQuery.error instanceof Error
                ? featureAccessQuery.error.message
                : "دریافت وضعیت مجوز ناموفق بود."}
            </p>
          ) : featureAccessQuery.data ? (
            <dl className="space-y-3 text-sm">
              <Row
                label="مجوز تجاری"
                value={featureAccessQuery.data.licensed ? "دارد" : "ندارد"}
              />
              <Row
                label="دلیل وضعیت"
                value={REASON_LABELS[featureAccessQuery.data.reason]}
              />
              <Row
                label="نیاز به authorization محصول"
                value={
                  featureAccessQuery.data.product_authorization_required
                    ? "بله"
                    : "خیر"
                }
              />
              <p className="text-xs text-muted-foreground">
                این endpoint تصمیم دسترسی کاربر را نمی‌دهد؛ سرویس محصول باید
                authorization خودش را اعمال کند.
              </p>
            </dl>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!selectedGrantId}
        onOpenChange={(open) => {
          if (!open) setSelectedGrantId(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>جزئیات مجوز تجاری</DialogTitle>
          </DialogHeader>
          {grantDetailQuery.isPending ? (
            <PageSkeleton variant="detail" />
          ) : grantDetailQuery.error ? (
            <p role="alert" className="text-sm text-destructive">
              {grantDetailQuery.error instanceof Error
                ? grantDetailQuery.error.message
                : "دریافت جزئیات مجوز ناموفق بود."}
            </p>
          ) : grantDetailQuery.data ? (
            <dl className="space-y-3 text-sm">
              <Row
                label="وضعیت"
                value={GRANT_STATUS_LABELS[grantDetailQuery.data.status]}
              />
              <Row
                label="ظرفیت تجاری"
                value={`${grantDetailQuery.data.licensed_user_limit.toLocaleString("fa-IR")} کاربر`}
              />
              <Row label="شروع" value={formatDate(grantDetailQuery.data.starts_at)} />
              <Row label="پایان" value={formatDate(grantDetailQuery.data.ends_at)} />
              <Row
                label="لغو"
                value={
                  grantDetailQuery.data.revoked_at
                    ? formatDate(grantDetailQuery.data.revoked_at)
                    : "لغو نشده"
                }
              />
            </dl>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function InlineError({
  error,
  onRetry,
}: {
  error: unknown;
  onRetry: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/30 p-4">
      <p className="text-sm text-destructive">
        {error instanceof ApiError || error instanceof Error
          ? error.message
          : "دریافت اطلاعات ناموفق بود."}
      </p>
      <Button size="sm" variant="outline" onClick={onRetry}>
        تلاش مجدد
      </Button>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b pb-2 last:border-0">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-end">{value}</dd>
    </div>
  );
}

function formatDate(value: string) {
  return new Date(value).toLocaleString("fa-IR");
}
