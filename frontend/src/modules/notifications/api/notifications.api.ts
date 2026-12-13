import { api } from "@/shared/api/client";
import { endpoints } from "./endpoints";
import type {
  AnnouncementReport,
  Notification,
  NotificationListResponse,
  NotificationMarkAllReadResponse,
  NotificationPreference,
  NotificationUnreadCount,
} from "../types/notification";
import type {
  Reminder,
  ReminderListResponse,
  ReminderPresetsResponse,
} from "../types/reminder";
import type { WebSocketTicketResponse } from "../types/websocket";
import { organizationNotificationEndpoints } from "./endpoints";
import type {
  CreateNotificationDispatchRequest,
  DispatchReceiptPage,
  NotificationCategories,
  NotificationDispatch,
  NotificationDispatchPage,
  OrganizationInboxItem,
  OrganizationInboxPage,
  OrganizationNotificationPreferences,
  OrganizationNotice,
  OrganizationNoticePage,
  NoticeReceiptPage,
} from "../types/notification";

export interface NotificationListParams {
  event_type?: string;
  sent_only?: boolean;
  unread_only?: boolean;
}

export interface SendMessageInput {
  recipient_id: number;
  title: string;
  body?: string;
  action_url?: string;
}

export interface SendNotificationInput {
  title: string;
  body?: string;
  event_type?: string;
  recipient_ids?: number[];
  role_ids?: number[];
  all_members?: boolean;
  action_url?: string;
}

export interface CreateReminderInput {
  target_type: "task" | "project";
  task_id?: number | null;
  project_id?: number | null;
  recipient_id?: number | null;
  trigger_type?: string;
  offset_minutes?: number | null;
  remind_at?: string | null;
  title?: string;
  message?: string;
}

export interface UpdateReminderInput {
  trigger_type?: string;
  offset_minutes?: number | null;
  remind_at?: string | null;
  title?: string;
  message?: string;
  status?: "pending" | "cancelled";
}

function cleanBody<T extends object>(obj: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined && v !== "")
  ) as Partial<T>;
}

