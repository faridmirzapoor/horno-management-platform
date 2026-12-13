"use client";

import { Skeleton } from "@/shared/ui/skeleton";
import { cn } from "@/shared/lib/cn";
import type { TaskComment } from "../../types/task";

interface Props {
  comments: TaskComment[];
  isLoading?: boolean;
}

export function TaskCommentList({ comments, isLoading }: Props) {
  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </div>
    );
  }

  if (comments.length === 0) {
    return (
      <p className="py-6 text-center text-xs text-muted-foreground">
        هنوز کامنتی ثبت نشده است.
      </p>
    );
  }

  return (
    <ul className="space-y-2">
      {comments.map((c) => (
        <li
          key={c.id}
          className={cn(
            "rounded-md border p-3 text-sm",
            c.is_internal && "border-amber-300 bg-amber-50/50",
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium">
              {c.author_name ?? "کاربر"}
            </span>
            <span className="text-[10px] text-muted-foreground">
              {new Date(c.created_at).toLocaleString("fa-IR")}
            </span>
          </div>
          {c.is_internal && (
            <span className="mt-1 inline-block rounded bg-amber-100 px-1.5 py-0.5 text-[10px] text-amber-800">
              یادداشت داخلی
            </span>
          )}
          <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">
            {c.body}
          </p>
        </li>
      ))}
    </ul>
  );
}