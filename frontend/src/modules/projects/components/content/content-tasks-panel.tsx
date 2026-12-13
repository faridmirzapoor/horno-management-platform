"use client";

import { useState } from "react";
import { Button } from "@/shared/ui/button";
import { Skeleton } from "@/shared/ui/skeleton";
import { Can } from "@/core/auth/require-permission";
import { ApiError } from "@/shared/api/client";
import { ConfirmDeleteDialog } from "@/shared/components/confirm-delete-dialog";
import { PERMS } from "@/core/auth/permissions";
import { useContentTasks } from "../../hooks/tasks/use-content-tasks";
import { useCreateTask } from "../../hooks/tasks/use-create-task";
import { useUpdateTask } from "../../hooks/tasks/use-update-task";
import { useDeleteTask } from "../../hooks/tasks/use-delete-task";
import { useTransitionTask } from "../../hooks/tasks/use-transition-task";
import { useProjectMembers } from "../../hooks/projects/use-project";
import { TaskRow } from "../task/task-row";
import { TaskFormDialog } from "../task/task-form";
import type { Task, TaskStatus } from "../../types/task";
import type {
  TaskCreateParsed,
  TaskUpdateInput,
} from "../../schemas/task.schema";

interface Props {
  projectId: number;
  contentId: number;
}

export function ContentTasksPanel({ projectId, contentId }: Props) {
  const tasksQuery = useContentTasks(projectId, contentId);
  const membersQuery = useProjectMembers(projectId);

  const createMut = useCreateTask(projectId, contentId);
  const updateMut = useUpdateTask(projectId, contentId);
  const deleteMut = useDeleteTask(projectId, contentId);
  const transitionMut = useTransitionTask(projectId, contentId);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [deleting, setDeleting] = useState<Task | null>(null);
  const [transitioningId, setTransitioningId] = useState<number | null>(null);

  const tasks = tasksQuery.data ?? [];
  const assignees = (membersQuery.data ?? []).map((m) => ({
    membership_id: m.membership_id,
    full_name: m.full_name,
    username: m.username,
  }));

  const submitError = createMut.error ?? updateMut.error;
  const submitErrorMessage =
    submitError instanceof ApiError ? submitError.message : null;
  const submitFieldErrors =
    submitError instanceof ApiError ? submitError.fieldErrors : undefined;

  const openCreate = () => {
    createMut.reset();
    updateMut.reset();
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (t: Task) => {
    createMut.reset();
    updateMut.reset();
    setEditing(t);
    setFormOpen(true);
  };

  const handleCreate = (input: TaskCreateParsed) => {
    createMut.mutate(input, { onSuccess: () => setFormOpen(false) });
  };

  const handleUpdate = (input: TaskUpdateInput) => {
    if (!editing) return;
    updateMut.mutate(
      { taskId: editing.id, input },
      { onSuccess: () => setFormOpen(false) },
    );
  };

  const handleDelete = () => {
    if (!deleting) return;
    deleteMut.mutate(deleting.id, { onSuccess: () => setDeleting(null) });
  };

  const handleTransition = (task: Task, status: TaskStatus) => {
    setTransitioningId(task.id);
    transitionMut.mutate(
      { taskId: task.id, status },
      { onSettled: () => setTransitioningId(null) },
    );
  };

  return (
    <div className="space-y-3 border-t bg-muted/20 p-3">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold">
          تسک‌های کانتنت ({tasks.length})
        </h4>
        <Can code={PERMS.taskCreate}>
          <Button size="sm" onClick={openCreate}>
            تسک جدید
          </Button>
        </Can>
      </div>

      {tasksQuery.isPending ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
          هنوز تسکی برای این کانتنت ثبت نشده است.
        </p>
      ) : (
        <div className="space-y-2">
          {tasks.map((t) => (
            <TaskRow
              key={t.id}
              task={t}
              onEdit={() => openEdit(t)}
              onDelete={() => setDeleting(t)}
              onTransition={(status) => handleTransition(t, status)}
              isTransitioning={transitioningId === t.id}
            />
          ))}
        </div>
      )}

      {tasksQuery.error instanceof ApiError && (
        <p className="text-xs text-destructive">{tasksQuery.error.message}</p>
      )}

      <TaskFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        initial={editing}
        assignees={assignees}
        onSubmitCreate={handleCreate}
        onSubmitUpdate={handleUpdate}
        isSubmitting={createMut.isPending || updateMut.isPending}
        errorMessage={submitErrorMessage}
        fieldErrors={submitFieldErrors}
      />

      <ConfirmDeleteDialog
        open={!!deleting}
        onOpenChange={(v) => {
          if (!v) {
            setDeleting(null);
            deleteMut.reset();
          }
        }}
        title={`حذف تسک «${deleting?.title ?? ""}»`}
        description="آیا از حذف این تسک مطمئن هستید؟ این عملیات قابل بازگشت نیست."
        onConfirm={handleDelete}
        isPending={deleteMut.isPending}
        errorMessage={
          deleteMut.error instanceof ApiError ? deleteMut.error.message : null
        }
      />
    </div>
  );
}