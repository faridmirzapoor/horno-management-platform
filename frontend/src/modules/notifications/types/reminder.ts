export type ReminderTargetType = "task" | "project";
export type ReminderTriggerType =
  | "before_deadline"
  | "at_deadline"
  | "after_deadline"
  | "custom_datetime";
export type ReminderStatus = "pending" | "sent" | "cancelled";
export type ReminderUpdateStatus = "pending" | "cancelled";

export interface Reminder {
  id: number;
  organization_id: number;
  recipient_id: number;
  recipient_name: string;
  created_by_id: number | null;
  created_by_name: string | null;
  target_type: ReminderTargetType;
  task_id: number | null;
  task_code: string | null;
  task_title: string | null;
  project_id: number | null;
  project_code: string | null;
  project_name: string | null;
  target_deadline: string | null;
  trigger_type: ReminderTriggerType;
  offset_minutes: number | null;
  remind_at: string;
  title: string;
  message: string;
  status: ReminderStatus;
  sent_at: string | null;
  notification_id: number | null;
  created_at: string;
  updated_at: string;
}

export interface ReminderListResponse {
  results: Reminder[];
}

export interface ReminderPresetItem {
  key: string;
  label: string;
  trigger_type: ReminderTriggerType;
  offset_minutes: number | null;
}

export interface ReminderPresetsResponse {
  presets: ReminderPresetItem[];
}