"use client";

import { useState } from "react";
import { Skeleton } from "@/shared/ui/skeleton";
import { Button } from "@/shared/ui/button";
import { Can } from "@/core/auth/require-permission";
import { PERMS } from "@/core/auth/permissions";
import { ApiError } from "@/shared/api/client";
import { PageGuard } from "@/shared/components/page-guard";
import { useTaskDetail } from "../hooks/tasks/use-task-detail";
import {
  useTaskComments,
  useAddTaskComment,
} from "../hooks/tasks/use-task-comments";
import { useTaskHistory } from "../hooks/tasks/use-task-history";
import { useTransitionTask } from "../hooks/tasks/use-transition-task";
import { useAssignTask } from "../hooks/tasks/use-assign-task";
import { useProjectMembers } from "../hooks/projects/use-project";
import { TaskStatusBadge } from "../components/task/task-status-badge";
import { TaskPriorityBadge } from "../components/task/task-priority-badge";
import { TaskCommentList } from "../components/task/task-comment-list";
import { TaskCommentForm } from "../components/task/task-comment-form";
import { TaskHistoryList } from "../components/task/task-history-list";
import {
  ALLOWED_TRANSITIONS,
  TASK_STATUSES,
  type TaskStatus,
} from "../types/task";
import { TASK_STATUS_LABELS } from "../constants";
import { Bell } from "lucide-react";
import { useCreateReminder } from "@/modules/notifications/hooks/use-reminders";
import {
  ReminderFormDialog,
  type ReminderFormValues,
} from "@/modules/notifications/components/reminder-form";

interface Props {
  taskId: number;
  projectId: number;
  /** در حالت مودال true (دکمهٔ بستن به لیست برمی‌گردد) */
  inModal?: boolean;
}

