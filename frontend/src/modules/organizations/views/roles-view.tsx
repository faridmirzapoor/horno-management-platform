"use client";

import Link from "next/link";
import { useAuth } from "@/core/auth/auth-provider";
import { PERMS } from "@/core/auth/permissions";
import { ApiError } from "@/shared/api/client";
import { Button } from "@/shared/ui/button";
import { PageHeader } from "@/shared/components/page-header";
import { PageGuard } from "@/shared/components/page-guard";
import { PageSkeleton } from "@/shared/components/page-skeleton";
import { useSaasAccessOptions } from "../hooks/use-saas-members";
import type { OrganizationRole } from "../types/saas";

const ROLE_LABELS: Record<OrganizationRole, string> = {
  owner: "مالک",
  admin: "مدیر",
  member: "عضو",
  member_manager: "مدیر اعضا",
  product_manager: "مدیر دسترسی محصول",
  auditor: "ممیز",
};

export function RolesView() {
  const { can, isLoading: authLoading, orgId } = useAuth();
  const canManageAccess = can(PERMS.accessManage);
  const query = useSaasAccessOptions(
    !authLoading && canManageAccess ? orgId : null,
  );

  if (authLoading) return <PageSkeleton variant="table" count={5} />;
  if (!orgId) {
    return (
      <div className="rounded-xl border p-6 text-center">
        <p className="font-semibold">سازمانی انتخاب نشده است</p>
        <Button asChild className="mt-3">
          <Link href="/dashboard/settings/organization">مدیریت سازمان‌ها</Link>
        </Button>
      </div>
    );
  }
  if (!canManageAccess) {
    return (
      <div className="rounded-md border py-12 text-center text-sm text-muted-foreground">
        برای مشاهدهٔ الگوهای دسترسی به مجوز مدیریت دسترسی نیاز دارید.
      </div>
    );
  }

  return (
    <PageGuard
      isPending={query.isPending}
      error={query.error}
      onRetry={() => void query.refetch()}
      forbiddenBack="/dashboard"
      loadingFallback={<PageSkeleton variant="table" count={5} />}
    >
      <div className="space-y-5">
        <PageHeader
          title="الگوهای دسترسی"
          description="نقش‌های پایه و مجوزهای هر نقش از سرویس سازمان دریافت می‌شوند."
          actions={
            <Button asChild variant="outline">
              <Link href="/dashboard/settings/members">مدیریت اعضا</Link>
            </Button>
          }
        />

        <div className="rounded-lg border border-primary/20 bg-primary/5 p-4 text-sm">
          این سازمان از نقش‌های پایهٔ ثابت استفاده می‌کند. ساخت نقش سفارشی در API
          موجود نیست؛ برای تنظیم استثناهای یک عضو، از صفحهٔ اعضا گزینهٔ «دسترسی» را
          انتخاب کنید.
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {Object.entries(query.data?.roles ?? {}).map(([role, permissions]) => (
            <section key={role} className="space-y-3 rounded-xl border p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-semibold">
                    {ROLE_LABELS[role as OrganizationRole] ?? role}
                  </h2>
                  <p className="font-mono text-xs text-muted-foreground" dir="ltr">
                    {role}
                  </p>
                </div>
                <span className="rounded-full bg-secondary px-2.5 py-1 text-xs">
                  {permissions.length} مجوز
                </span>
              </div>
              {permissions.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  این نقش مجوز پایه‌ای ندارد.
                </p>
              ) : (
                <ul className="space-y-2">
                  {permissions.map((permission) => (
                    <li
                      key={permission}
                      className="rounded-md bg-muted/50 px-3 py-2"
                    >
                      <p className="text-sm">
                        {query.data?.permissions[permission] || permission}
                      </p>
                      <p
                        className="break-all font-mono text-[11px] text-muted-foreground"
                        dir="ltr"
                      >
                        {permission}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        {query.error instanceof ApiError && (
          <p role="alert" className="text-sm text-destructive">
            {query.error.message}
          </p>
        )}
      </div>
    </PageGuard>
  );
}
