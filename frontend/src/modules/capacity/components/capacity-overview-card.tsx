"use client";

import { Skeleton } from "@/shared/ui/skeleton";
import { cn } from "@/shared/lib/cn";
import type { CapacityOverview } from "../types/capacity";
import { Users, Gauge, AlertTriangle, CalendarOff } from "lucide-react";

export function CapacityOverviewCard({
  data,
  isLoading,
}: {
  data: CapacityOverview | undefined;
  isLoading: boolean;
}) {
  if (isLoading || !data) {
    return (
      <div className="grid grid-cols-2 divide-x divide-border py-3 md:grid-cols-4 [&>*:nth-child(2n)]:border-t [&>*:nth-child(2n)]:md:border-t-0">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="px-4 py-2">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="mt-1.5 h-6 w-12" />
          </div>
        ))}
      </div>
    );
  }

  const utilTone =
    data.team_utilization_percent > 100
      ? "danger"
      : data.team_utilization_percent > 85
        ? "warning"
        : "success";

  return (
    <div className="grid grid-cols-2 divide-x divide-border py-3 md:grid-cols-4 [&>*:nth-child(2n)]:border-t [&>*:nth-child(2n)]:md:border-t-0">
      <StatItem
        icon={Users}
        label="اعضای تیم"
        value={data.total_members}
        tone="primary"
      />
      <StatItem
        icon={Gauge}
        label="اشغال تیم"
        value={`${data.team_utilization_percent.toFixed(0)}%`}
        tone={utilTone}
      />
      <StatItem
        icon={AlertTriangle}
        label="اعضای بیش‌بار"
        value={data.overallocated_members}
        tone={data.overallocated_members > 0 ? "danger" : "muted"}
      />
      <StatItem
        icon={CalendarOff}
        label="مرخصی (ساعت)"
        value={(data.total_time_off_minutes / 60).toFixed(1)}
        tone="info"
      />
    </div>
  );
}

const TONES = {
  primary: {
    icon: "bg-primary/10 text-primary",
    value: "text-foreground",
  },
  success: {
    icon: "bg-emerald-100 text-emerald-700",
    value: "text-emerald-700",
  },
  warning: {
    icon: "bg-amber-100 text-amber-700",
    value: "text-amber-700",
  },
  danger: {
    icon: "bg-red-100 text-red-700",
    value: "text-red-700",
  },
  info: {
    icon: "bg-sky-100 text-sky-700",
    value: "text-foreground",
  },
  muted: {
    icon: "bg-muted text-muted-foreground",
    value: "text-foreground",
  },
} as const;

function StatItem({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: typeof Users;
  label: string;
  value: string | number;
  tone: keyof typeof TONES;
}) {
  const t = TONES[tone];
  return (
    <div className="flex items-start gap-3 px-4 py-2">
      <div
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
          t.icon,
        )}
      >
        <Icon className="h-4 w-4" />
      </div>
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
      </div>
    </div>
  );
}
