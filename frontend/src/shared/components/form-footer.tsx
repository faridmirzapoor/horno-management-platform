"use client";

import { Button } from "@/shared/ui/button";
import { cn } from "@/shared/lib/cn";

interface Props {
  onCancel: () => void;
  submitLabel?: string;
  cancelLabel?: string;
  isSubmitting?: boolean;
  submitDisabled?: boolean;
  /** نوع دکمهٔ submit (پیش‌فرض: type="button" با onClick) */
  submitType?: "button" | "submit";
  onSubmit?: () => void;
  /** خطای سطح فرم (بالای دکمه‌ها) */
  error?: string | null;
  className?: string;
  /** محتوای اضافی سمت چپ (مثلاً checkbox) */
  extra?: React.ReactNode;
}

/**
 * فوتر فرم مشترک:
 *   <FormFooter
 *     onCancel={close}
 *     onSubmit={handleSubmit}
 *     isSubmitting={mutation.isPending}
 *     submitLabel="ذخیره"
 *     error={errorMessage}
 *   />
 */
export function FormFooter({
  onCancel,
  submitLabel = "ذخیره",
  cancelLabel = "انصراف",
  isSubmitting,
  submitDisabled,
  submitType = "button",
  onSubmit,
  error,
  className,
  extra,
}: Props) {
  return (
    <div className={cn("space-y-2", className)}>
      {error && (
        <p className="rounded-md border border-destructive/30 bg-destructive/5 p-2 text-xs text-destructive">
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>{extra}</div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            {cancelLabel}
          </Button>
          <Button
            type={submitType}
            onClick={onSubmit}
            disabled={isSubmitting || submitDisabled}
          >
            {isSubmitting ? "در حال ذخیره..." : submitLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}