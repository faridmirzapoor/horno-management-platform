export const endpoints = {
  notifications: {
    list: () => "/notifications",
    unreadCount: () => "/notifications/unread-count",
    read: (id: number) => `/notifications/${id}/read`,
    markAllRead: () => "/notifications/mark-all-read",
    acknowledge: (id: number) => `/notifications/${id}/acknowledge`,
    sendMessage: () => "/notifications/messages",
    sendNotification: () => "/notifications/send",
    preferences: () => "/notifications/preferences",
    updatePreferences: () => "/notifications/preferences",
    wsTicket: () => "/notifications/ws-ticket",
    announcementReport: (batchId: string) =>
      `/notifications/announcements/${batchId}/report`,
  },
  reminders: {
    list: () => "/notifications/reminders",
    create: () => "/notifications/reminders",
    detail: (id: number) => `/notifications/reminders/${id}`,
    update: (id: number) => `/notifications/reminders/${id}`,
    remove: (id: number) => `/notifications/reminders/${id}`,
    presets: () => "/notifications/reminders/presets",
  },
} as const;

export const organizationNotificationEndpoints = {
  inbox: (organizationId: string) =>
    `/organizations/${organizationId}/notifications/`,
  detail: (organizationId: string, deliveryId: string) =>
    `/organizations/${organizationId}/notifications/${deliveryId}/`,
  read: (organizationId: string, deliveryId: string) =>
    `/organizations/${organizationId}/notifications/${deliveryId}/read/`,
  unreadCount: (organizationId: string) =>
    `/organizations/${organizationId}/notifications/unread-count/`,
  preferences: (organizationId: string) =>
    `/organizations/${organizationId}/notifications/preferences/`,
  categories: (organizationId: string) =>
    `/organizations/${organizationId}/notifications/categories/`,
  notices: (organizationId: string) =>
    `/organizations/${organizationId}/notices/`,
  notice: (organizationId: string, noticeId: string) =>
    `/organizations/${organizationId}/notices/${noticeId}/`,
  noticeReceipts: (organizationId: string, noticeId: string) =>
    `/organizations/${organizationId}/notices/${noticeId}/receipts/`,
  dispatches: (organizationId: string) =>
    `/organizations/${organizationId}/notification-dispatches/`,
  organizationProductDispatches: (
    organizationId: string,
    productId: string,
  ) =>
    `/organizations/${organizationId}/products/${productId}/notification-dispatches/`,
  platformProductDispatches: (productId: string) =>
    `/platform/products/${productId}/notification-dispatches/`,
  dispatchReceipts: (dispatchId: string) =>
    `/notification-dispatches/${dispatchId}/receipts/`,
  wsTicket: (organizationId: string) =>
    `/organizations/${organizationId}/notifications/ws-ticket/`,
};