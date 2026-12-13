"use client";

import { AlertTriangle } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { cn } from "@/shared/lib/cn";

interface Props {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}

/**
 * حالت خطا مشترک.
 *
 *   <ErrorState
 *     message={error.message}
 *     onRetry={() => refetch()}
 *   />
 */
export function ErrorState({
  title = "خطایی رخ داد",
  message,
  onRetry,
  retryLabel = "تلاش مجدد",
  className,
}: Props) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border border-dashed border-destructive/30 bg-destructive/5 px-4 py-16 text-center",
        className,
      )}
    >
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h3 className="text-sm font-semibold">{title}</h3>
      {message && (
        <p className="mt-1 max-w-md text-xs text-muted-foreground">{message}</p>
      )}
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>
          {retryLabel}
        </Button>
      )}
    </div>
  );
}