export const notificationKeys = {
  all: ["notifications"] as const,
  lists: () => [...notificationKeys.all, "list"] as const,
  list: (params: Record<string, unknown>) =>
    [...notificationKeys.lists(), params] as const,
  unreadCount: () => [...notificationKeys.all, "unread-count"] as const,
  preferences: () => [...notificationKeys.all, "preferences"] as const,
  announcementReport: (batchId: string) =>
    [...notificationKeys.all, "announcement", batchId] as const,
};

export const reminderKeys = {
  all: ["reminders"] as const,
  lists: () => [...reminderKeys.all, "list"] as const,
  list: (params: Record<string, unknown>) =>
    [...reminderKeys.lists(), params] as const,
  detail: (id: number) => [...reminderKeys.all, "detail", id] as const,
  presets: () => [...reminderKeys.all, "presets"] as const,
};