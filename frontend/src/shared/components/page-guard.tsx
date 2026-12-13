"use client";

import type { ReactNode } from "react";
import { ApiError } from "@/shared/api/client";
import { ForbiddenView, NotFoundView } from "./page-error";

/**
 * گارد صفحه بر اساس نتیجه یک کوئری که API صفحه را صدا می‌زند.
 * - isPending → fallback (اسکلت)
 * - error 403 → ForbiddenView
 * - error 404 → NotFoundView
 * - error دیگر → پیام خطا + retry
 * - success → children
 */
export function PageGuard({
  isPending,
  error,
  onRetry,
  forbiddenBack,
  notFoundBack,
  loadingFallback,
  children,
}: {
  isPending: boolean;
  error: unknown;
  onRetry: () => void;
  forbiddenBack: string;
  notFoundBack?: string;
  loadingFallback: ReactNode;
  children: ReactNode;
}) {
  if (isPending) return <>{loadingFallback}</>;

  if (error instanceof ApiError) {
    if (error.status === 403) return <ForbiddenView backHref={forbiddenBack} />;
    if (error.status === 404 && notFoundBack) return <NotFoundView backHref={notFoundBack} />;
  }
  if (error) {
    return (
      <div className="mx-auto mt-24 max-w-md space-y-3 text-center">
        <p className="font-semibold">بارگذاری اطلاعات ممکن نشد</p>
        <p className="text-sm text-muted-foreground">
          {error instanceof Error ? error.message : "خطای ناشناخته"}
        </p>
        <button className="text-sm text-primary underline" onClick={onRetry}>
          تلاش مجدد
        </button>
      </div>
    );
  }
  return <>{children}</>;
}