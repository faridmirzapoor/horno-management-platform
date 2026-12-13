"use client";

import { ApiError } from "@/shared/api/client";
import { ForbiddenView, NotFoundView } from "./page-error";

/** برای app/(dashboard)/error.tsx — خطای هر بخش را به ویوی درست تبدیل می‌کند. */
export function ErrorBoundaryView({
  error,
  reset,
  forbiddenBack = "/dashboard",
  notFoundBack,
}: {
  error: Error & { digest?: string };
  reset: () => void;
  forbiddenBack?: string;
  notFoundBack?: string;
}) {
  if (error instanceof ApiError) {
    if (error.status === 403) return <ForbiddenView backHref={forbiddenBack} />;
    if (error.status === 404 && notFoundBack) return <NotFoundView backHref={notFoundBack} />;
  }
  return (
    <div className="mx-auto mt-24 max-w-md space-y-3 text-center">
      <p className="font-semibold">خطایی رخ داد</p>
      <p className="text-sm text-muted-foreground">{error.message || "مشکلی پیش آمد."}</p>
      <button className="text-sm text-primary underline" onClick={reset}>
        تلاش مجدد
      </button>
    </div>
  );
}