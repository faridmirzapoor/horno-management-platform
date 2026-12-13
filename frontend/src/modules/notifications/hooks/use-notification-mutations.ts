"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/core/auth/auth-provider";
import { notificationsApi } from "../api/notifications.api";
import { notificationKeys } from "../queries/keys";

export function useMarkRead() {
  const qc = useQueryClient();
  const { orgId } = useAuth();
  return useMutation({
    mutationFn: (id: string) => notificationsApi.organizationMarkRead(orgId!, id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: notificationKeys.lists() });
      void qc.invalidateQueries({ queryKey: notificationKeys.unreadCount() });
    },
  });
}

export function useMarkAllRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => notificationsApi.markAllRead(),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: notificationKeys.lists() });
      void qc.invalidateQueries({ queryKey: notificationKeys.unreadCount() });
    },
  });
}

export function useAcknowledgeNotification() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => notificationsApi.acknowledge(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: notificationKeys.lists() });
    },
  });
}

export function useSendMessage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: notificationsApi.sendMessage,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: notificationKeys.lists() });
    },
  });
}

export function useSendNotification() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: notificationsApi.sendNotification,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: notificationKeys.lists() });
      void qc.invalidateQueries({ queryKey: notificationKeys.unreadCount() });
    },
  });
}