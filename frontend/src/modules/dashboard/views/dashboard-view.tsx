"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "@/core/auth/auth-provider";
import { NAV_ITEMS } from "@/layouts/nav-items";
import { PageHeader } from "@/shared/components/page-header";

export function DashboardView() {
  const { can, organization, isOwner, user } = useAuth();
  const items = NAV_ITEMS.filter(
    (item) =>
      item.href !== "/dashboard" &&
      can(item.permission) &&
      (!item.ownerOnly || organization?.role === "owner") &&
      (!item.platformOwnerOnly || isOwner) &&
      (!item.platformServiceAccess ||
        isOwner ||
        (user?.access.platform.managed_service_ids.length ?? 0) > 0),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="داشبورد"
        description="دسترسی به بخش‌های پلتفرم SaaS و امکانات مجاز سازمان شما."
      />
      {organization && (
        <p className="text-sm text-muted-foreground">
          سازمان فعال: <span className="font-medium text-foreground">{organization.name}</span>
        </p>
      )}
      <nav
        aria-label="بخش‌های پلتفرم"
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3"
      >
        {items.map(({ label, href, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="group flex min-h-24 items-center gap-3 rounded-xl border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <span className="flex-1 font-medium">{label}</span>
            <ArrowLeft
              className="size-4 text-muted-foreground transition-transform group-hover:-translate-x-1"
              aria-hidden="true"
            />
          </Link>
        ))}
      </nav>
    </div>
  );
}
