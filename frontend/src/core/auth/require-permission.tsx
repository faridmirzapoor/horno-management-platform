"use client";

import type { ReactNode } from "react";
import { useAuth } from "./auth-provider";

/** ویوی «دسترسی ندارید» — برای گارد صفحه. */
export function Forbidden() {
  return (
    <div className="mx-auto mt-24 max-w-md space-y-2 text-center">
      <p className="font-semibold">به این بخش دسترسی ندارید</p>
      <p className="text-sm text-muted-foreground">
        اگر فکر می‌کنید باید دسترسی داشته باشید، از مدیر سازمان بخواهید نقش شما
        را بررسی کند.
      </p>
    </div>
  );
}

/**
 * محتوا فقط در صورت داشتن یک کد مجوز رندر می‌شود.
 * (برای گارد صفحه — اگر دسترسی نباشد، Forbidden می‌دهد)
 */
export function RequirePermission({
  code,
  children,
  fallback,
}: {
  code?: string;
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const { can } = useAuth();
  if (!can(code)) return <>{fallback ?? <Forbidden />}</>;
  return <>{children}</>;
}

/** محتوا در صورت داشتن حداقل یکی از کدها (معادل AnyOf). */
export function RequireAnyPermission({
  codes,
  children,
  fallback,
}: {
  codes: string[];
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const { canAny } = useAuth();
  if (!canAny(codes)) return <>{fallback ?? <Forbidden />}</>;
  return <>{children}</>;
}

/** محتوا در صورت داشتن همهٔ کدها (معادل AllOf). */
export function RequireAllPermissions({
  codes,
  children,
  fallback,
}: {
  codes: string[];
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const { canAll } = useAuth();
  if (!canAll(codes)) return <>{fallback ?? <Forbidden />}</>;
  return <>{children}</>;
}

/**
 * `<Can>` برای مخفی/غیرفعال کردن عناصر UI (دکمه، منو، ...).
 *
 * - `code`  → یک مجوز
 * - `anyOf` → حداقل یکی از مجوزها
 * - `allOf` → همهٔ مجوزها
 *
 * `mode`:
 * - `"hide"` (پیش‌فرض): بدون دسترسی اصلاً رندر نمی‌شود.
 * - `"disable"`: بدون دسترسی رندر می‌شود ولی pointer-events خاموش + کمرنگ.
 * - `"readonly"`: بدون دسترسی رندر می‌شود ولی pointer-events خاموش.
 *
 * نمونه:
 *   <Can code={PERMS.projectCreate}>
 *     <Button>پروژه جدید</Button>
 *   </Can>
 *
 *   <Can anyOf={[PERMS.contentWrite, PERMS.contentCreate]}>
 *     <Button>ویرایش</Button>
 *   </Can>
 */
export function Can({
  code,
  anyOf,
  allOf,
  children,
  mode = "hide",
  fallback = null,
}: {
  code?: string;
  anyOf?: string[];
  allOf?: string[];
  children: ReactNode;
  mode?: "hide" | "disable" | "readonly";
  fallback?: ReactNode;
}) {
  const { can, canAny, canAll } = useAuth();

  const allowed = allOf
    ? canAll(allOf)
    : anyOf
      ? canAny(anyOf)
      : can(code);

  if (allowed) return <>{children}</>;

  if (mode === "hide") return <>{fallback}</>;
  if (mode === "disable") {
    return (
      <span aria-disabled className="pointer-events-none opacity-50">
        {children}
      </span>
    );
  }
  return <span className="pointer-events-none">{children}</span>;
}