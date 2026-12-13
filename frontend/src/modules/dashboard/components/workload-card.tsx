"use client";

import Link from "next/link";
import { Skeleton } from "@/shared/ui/skeleton";
import { Button } from "@/shared/ui/button";
import { cn } from "@/shared/lib/cn";
import type { TaskSupervision } from "@/modules/projects/types/supervision";
import { ArrowLeft, Users } from "lucide-react";

export function WorkloadCard({
  data,
  isLoading,
}: {
  data: TaskSupervision | undefined;
  isLoading: boolean;
}) {
  if (isLoading || !data) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-40 w-full rounded-xl" />
      </div>
    );
  }

  const members = data.member_workload.slice(0, 6);
  const maxTotal = Math.max(1, ...members.map((m) => m.total_assigned));
  const totalAssigned = members.reduce((s, m) => s + m.total_assigned, 0);

  return (
    <div className="space-y-3">
      {/* هدر ساده — یک خط زیر */}
      <div className="flex items-center justify-between border-b border-border/60 pb-3">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold">بار کاری اعضا</h2>
          <span className="text-[11px] text-muted-foreground">
            {totalAssigned} تسک توزیع‌شده
          </span>
        </div>
        <Button asChild variant="ghost" size="sm" className="gap-1 text-xs">
          <Link href="/dashboard/tasks">
            کانبان
            <ArrowLeft className="h-3.5 w-3.5" />
          </Link>
        </Button>
      </div>

      {/* محتوا */}
      {members.length === 0 ? (
        <div className="rounded-xl border border-dashed py-12 text-center">
          <Users className="mx-auto mb-2 h-7 w-7 text-muted-foreground/40" />
          <p className="text-xs text-muted-foreground">
            عضوی با تسک فعال نیست.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {members.map((m) => {
            const pct = Math.round((m.total_assigned / maxTotal) * 100);
            const roleLabel =
              m.role_names.length > 0
                ? m.role_names.join("، ")
                : "بدون نقش";

            return (
              <Link
                key={m.membership_id}
                href={`/dashboard/capacity?member=${m.membership_id}`}
                className="group relative flex flex-col items-center gap-2 rounded-xl border border-border/60 bg-card p-3 text-center transition-all hover:border-primary/40 hover:shadow-sm"
              >
                {/* آواتار با حلقهٔ پیشرفت */}
                <div className="relative flex h-14 w-14 items-center justify-center">
                  <svg className="absolute h-14 w-14 -rotate-90" viewBox="0 0 56 56">
                    <circle
                      cx="28"
                      cy="28"
                      r="24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      className="text-muted"
                    />
                    <circle
                      cx="28"
                      cy="28"
                      r="24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeDasharray={`${(pct / 100) * 150.8} 150.8`}
                      className="text-primary transition-all duration-500"
                    />
                  </svg>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-primary/20 to-primary/5 text-sm font-bold text-primary">
                    {m.full_name.charAt(0)}
                  </div>
                </div>

                {/* نام + نقش */}
                <div className="w-full min-w-0">
                  <div className="truncate text-sm font-semibold group-hover:text-primary">
                    {m.full_name}
                  </div>
                  <div className="mt-0.5 truncate text-xs text-muted-foreground">
                    {roleLabel}
                  </div>
                </div>

                {/* تعداد تسک */}
                <div className="flex items-baseline gap-1">
                  <span className="text-base font-bold tabular-nums text-foreground">
                    {m.total_assigned}
                  </span>
                  <span className="text-xs text-muted-foreground">تسک</span>
                </div>

                {/* نقطه‌های وضعیت */}
                <div className="flex items-center gap-1">
                  {m.todo > 0 && (
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-slate-400"
                      title={`صف: ${m.todo}`}
                    />
                  )}
                  {m.in_progress > 0 && (
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-sky-500"
                      title={`در حال: ${m.in_progress}`}
                    />
                  )}
                  {m.in_review > 0 && (
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-amber-500"
                      title={`بررسی: ${m.in_review}`}
                    />
                  )}
                  {m.blocked > 0 && (
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-red-500"
                      title={`مسدود: ${m.blocked}`}
                    />
                  )}
                  {m.done > 0 && (
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                      title={`انجام: ${m.done}`}
                    />
                  )}
                </div>

                {/* بج سررسید */}
                {m.overdue > 0 && (
                  <span className="absolute end-1.5 top-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-bold text-white">
                    {m.overdue}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}