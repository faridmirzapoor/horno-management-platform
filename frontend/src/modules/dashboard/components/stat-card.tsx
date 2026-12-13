"use client";

import { cn } from "@/shared/lib/cn";
import type { LucideIcon } from "lucide-react";

const TONES = {
  default: {
    iconBg: "bg-primary/10",
    iconColor: "text-primary",
    value: "text-foreground",
    hint: "text-muted-foreground",
  },
  success: {
    iconBg: "bg-emerald-100",
    iconColor: "text-emerald-700",
    value: "text-emerald-700",
    hint: "text-emerald-600",
  },
  warning: {
    iconBg: "bg-amber-100",
    iconColor: "text-amber-700",
    value: "text-amber-700",
    hint: "text-amber-600",
  },
  danger: {
    iconBg: "bg-red-100",
    iconColor: "text-red-700",
    value: "text-red-700",
    hint: "text-red-600",
  },
} as const;

interface Props {
  label: string;
  value: string | number;
  hint?: string;
  icon?: LucideIcon;
  tone?: keyof typeof TONES;
  className?: string;
}

export function StatBlock({
  label,
  value,
  hint,
  icon: Icon,
  tone = "default",
  className,
}: Props) {
  const t = TONES[tone];

  return (
    <div className={cn("flex items-start gap-3 px-4 py-2", className)}>
      {Icon && (
        <div
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
            t.iconBg,
            t.iconColor,
          )}
        >
          <Icon className="h-4 w-4" />
        </div>
      )}
      <div className="min-w-0">
        <div className="text-xs text-muted-foreground">{label}</div>
        <div
          className={cn(
            "text-xl font-bold tabular-nums leading-tight",
            t.value,
          )}
        >
          {value}
        </div>
        {hint && <div className={cn("text-[11px]", t.hint)}>{hint}</div>}
      </div>
    </div>
  );
}