export function TaskDetailView({ taskId, projectId }: Props) {
  const detailQuery = useTaskDetail(taskId);
  const commentsQuery = useTaskComments(taskId);
  const historyQuery = useTaskHistory(taskId);
  const membersQuery = useProjectMembers(projectId);

  const addCommentMut = useAddTaskComment(taskId);
  const transitionMut = useTransitionTask(projectId);
  const assignMut = useAssignTask(projectId);
  const createReminderMut = useCreateReminder();

  const [tab, setTab] = useState<"comments" | "history">("comments");
  const [reminderOpen, setReminderOpen] = useState(false);

  const task = detailQuery.data;
  const members = membersQuery.data ?? [];

  // گذارهای مجاز از وضعیت فعلی
  const allowedTransitions = task
    ? TASK_STATUSES.filter((s) => ALLOWED_TRANSITIONS[task.status]?.has(s))
    : [];

  const handleCreateReminder = (input: ReminderFormValues) => {
    createReminderMut.mutate(
      {
        target_type: "task",
        task_id: taskId,
        trigger_type: input.trigger_type,
        offset_minutes: input.offset_minutes,
        remind_at: input.remind_at,
        title: input.title,
        message: input.message,
      },
      { onSuccess: () => setReminderOpen(false) },
    );
  };

  return (
    <PageGuard
      isPending={detailQuery.isPending}
      error={detailQuery.error}
      onRetry={() => void detailQuery.refetch()}
      forbiddenBack={`/dashboard/projects/${projectId}/board`}
      notFoundBack={`/dashboard/projects/${projectId}/board`}
      loadingFallback={
        <div className="space-y-3">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      }
    >
      {task && (
        <div className="space-y-4">
          {/* هدر */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h1 className="text-lg font-semibold">{task.title}</h1>
              <div className="flex flex-wrap items-center gap-2">
                <TaskStatusBadge status={task.status} />
                <TaskPriorityBadge priority={task.priority} />
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              {task.project_name}
              {task.content_title ? ` • ${task.content_title}` : ""}
              {task.code ? ` • ${task.code}` : ""}
            </p>
          </div>

          {/* عملیات: تغییر وضعیت + مسئول + یادآور */}
          <div className="flex flex-wrap items-end gap-3 rounded-xl border border-border/60 bg-card p-3">
            <Can code={PERMS.taskWrite}>
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground">
                  تغییر وضعیت
                </span>
                <select
                  className="h-9 rounded-lg border bg-background px-2 text-sm"
                  value=""
                  disabled={
                    transitionMut.isPending || allowedTransitions.length === 0
                  }
                  onChange={(e) => {
                    const v = e.target.value as TaskStatus;
                    if (v) transitionMut.mutate({ taskId, status: v });
                  }}
                >
                  <option value="">—</option>
                  {allowedTransitions.map((s) => (
                    <option key={s} value={s}>
                      {TASK_STATUS_LABELS[s]}
                    </option>
                  ))}
                </select>
              </div>
            </Can>

            <Can code={PERMS.taskAssign}>
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground">مسئول</span>
                <select
                  className="h-9 rounded-lg border bg-background px-2 text-sm"
                  value={task.assignee_id ?? ""}
                  disabled={assignMut.isPending}
                  onChange={(e) =>
                    assignMut.mutate({
                      taskId,
                      assigneeId: e.target.value
                        ? Number(e.target.value)
                        : null,
                    })
                  }
                >
                  <option value="">— بدون مسئول —</option>
                  {members.map((m) => (
                    <option key={m.membership_id} value={m.membership_id}>
                      {m.full_name || m.username}
                    </option>
                  ))}
                </select>
              </div>
            </Can>

            {/* دکمهٔ یادآور */}
            <Can code={PERMS.taskRead}>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  createReminderMut.reset();
                  setReminderOpen(true);
                }}
              >
                <Bell className="me-1 h-4 w-4" />
                یادآور
              </Button>
            </Can>

            {/* خطاها */}
            {transitionMut.error instanceof ApiError && (
              <p className="text-xs text-destructive">
                {transitionMut.error.message}
              </p>
            )}
            {assignMut.error instanceof ApiError && (
              <p className="text-xs text-destructive">
                {assignMut.error.message}
              </p>
            )}
          </div>

          {/* توضیحات */}
          <div className="rounded-xl border border-border/60 bg-card p-3">
            <h2 className="mb-1 text-sm font-semibold">توضیحات</h2>
            <p className="whitespace-pre-wrap text-sm text-muted-foreground">
              {task.description?.trim() || "توضیحی ثبت نشده است."}
            </p>
          </div>

          {/* تب‌های کامنت و تاریخچه */}
          <div className="rounded-xl border border-border/60 bg-card">
            <div className="flex gap-1 border-b px-2">
              <button
                className={`px-3 py-2 text-sm ${
                  tab === "comments"
                    ? "border-b-2 border-primary font-medium"
                    : "text-muted-foreground"
                }`}
                onClick={() => setTab("comments")}
              >
                دیدگاه‌ها ({commentsQuery.data?.length ?? 0})
              </button>
              <button
                className={`px-3 py-2 text-sm ${
                  tab === "history"
                    ? "border-b-2 border-primary font-medium"
                    : "text-muted-foreground"
                }`}
                onClick={() => setTab("history")}
              >
                تاریخچه
              </button>
            </div>

            <div className="p-3">
              {tab === "comments" ? (
                <div className="space-y-3">
                  <TaskCommentList
                    comments={commentsQuery.data ?? []}
                    isLoading={commentsQuery.isPending}
                  />
                  <Can
                    anyOf={[
                      PERMS.taskComment,
                      PERMS.taskWrite,
                      PERMS.taskWriteAll,
                    ]}
                  >
                    <TaskCommentForm
                      onSubmit={(input) => addCommentMut.mutate(input)}
                      isSubmitting={addCommentMut.isPending}
                      errorMessage={
                        addCommentMut.error instanceof ApiError
                          ? addCommentMut.error.message
                          : null
                      }
                    />
                  </Can>
                </div>
              ) : (
                <TaskHistoryList
                  history={historyQuery.data ?? []}
                  isLoading={historyQuery.isPending}
                />
              )}
            </div>
          </div>

          {/* دیالوگ یادآور */}
          <ReminderFormDialog
            open={reminderOpen}
            onOpenChange={(v) => {
              if (!v) createReminderMut.reset();
              setReminderOpen(v);
            }}
            initial={null}
            defaultTarget={{
              type: "task",
              id: taskId,
              label: task.title,
            }}
            onSubmitCreate={handleCreateReminder}
            onSubmitUpdate={() => {}}
            isSubmitting={createReminderMut.isPending}
            errorMessage={
              createReminderMut.error instanceof ApiError
                ? createReminderMut.error.message
                : null
            }
          />
        </div>
      )}
    </PageGuard>
  );
}