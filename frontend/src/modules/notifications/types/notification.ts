export type NotificationEventType =
  | "task_assigned"
  | "task_status_changed"
  | "task_comment"
  | "task_reminder"
  | "project_completed"
  | "project_reminder"
  | "flow_applied"
  | "milestone_reached"
  | "time_off_reviewed"
  | "user_message"
  | "system_announcement";

export type MutedEventType = Exclude<NotificationEventType, "system_announcement">;

export interface Notification {
  id: number;
  organization_id: number;
  recipient_id: number;
  recipient_name: string;
  actor_id: number | null;
  actor_name: string | null;
  event_type: NotificationEventType;
  title: string;
  body: string;
  entity_type: string;
  entity_id: number | null;
  action_url: string;
  is_read: boolean;
  read_at: string | null;
  batch_id: string | null;
  acknowledged_at: string | null;
  is_acknowledged: boolean;
  email_sent_at: string | null;
  sms_sent_at: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface NotificationListResponse {
  unread_count: number;
  results: Notification[];
}

export interface NotificationUnreadCount {
  unread_count: number;
}

export interface NotificationMarkAllReadResponse {
  updated_count: number;
}

export interface NotificationPreference {
  id: number;
  organization_id: number;
  membership_id: number;
  in_app_enabled: boolean;
  email_enabled: boolean;
  sms_enabled: boolean;
  muted_events: MutedEventType[];
  updated_at: string;
}

export interface AnnouncementRecipientReport {
  notification_id: number;
  recipient_id: number;
  recipient_name: string;
  is_read: boolean;
  read_at: string | null;
  acknowledged_at: string | null;
  is_acknowledged: boolean;
}

export interface AnnouncementReport {
  batch_id: string;
  title: string;
  sent_count: number;
  read_count: number;
  unread_count: number;
  acknowledged_count: number;
  unacknowledged_count: number;
  recipients: AnnouncementRecipientReport[];
}

export interface OrganizationInboxItem {
  id: string;
  category: "activity" | "administrative" | "official_notice";
  product_id: string | null;
  notice_id: string | null;
  priority: "low" | "normal" | "high";
  is_pinned: boolean;
  source: string;
  title: string;
  body: string;
  created_at: string;
  delivered_at: string | null;
  read_at: string | null;
}

export interface OrganizationInboxPage {
  count: number;
  next: string | null;
  previous: string | null;
  results: OrganizationInboxItem[];
}

export interface OrganizationNotificationPreferences {
  activity_enabled: boolean;
  mandatory_categories: string[];
  channel: string;
}

export interface OrganizationNotice {
  id: string;
  sender_id: string;
  title: string;
  body: string;
  audience: "all" | "selected";
  created_at: string;
  recipient_count: number;
  read_count: number;
  unread_count: number;
}

export interface OrganizationNoticePage {
  count: number;
  next: string | null;
  previous: string | null;
  results: OrganizationNotice[];
}

export interface NotificationCategory {
  code: "official_notice" | "activity" | "administrative";
  label: string;
  mandatory: boolean;
  priority: "normal" | "high";
  pinned_until_read: boolean;
  supports_read_receipts: boolean;
  internal_only: boolean;
  send_permission: string | null;
  can_send_to_organization: boolean;
}

export interface NotificationCategories {
  categories: NotificationCategory[];
}

export interface NotificationDispatch {
  id: string;
  organization_id: string | null;
  product_id: string | null;
  category: "activity" | "official_notice";
  recipient_count: number;
  delivered_count: number;
  created_at: string;
}

export interface NotificationDispatchPage {
  count: number;
  next: string | null;
  previous: string | null;
  results: NotificationDispatch[];
}

export interface NotificationDispatchReceipt {
  recipient_id: string;
  username: string;
  delivered_at: string | null;
  read_at: string | null;
  is_read: boolean;
  organization_id: string;
}

export interface NoticeReceipt {
  recipient_id: string;
  username: string;
  delivered_at: string | null;
  read_at: string | null;
  is_read: boolean;
}

export interface NoticeReceiptPage {
  count: number;
  next: string | null;
  previous: string | null;
  results: NoticeReceipt[];
}

export interface DispatchReceiptPage {
  count: number;
  next: string | null;
  previous: string | null;
  results: NotificationDispatchReceipt[];
}

export interface CreateNotificationDispatchRequest {
  idempotency_key: string;
  category?: "activity" | "official_notice";
  title: string;
  body: string;
  recipient_ids?: string[];
}