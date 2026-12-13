"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";
import { cn } from "@/shared/lib/cn";
import { useMyAgentStatus } from "../hooks/use-agent";

export function AgentCreditBadge() {
  const query = useMyAgentStatus();

  // اگر کاربر دسترسی ندارد یا خطا، هیچ‌چیز نشان نده
  if (query.isPending || query.error || !query.data?.has_permission) {
    return null;
  }

  const { balance, can_use } = query.data;

  return (
    <Link
      href="/dashboard/agents"
      title={`اعتبار ایجنت: ${balance}`}
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-1 text-xs font-medium transition-colors",
        can_use
          ? "border-primary/30 bg-primary/5 text-primary hover:bg-primary/10"
          : "border-border bg-muted text-muted-foreground",
      )}
    >
      <Sparkles className="h-3.5 w-3.5" />
      <span className="tabular-nums">{balance}</span>
    </Link>
  );
}