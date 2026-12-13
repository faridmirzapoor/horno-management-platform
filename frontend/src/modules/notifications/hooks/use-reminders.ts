"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { notificationsApi, type CreateReminderInput, type UpdateReminderInput } from "../api/notifications.api";
import { reminderKeys } from "../queries/keys";

export function useReminders(
  params: {
    project_id?: number;
    task_id?: number;
    status?: string;
    target_type?: string;
    trigger_type?: string;
  } = {},
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: reminderKeys.list(params),
    queryFn: () => notificationsApi.listReminders(params),
    enabled: options?.enabled ?? true,
    staleTime: 30_000,
    retry: false,
  });
}

export function useReminderPresets() {
  return useQuery({
    queryKey: reminderKeys.presets(),
    queryFn: () => notificationsApi.getReminderPresets(),
    staleTime: 10 * 60_000,
    retry: false,
  });
}

export function useCreateReminder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateReminderInput) => notificationsApi.createReminder(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: reminderKeys.lists() });
    },
  });
}

export function useUpdateReminder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: UpdateReminderInput }) =>
      notificationsApi.updateReminder(id, input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: reminderKeys.lists() });
    },
  });
}

export function useDeleteReminder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => notificationsApi.deleteReminder(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: reminderKeys.lists() });
    },
  });
}