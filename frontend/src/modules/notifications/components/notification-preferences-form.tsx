"use client";

import { ApiError } from "@/shared/api/client";
import { Button } from "@/shared/ui/button";
import { Skeleton } from "@/shared/ui/skeleton";
import {
  useNotificationPreferences,
  useUpdateNotificationPreferences,
} from "../hooks/use-notification-preferences";

export function NotificationPreferencesForm() {
  const query = useNotificationPreferences();
  const updateMut = useUpdateNotificationPreferences();

  if (query.isPending) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-16 w-full" />
      </div>
    );
  }

  if (query.error) {
    return (
      <p className="rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">
        {query.error instanceof ApiError
          ? query.error.message
          : "بارگذاری تنظیمات ممکن نشد."}
      </p>
    );
  }

  if (!query.data) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4">
      <div className="space-y-1">
        <p className="text-sm font-medium">اعلان‌های فعالیتی این سازمان</p>
        <p className="text-xs text-muted-foreground">
          حالت فعلی: {query.data.activity_enabled ? "روشن" : "خاموش"}؛ اعلان‌های
          اجباری قابل خاموش‌شدن نیستند.
        </p>
      </div>
      <Button
        variant="outline"
        disabled={updateMut.isPending}
        onClick={() => updateMut.mutate(!query.data?.activity_enabled)}
      >
        {updateMut.isPending
          ? "در حال ذخیره…"
          : query.data.activity_enabled
            ? "خاموش کردن"
            : "روشن کردن"}
      </Button>
    </div>
  );
}
