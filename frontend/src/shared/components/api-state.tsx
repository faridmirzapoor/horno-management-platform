"use client";

import { ApiError } from "@/shared/api/client";
import { ForbiddenView, NotFoundView } from "./page-error";

/**
 * اگر خطا 403 یا 404 بود، ویوی مناسب را برمی‌گرداند.
 * در غیر این صورت null برمی‌گرداند تا صفحه خودش خطای عمومی را نشان دهد.
 *
 * استفاده:
 *   const state = renderApiError(error, { forbiddenBack: "/dashboard/projects", notFoundBack: "..." });
 *   if (state) return state;
 */
export function renderApiError(
  error: unknown,
  opts: { forbiddenBack: string; notFoundBack?: string },
) {
  if (error instanceof ApiError) {
    if (error.status === 403) return <ForbiddenView backHref={opts.forbiddenBack} />;
    if (error.status === 404 && opts.notFoundBack)
      return <NotFoundView backHref={opts.notFoundBack} />;
  }
  return null;
}