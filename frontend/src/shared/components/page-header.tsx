import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";
import type { LucideIcon } from "lucide-react";

interface Props {
  title: string;
  description?: string;
  actions?: ReactNode;
  /** breadcrumb یا محتوای اضافی زیر عنوان */
  meta?: ReactNode;
  className?: string;
  icon?: LucideIcon;
}

/**
 * هدر مشترک صفحات:
 *   <PageHeader
 *     title="پروژه‌ها"
 *     description="مدیریت پروژه‌های سازمان"
 *     actions={<Button>پروژه جدید</Button>}
 *   />
 */
export function PageHeader({
  title,
  description,
  actions,
  meta,
  icon,
  className,
}: Props) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-start justify-between gap-3",
        className,
      )}
    >
      <div className="min-w-0 space-y-1">
        <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
        {meta && <div className="pt-1">{meta}</div>}
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      )}
    </div>
  );
}
