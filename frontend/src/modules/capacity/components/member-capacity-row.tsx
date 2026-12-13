"use client";

import { useState } from "react";
import { Button } from "@/shared/ui/button";
import { Can } from "@/core/auth/require-permission";
import { PERMS } from "@/core/auth/permissions";
import { cn } from "@/shared/lib/cn";
import {
  Settings2,
  Clock,
  CalendarOff,
  Layers,
  TrendingDown,
  ChevronDown,
} from "lucide-react";
import type { MemberCapacityOverviewItem } from "../types/capacity";

interface Props {
  member: MemberCapacityOverviewItem;
  onEditProfile: () => void;
}

const STAT_TONES = {
  primary: {
    bg: "bg-primary/5",
    icon: "bg-primary/10 text-primary",
    label: "text-muted-foreground",
  },
  info: {
    bg: "bg-sky-50",
    icon: "bg-sky-100 text-sky-700",
    label: "text-sky-700",
  },
  warning: {
    bg: "bg-amber-50",
    icon: "bg-amber-100 text-amber-700",
    label: "text-amber-700",
  },
  success: {
    bg: "bg-emerald-50",
    icon: "bg-emerald-100 text-emerald-700",
    label: "text-emerald-700",
  },
  danger: {
    bg: "bg-red-50",
    icon: "bg-red-100 text-red-700",
    label: "text-red-700",
  },
} as const;

export function MemberCapacityRow({ member, onEditProfile }: Props) {
  const [expanded, setExpanded] = useState(false);

  const util = member.utilization_percent;
  const isOver = member.is_overallocated || util > 100;
  const isWarning = util > 85 && !isOver;

  const tone = isOver ? "danger" : isWarning ? "warning" : "success";

  const tones = {
    success: {
      ring: "text-emerald-500",
      badge: "bg-emerald-50 text-emerald-700 ring-emerald-200",
      dot: "bg-emerald-500",
      label: "متوازن",
      avatar: "from-emerald-500/20 to-emerald-500/5 text-emerald-700",
    },
    warning: {
      ring: "text-amber-500",
      badge: "bg-amber-50 text-amber-800 ring-amber-200",
      dot: "bg-amber-500",
      label: "نزدیک اشباع",
      avatar: "from-amber-500/20 to-amber-500/5 text-amber-700",
    },
    danger: {
      ring: "text-red-500",
      badge: "bg-red-50 text-red-700 ring-red-200",
      dot: "bg-red-500",
      label: "بیش‌بار",
      avatar: "from-red-500/20 to-red-500/5 text-red-700",
    },
  }[tone];

  // حلقهٔ ۶۴px
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - Math.min(util, 100) / 100);

  return (
    <div className="group rounded-xl border border-border/60 bg-card transition-all hover:border-primary/30 hover:shadow-sm">
      {/* ردیف اصلی */}
      <div className="flex items-center gap-3 p-3 sm:gap-4">
        {/* حلقهٔ ۶۴px دور آواتار */}
        <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
          <svg className="absolute h-16 w-16 -rotate-90" viewBox="0 0 64 64">
            <circle
              cx="32"
              cy="32"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              className="text-muted"
            />
            <circle
              cx="32"
              cy="32"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className={cn("transition-all duration-500", tones.ring)}
            />
          </svg>
          <div
            className={cn(
              "flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br text-sm font-semibold",
              tones.avatar,
            )}
          >
            {member.full_name.charAt(0)}
          </div>
        </div>

        {/* اطلاعات */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-sm font-semibold">
              {member.full_name}
            </h3>
            <span
              className={cn(
                "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1",
                tones.badge,
              )}
            >
              <span className={cn("h-1.5 w-1.5 rounded-full", tones.dot)} />
              {tones.label}
            </span>
          </div>
          <div className="mt-0.5 truncate text-[11px] text-muted-foreground">
            {member.role_names.join("، ") || "بدون نقش"}
          </div>
        </div>

        {/* درصد + دکمه‌ها */}
        <div className="flex shrink-0 items-center gap-1">
          <div className="text-end">
            <div className={cn("text-base font-bold tabular-nums", tones.ring)}>
              {util.toFixed(0)}%
            </div>
            <div className="text-[10px] text-muted-foreground">اشغال</div>
          </div>

          {/* دکمهٔ باز/بسته */}
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            aria-label={expanded ? "بستن جزئیات" : "باز کردن جزئیات"}
          >
            <ChevronDown
              className={cn(
                "h-4 w-4 transition-transform",
                expanded && "rotate-180",
              )}
            />
          </Button>

          <Can code={PERMS.capacityWrite}>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 opacity-0 transition-opacity group-hover:opacity-100"
              onClick={onEditProfile}
              aria-label="تنظیم ظرفیت"
              title="تنظیم ظرفیت"
            >
              <Settings2 className="h-3.5 w-3.5" />
            </Button>
          </Can>
        </div>
      </div>

      {/* آمار جمع‌شده — فقط وقتی expanded */}
      {expanded && (
        <div className="grid grid-cols-2 gap-2 border-t border-border/60 p-3 sm:grid-cols-4">
          <StatItem
            icon={Clock}
            label="ظرفیت خالی"
            value={`${(member.available_minutes / 60).toFixed(1)}h`}
            tone="primary"
          />
          <StatItem
            icon={CalendarOff}
            label="مرخصی"
            value={`${(member.time_off_minutes / 60).toFixed(1)}h`}
            tone="info"
          />
          <StatItem
            icon={Layers}
            label="تخمین تسک"
            value={`${(member.assigned_estimated_minutes / 60).toFixed(1)}h`}
            tone="warning"
          />
          <StatItem
            icon={TrendingDown}
            label="باقیمانده"
            value={`${(member.remaining_minutes / 60).toFixed(1)}h`}
            tone={member.remaining_minutes < 0 ? "danger" : "success"}
          />
        </div>
      )}
    </div>
  );
}

function StatItem({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: typeof Clock;
  label: string;
  value: string;
  tone: keyof typeof STAT_TONES;
}) {
  const t = STAT_TONES[tone];
  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-lg p-2",
        t.bg,
      )}
    >
      <div
        className={cn(
          "flex h-7 w-7 shrink-0 items-center justify-center rounded-md",
          t.icon,
        )}
      >
        <Icon className="h-3.5 w-3.5" />
      </div>
      <div className="min-w-0">
        <div className={cn("text-[10px] font-medium", t.label)}>{label}</div>
        <div className="text-sm font-bold tabular-nums">{value}</div>
      </div>
    </div>
  );
}