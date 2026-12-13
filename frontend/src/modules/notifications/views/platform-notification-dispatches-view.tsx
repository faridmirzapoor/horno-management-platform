"use client";

import Link from "next/link";
import { Megaphone } from "lucide-react";
import { useAuth } from "@/core/auth/auth-provider";
import { PageHeader } from "@/shared/components/page-header";
import { PageSkeleton } from "@/shared/components/page-skeleton";
import { Button } from "@/shared/ui/button";
import { ProductDispatchManager } from "../components/product-dispatch-manager";

export function PlatformNotificationDispatchesView() {
  const { isLoading, isOwner, user } = useAuth();
  const managedProductIds = user?.access.platform.managed_service_ids ?? [];

  if (isLoading) {
    return <PageSkeleton variant="detail" />;
  }

  if (!isOwner && managedProductIds.length === 0) {
    return (
      <div className="rounded-xl border p-6 text-center">
        <p className="font-semibold">به اعلان‌های پلتفرم دسترسی ندارید.</p>
        <Button asChild className="mt-3" variant="outline">
          <Link href="/dashboard">بازگشت به داشبورد</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="اعلان‌های پلتفرم"
        description="مدیریت انتشار محصولی در scope پلتفرم بر اساس دسترسی سرویس‌محور حساب."
        icon={Megaphone}
      />
      <ProductDispatchManager
        scope="platform"
        productIds={isOwner ? null : managedProductIds}
      />
    </div>
  );
}
