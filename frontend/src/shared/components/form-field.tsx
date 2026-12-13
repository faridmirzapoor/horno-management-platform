"use client";

import type { ReactNode } from "react";
import { Label } from "@/shared/ui/label";
import { cn } from "@/shared/lib/cn";

interface Props {
  label?: string;
  htmlFor?: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}

/**
 * فیلد فرم مشترک:
 *   <FormField label="نام" htmlFor="name" error={errors.name} required>
 *     <Input id="name" ... />
 *   </FormField>
 */
export function FormField({
  label,
  htmlFor,
  required,
  error,
  hint,
  children,
  className,
}: Props) {
  return (
    <div className={cn("space-y-1.5", className)}>
      {label && (
        <Label htmlFor={htmlFor} className="text-xs">
          {label}
          {required && <span className="ms-1 text-destructive">*</span>}
        </Label>
      )}
      {children}
      {hint && !error && (
        <p className="text-[11px] text-muted-foreground">{hint}</p>
      )}
      {error && <p className="text-[11px] text-destructive">{error}</p>}
    </div>
  );
}