"use client";

import Link from "next/link";
import { Button } from "@/shared/ui/button";

export function NotFoundView({
  title = "پیدا نشد",
  message = "موردی که دنبالش بودید وجود ندارد یا حذف شده است.",
  backHref,
  backLabel = "بازگشت",
}: {
  title?: string;
  message?: string;
  backHref: string;
  backLabel?: string;
}) {
  return (
    <div className="mx-auto mt-24 max-w-md space-y-3 text-center">
      <p className="text-lg font-semibold">{title}</p>
      <p className="text-sm text-muted-foreground">{message}</p>
      <Button asChild variant="outline">
        <Link href={backHref}>{backLabel}</Link>
      </Button>
    </div>
  );
}

export function ForbiddenView({
  backHref,
  backLabel = "بازگشت",
}: {
  backHref: string;
  backLabel?: string;
}) {
  return (
    <div className="mx-auto mt-24 max-w-md space-y-3 text-center">
      <p className="text-lg font-semibold">به این بخش دسترسی ندارید</p>
      <p className="text-sm text-muted-foreground">
        اگر فکر می‌کنید باید دسترسی داشته باشید، از مدیر سازمان بخواهید نقش شما را بررسی کند.
      </p>
      <Button asChild variant="outline">
        <Link href={backHref}>{backLabel}</Link>
      </Button>
    </div>
  );
}