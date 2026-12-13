"use client";

import { useState } from "react";
import { Button } from "@/shared/ui/button";
import { ApiError } from "@/shared/api/client";
import { ConfirmDeleteDialog } from "@/shared/components/confirm-delete-dialog";
import {
  useReminders,
  useCreateReminder,
  useUpdateReminder,
  useDeleteReminder,
} from "../hooks/use-reminders";
import { ReminderTable } from "./reminder-table";
import { ReminderFormDialog, type ReminderFormValues } from "./reminder-form";
import type { Reminder } from "../types/reminder";

export function ReminderSection() {
  const listQuery = useReminders({}, { enabled: true });
  const createMut = useCreateReminder();
  const updateMut = useUpdateReminder();
  const deleteMut = useDeleteReminder();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Reminder | null>(null);
  const [deleting, setDeleting] = useState<Reminder | null>(null);

  const reminders = listQuery.data ?? [];

  const submitError = createMut.error ?? updateMut.error;
  const submitErrorMessage =
    submitError instanceof ApiError ? submitError.message : null;

  const openCreate = () => {
    createMut.reset();
    updateMut.reset();
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (r: Reminder) => {
    createMut.reset();
    updateMut.reset();
    setEditing(r);
    setFormOpen(true);
  };

  const handleCreate = (input: ReminderFormValues) => {
    createMut.mutate(
      {
        target_type: input.target_type,
        task_id: input.task_id,
        project_id: input.project_id,
        recipient_id: input.recipient_id,
        trigger_type: input.trigger_type,
        offset_minutes: input.offset_minutes,
        remind_at: input.remind_at,
        title: input.title,
        message: input.message,
      },
      { onSuccess: () => setFormOpen(false) },
    );
  };

  const handleUpdate = (input: Partial<ReminderFormValues>) => {
    if (!editing) return;
    updateMut.mutate(
      {
        id: editing.id,
        input: {
          trigger_type: input.trigger_type,
          offset_minutes: input.offset_minutes,
          remind_at: input.remind_at,
          title: input.title,
          message: input.message,
        },
      },
      { onSuccess: () => setFormOpen(false) },
    );
  };

  const handleCancel = (r: Reminder) => {
    updateMut.mutate({ id: r.id, input: { status: "cancelled" } });
  };

  const handleDelete = () => {
    if (!deleting) return;
    deleteMut.mutate(deleting.id, { onSuccess: () => setDeleting(null) });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold">یادآورهای ددلاین</h2>
          <p className="text-xs text-muted-foreground">
            یادآوری برای تسک‌ها و پروژه‌ها در زمان مشخص
          </p>
        </div>
        <Button size="sm" onClick={openCreate}>
          یادآور جدید
        </Button>
      </div>

      <ReminderTable
        items={reminders}
        isLoading={listQuery.isPending}
        onEdit={openEdit}
        onCancel={handleCancel}
        onDelete={setDeleting}
      />

      <ReminderFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        initial={editing}
        defaultTarget={null}
        onSubmitCreate={handleCreate}
        onSubmitUpdate={handleUpdate}
        isSubmitting={createMut.isPending || updateMut.isPending}
        errorMessage={submitErrorMessage}
      />

      <ConfirmDeleteDialog
        open={!!deleting}
        onOpenChange={(v) => {
          if (!v) {
            setDeleting(null);
            deleteMut.reset();
          }
        }}
        title="حذف یادآور"
        description="این یادآور حذف می‌شود و دیگر ارسال نخواهد شد. این عملیات قابل بازگشت نیست."
        onConfirm={handleDelete}
        isPending={deleteMut.isPending}
        errorMessage={
          deleteMut.error instanceof ApiError ? deleteMut.error.message : null
        }
      />
    </div>
  );
}