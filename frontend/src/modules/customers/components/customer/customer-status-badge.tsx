"use client";

import { cn } from "@/shared/lib/cn";

interface Props {
  isActive: boolean;
  size?: "sm" | "default" | "lg";
}

const SIZES = {
  sm: "gap-1 px-2 py-0.5 text-[11px] [&>span]:h-1 [&>span]:w-1",
  default: "gap-1.5 px-2.5 py-1 text-xs [&>span]:h-1.5 [&>span]:w-1.5",
  lg: "gap-2 px-3 py-1.5 text-sm [&>span]:h-2 [&>span]:w-2",
};

export function CustomerStatusBadge({ isActive, size = "default" }: Props) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full font-medium ring-1",
        SIZES[size],
        isActive
          ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
          : "bg-gray-50 text-gray-600 ring-gray-200",
      )}
    >
      <span
        className={cn(
          "shrink-0 rounded-full",
          isActive ? "bg-emerald-500" : "bg-gray-400",
        )}
      />
      {isActive ? "فعال" : "غیرفعال"}
    </span>
  );
}