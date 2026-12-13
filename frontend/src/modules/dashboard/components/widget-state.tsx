import type { ReactNode } from "react";
import { ApiError } from "@/shared/api/client";
import { Skeleton } from "@/shared/ui/skeleton";
import { Button } from "@/shared/ui/button";

interface Props {
  isLoading: boolean;
  error: unknown;
  onRetry?: () => void;
  isEmpty?: boolean;
  emptyText?: string;
  children: ReactNode;
}

export function WidgetState({ isLoading, error, onRetry, isEmpty, emptyText = "موردی برای نمایش نیست", children }: Props) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  if (error) {
    const forbidden = error instanceof ApiError && error.status === 403;
    return (
      <div className="flex flex-col items-center gap-3 py-8 text-center text-sm text-muted-foreground">
        <p>{forbidden ? "شما به این بخش دسترسی ندارید." : error instanceof Error ? error.message : "خطا در دریافت اطلاعات"}</p>
        {!forbidden && onRetry && (
          <Button size="sm" variant="outline" onClick={onRetry}>
            تلاش مجدد
          </Button>
        )}
      </div>
    );
  }

  if (isEmpty) {
    return <p className="py-8 text-center text-sm text-muted-foreground">{emptyText}</p>;
  }

  return <>{children}</>;
}