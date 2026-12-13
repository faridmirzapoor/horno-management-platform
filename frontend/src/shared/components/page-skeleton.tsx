import { Skeleton } from "@/shared/ui/skeleton";

interface Props {
  /** تعداد کارت‌های اسکلت (اگر variant="cards") */
  count?: number;
  /** نوع اسکلت */
  variant?: "list" | "cards" | "table" | "detail";
}

/**
 * اسکلت مشترک صفحات.
 *
 *   <PageSkeleton variant="table" />
 *   <PageSkeleton variant="cards" count={6} />
 */
export function PageSkeleton({ count = 4, variant = "list" }: Props) {
  if (variant === "cards") {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: count }).map((_, i) => (
          <Skeleton key={i} className="h-40 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (variant === "table") {
    return (
      <div className="space-y-3">
        <Skeleton className="h-9 w-full" />
        {Array.from({ length: count }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  if (variant === "detail") {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  // list
  return (
    <div className="space-y-2">
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton key={i} className="h-16 w-full" />
      ))}
    </div>
  );
}