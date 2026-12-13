"use client";

import { Badge } from "@/shared/ui/badge";

export function RoleStatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <Badge variant={isActive ? "success" : "muted"}>
      {isActive ? "فعال" : "غیرفعال"}
    </Badge>
  );
}