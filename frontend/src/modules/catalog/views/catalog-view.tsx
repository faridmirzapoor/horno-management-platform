"use client";

import { useState } from "react";
import { PackageOpen } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/core/auth/auth-provider";
import { ApiError } from "@/shared/api/client";
import { ApiPagination } from "@/shared/components/api-pagination";
import { EmptyState } from "@/shared/components/empty-state";
import { PageGuard } from "@/shared/components/page-guard";
import { PageHeader } from "@/shared/components/page-header";
import { PageSkeleton } from "@/shared/components/page-skeleton";
import { Button } from "@/shared/ui/button";
import { useCatalogProduct, useCatalogProducts } from "../hooks/use-catalog";

export function CatalogView() {
  const { isLoading: authLoading, orgId } = useAuth();
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const productsQuery = useCatalogProducts(page);
  const selectedProductQuery = useCatalogProduct(selectedId);

  if (authLoading) return <PageSkeleton variant="cards" count={4} />;
  if (!orgId) {
    return (
      <div className="rounded-xl border p-6 text-center">
        <p className="font-semibold">برای مشاهدهٔ کاتالوگ باید عضو سازمان باشید.</p>
        <p className="mt-1 text-sm text-muted-foreground">
          ایجاد یا انتخاب سازمان از تنظیمات سازمان‌ها انجام می‌شود.
        </p>
        <Button asChild className="mt-3" variant="outline">
          <Link href="/dashboard/settings/organization">مدیریت سازمان‌ها</Link>
        </Button>
      </div>
    );
  }

  return (
    <PageGuard
      isPending={productsQuery.isPending}
      error={productsQuery.error}
      onRetry={() => void productsQuery.refetch()}
      forbiddenBack="/dashboard"
      loadingFallback={<PageSkeleton variant="cards" count={4} />}
    >
      <div className="space-y-5">
        <PageHeader
          title="کاتالوگ محصولات"
          description="اطلاعات عمومی محصولات و قابلیت‌هایشان."
        />
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-4 text-sm">
          حضور محصول یا قابلیت در کاتالوگ، مجوز استفادهٔ سازمان یا مجوز دسترسی
          کاربر را اثبات نمی‌کند.
        </div>

        {(productsQuery.data?.results ?? []).length === 0 ? (
          <EmptyState
            title="محصولی در کاتالوگ نیست"
            description="در حال حاضر محصولی برای نمایش برنگشته است."
            icon={PackageOpen}
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {(productsQuery.data?.results ?? []).map((product) => (
              <article
                key={product.id}
                className="space-y-3 rounded-xl border bg-card p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate font-semibold">{product.name}</h2>
                    <p className="font-mono text-xs text-muted-foreground" dir="ltr">
                      {product.code}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-secondary px-2.5 py-1 text-xs">
                    {product.features.length} قابلیت
                  </span>
                </div>
                <p className="break-all font-mono text-[11px] text-muted-foreground" dir="ltr">
                  {product.id}
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setSelectedId((current) =>
                      current === product.id ? null : product.id,
                    )
                  }
                >
                  {selectedId === product.id ? "بستن جزئیات" : "مشاهدهٔ جزئیات"}
                </Button>
              </article>
            ))}
          </div>
        )}

        {selectedId && (
          <section className="space-y-3 rounded-xl border p-4">
            {selectedProductQuery.isPending ? (
              <PageSkeleton variant="detail" />
            ) : selectedProductQuery.error ? (
              <div className="space-y-2 text-sm text-destructive">
                <p>
                  {selectedProductQuery.error instanceof Error
                    ? selectedProductQuery.error.message
                    : "دریافت جزئیات محصول ناموفق بود."}
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => void selectedProductQuery.refetch()}
                >
                  تلاش مجدد
                </Button>
              </div>
            ) : selectedProductQuery.data ? (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-semibold">
                      {selectedProductQuery.data.name}
                    </h2>
                    <p className="font-mono text-xs text-muted-foreground" dir="ltr">
                      {selectedProductQuery.data.code}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedId(null)}
                  >
                    بستن
                  </Button>
                </div>
                {selectedProductQuery.data.features.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    قابلیتی برای این محصول ثبت نشده است.
                  </p>
                ) : (
                  <ul className="grid gap-3 sm:grid-cols-2">
                    {selectedProductQuery.data.features.map((feature) => (
                      <li key={feature.id} className="rounded-lg bg-muted/50 p-3">
                        <p className="font-medium">{feature.name}</p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {feature.description}
                        </p>
                        <p className="mt-2 font-mono text-xs" dir="ltr">
                          {feature.code}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            ) : null}
          </section>
        )}

        {productsQuery.error instanceof ApiError && (
          <p role="alert" className="text-sm text-destructive">
            {productsQuery.error.message}
          </p>
        )}

        <ApiPagination
          page={page}
          count={productsQuery.data?.count ?? 0}
          onPageChange={(nextPage) => {
            setPage(nextPage);
            setSelectedId(null);
          }}
        />
      </div>
    </PageGuard>
  );
}