export const notificationsApi = {
  organizationInbox: (
    organizationId: string,
    page = 1,
    params?: { unread?: boolean; category?: string; product_id?: string },
  ) =>
    api.get<OrganizationInboxPage>(
      organizationNotificationEndpoints.inbox(organizationId),
      { params: { page, ...params } },
    ),

  organizationInboxDetail: (organizationId: string, deliveryId: string) =>
    api.get<OrganizationInboxItem>(
      organizationNotificationEndpoints.detail(organizationId, deliveryId),
    ),

  organizationMarkRead: (organizationId: string, deliveryId: string) =>
    api.post<OrganizationInboxItem>(
      organizationNotificationEndpoints.read(organizationId, deliveryId),
      {},
    ),

  organizationUnreadCount: (organizationId: string) =>
    api.get<{ unread_count: number }>(
      organizationNotificationEndpoints.unreadCount(organizationId),
    ),

  organizationPreferences: (organizationId: string) =>
    api.get<OrganizationNotificationPreferences>(
      organizationNotificationEndpoints.preferences(organizationId),
    ),

  organizationUpdatePreferences: (
    organizationId: string,
    activityEnabled: boolean,
  ) =>
    api.put<OrganizationNotificationPreferences>(
      organizationNotificationEndpoints.preferences(organizationId),
      { activity_enabled: activityEnabled },
    ),

  organizationNotices: (organizationId: string, page = 1) =>
    api.get<OrganizationNoticePage>(
      organizationNotificationEndpoints.notices(organizationId),
      { params: { page } },
    ),

  organizationNoticeDetail: (organizationId: string, noticeId: string) =>
    api.get<OrganizationNotice>(
      organizationNotificationEndpoints.notice(organizationId, noticeId),
    ),

  organizationNoticeReceipts: (
    organizationId: string,
    noticeId: string,
    page = 1,
    read?: boolean,
  ) =>
    api.get<NoticeReceiptPage>(
      organizationNotificationEndpoints.noticeReceipts(
        organizationId,
        noticeId,
      ),
      { params: { page, read } },
    ),

  organizationNotificationCategories: (organizationId: string) =>
    api.get<NotificationCategories>(
      organizationNotificationEndpoints.categories(organizationId),
    ),

  organizationDispatches: (
    organizationId: string,
    page = 1,
    productId?: string,
  ) =>
    api.get<NotificationDispatchPage>(
      productId
        ? organizationNotificationEndpoints.organizationProductDispatches(
            organizationId,
            productId,
          )
        : organizationNotificationEndpoints.dispatches(organizationId),
      { params: { page } },
    ),

  organizationCreateDispatch: (
    organizationId: string,
    body: CreateNotificationDispatchRequest,
    productId?: string,
  ) =>
    api.post<NotificationDispatch>(
      productId
        ? organizationNotificationEndpoints.organizationProductDispatches(
            organizationId,
            productId,
          )
        : organizationNotificationEndpoints.dispatches(organizationId),
      body,
    ),

  platformProductDispatches: (productId: string, page = 1) =>
    api.get<NotificationDispatchPage>(
      organizationNotificationEndpoints.platformProductDispatches(productId),
      { params: { page } },
    ),

  platformCreateProductDispatch: (
    productId: string,
    body: CreateNotificationDispatchRequest,
  ) =>
    api.post<NotificationDispatch>(
      organizationNotificationEndpoints.platformProductDispatches(productId),
      body,
    ),

  dispatchReceipts: (dispatchId: string, page = 1, read?: boolean) =>
    api.get<DispatchReceiptPage>(
      organizationNotificationEndpoints.dispatchReceipts(dispatchId),
      { params: { page, read } },
    ),

  organizationCreateNotice: (
    organizationId: string,
    body: {
      idempotency_key: string;
      title: string;
      body: string;
      recipient_ids?: string[];
    },
  ) =>
    api.post<OrganizationNotice>(
      organizationNotificationEndpoints.notices(organizationId),
      body,
    ),

  // ---- Notifications ----
  list: (params?: NotificationListParams): Promise<NotificationListResponse> => {
    return api.get<NotificationListResponse>(endpoints.notifications.list(), {
      params: params as Record<string, string | boolean | undefined>,
    });
  },

  unreadCount: (): Promise<NotificationUnreadCount> => {
    return api.get<NotificationUnreadCount>(endpoints.notifications.unreadCount());
  },

  markRead: (id: number): Promise<Notification> => {
    return api.post<Notification>(endpoints.notifications.read(id), {});
  },

  markAllRead: (): Promise<NotificationMarkAllReadResponse> => {
    return api.post<NotificationMarkAllReadResponse>(
      endpoints.notifications.markAllRead(),
      {},
    );
  },

  acknowledge: (id: number): Promise<Notification> => {
    return api.post<Notification>(endpoints.notifications.acknowledge(id), {});
  },

  sendMessage: (input: SendMessageInput): Promise<Notification> => {
    return api.post<Notification>(
      endpoints.notifications.sendMessage(),
      cleanBody(input),
    );
  },

  sendNotification: (input: SendNotificationInput): Promise<{
    sent_count: number;
    batch_id: string | null;
    results: Notification[];
  }> => {
    return api.post(endpoints.notifications.sendNotification(), cleanBody(input));
  },

  // ---- Preferences ----
  getPreferences: (): Promise<NotificationPreference> => {
    return api.get<NotificationPreference>(endpoints.notifications.preferences());
  },

  updatePreferences: (
    input: Partial<Pick<NotificationPreference, "in_app_enabled" | "email_enabled" | "sms_enabled" | "muted_events">>,
  ): Promise<NotificationPreference> => {
    return api.patch<NotificationPreference>(
      endpoints.notifications.updatePreferences(),
      cleanBody(input),
    );
  },

  // ---- WebSocket ----
  getWsTicket: (organizationId: string): Promise<WebSocketTicketResponse> => {
    return api.post<WebSocketTicketResponse>(
      organizationNotificationEndpoints.wsTicket(organizationId),
      {},
    );
  },

  // ---- Announcement ----
  getAnnouncementReport: (batchId: string): Promise<AnnouncementReport> => {
    return api.get<AnnouncementReport>(
      endpoints.notifications.announcementReport(batchId),
    );
  },

  // ---- Reminders ----
  listReminders: async (params?: {
    project_id?: number;
    task_id?: number;
    status?: string;
    target_type?: string;
    trigger_type?: string;
  }): Promise<Reminder[]> => {
    const res = await api.get<ReminderListResponse>(endpoints.reminders.list(), {
      params: params as Record<string, string | number | undefined>,
    });
    return res.results;
  },

  createReminder: (input: CreateReminderInput): Promise<Reminder> => {
    return api.post<Reminder>(endpoints.reminders.create(), cleanBody(input));
  },

  getReminder: (id: number): Promise<Reminder> => {
    return api.get<Reminder>(endpoints.reminders.detail(id));
  },

  updateReminder: (id: number, input: UpdateReminderInput): Promise<Reminder> => {
    return api.patch<Reminder>(endpoints.reminders.update(id), cleanBody(input));
  },

  deleteReminder: (id: number): Promise<{ detail: string }> => {
    return api.delete<{ detail: string }>(endpoints.reminders.remove(id));
  },

  getReminderPresets: (): Promise<ReminderPresetsResponse> => {
    return api.get<ReminderPresetsResponse>(endpoints.reminders.presets());
  },
};