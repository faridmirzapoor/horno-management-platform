export const PERMS = {
  // ---- پروژه ----
  projectRead: "hiflow.project.read",
  projectReadAll: "hiflow.project.read_all",
  projectWrite: "hiflow.project.write",
  projectCreate: "hiflow.project.create",
  projectDelete: "hiflow.project.delete",
  projectManageMembers: "hiflow.project.manage_members",

  // ---- کانتنت ----
  contentRead: "hiflow.content.read",
  contentCreate: "hiflow.content.create",
  contentWrite: "hiflow.content.write",
  contentDelete: "hiflow.content.delete",

  // ---- تسک ----
  taskRead: "hiflow.task.read",
  taskReadAll: "hiflow.task.read_all",
  taskWrite: "hiflow.task.write",
  taskWriteAll: "hiflow.task.write_all",
  taskCreate: "hiflow.task.create",
  taskDelete: "hiflow.task.delete",
  taskAssign: "hiflow.task.assign",
  taskComment: "hiflow.task.comment",

  // ---- مشتری ----
  customerRead: "hiflow.customer.read",
  customerCreate: "hiflow.customer.create",
  customerWrite: "hiflow.customer.write",
  customerDelete: "hiflow.customer.delete",

  // ---- عضو (core.member.*) ----
  memberRead: "members.view",
  memberInvite: "members.invite",
  memberManage: "members.manage",
  accessManage: "access.manage",
  sectionsView: "sections.view",
  entitlementsView: "entitlements.view",
  memberCreate: "core.member.create",
  memberUpdate: "core.member.update",
  memberDelete: "core.member.delete",
  /** alias سازگاری: قبلاً برای write استفاده می‌شد */
  memberWrite: "core.member.create",

  // ---- نقش (core.role.*) ----
  roleRead: "access.manage",
  roleCreate: "core.role.create",
  roleUpdate: "core.role.update",
  roleDelete: "core.role.delete",
  roleAssign: "core.role.assign",
  /** alias سازگاری */
  roleWrite: "core.role.create",

  // ---- سازمان (core.organization.*) ----
  organizationRead: "core.organization.read",
  organizationUpdate: "core.organization.update",
  /** alias سازگاری */
  organizationWrite: "core.organization.update",

  // ---- سایر ----
  analyticsRead: "hiflow.analytics.read",
  milestoneRead: "hiflow.milestone.read",
  milestoneWrite: "hiflow.milestone.write",
  milestoneCreate: "hiflow.milestone.create",
  milestoneDelete: "hiflow.milestone.delete",
  flowRead: "hiflow.flow.read",
  flowWrite: "hiflow.flow.write",
  flowCreate: "hiflow.flow.create",
  flowDelete: "hiflow.flow.delete",
  historyRead: "hiflow.history.read",
  capacityRead: "hiflow.capacity.read",
  capacityWrite: "hiflow.capacity.write",
  worklogRead: "hiflow.worklog.read",
  worklogWrite: "hiflow.worklog.write",
  worklogReadAll: "hiflow.worklog.read_all",
  worklogWriteAll: "hiflow.worklog.write_all",
  notificationSend: "hiflow.notification.send",
  noticesSend: "notices.send",
  notificationsSend: "notifications.send",
  auditView: "audit.view",
  agentRead: "hiflow.agent.read",
  agentWrite: "hiflow.agent.write",

  agentManageCredits: "hiflow.instagram_trend.manage_credits",
} as const;

export type PermissionCode = (typeof PERMS)[keyof typeof PERMS];

/**
 * aliasهای قدیمی (بدون پیشوند یا نام‌های کوتاه‌شده) → کد واقعی.
 * این‌ها فقط برای سازگاری کدهای موجود هستند.
 */
export const LEGACY_PERM_ALIASES: Record<string, PermissionCode> = {
  // پروژه
  "project.read": PERMS.projectRead,
  "project.write": PERMS.projectWrite,
  "project.delete": PERMS.projectDelete,
  "project.read_all": PERMS.projectReadAll,
  "project.manage_members": PERMS.projectManageMembers,

  // کانتنت
  "content.read": PERMS.contentRead,
  "content.write": PERMS.contentWrite,
  "content.create": PERMS.contentCreate,
  "content.delete": PERMS.contentDelete,

  // تسک
  "task.read": PERMS.taskRead,
  "task.read_all": PERMS.taskReadAll,
  "task.write": PERMS.taskWrite,
  "task.write_all": PERMS.taskWriteAll,
  "task.create": PERMS.taskCreate,
  "task.delete": PERMS.taskDelete,
  "task.assign": PERMS.taskAssign,
  "task.comment": PERMS.taskComment,

  // مشتری
  "customer.read": PERMS.customerRead,
  "customer.write": PERMS.customerWrite,
  "customer.create": PERMS.customerCreate,
  "customer.delete": PERMS.customerDelete,

  // عضو — نسخه‌های قدیمی hiflow.member.* که در کد نوشته بودیم
  "member.read": PERMS.memberRead,
  "member.write": PERMS.memberWrite,
  "member.create": PERMS.memberCreate,
  "member.update": PERMS.memberUpdate,
  "member.delete": PERMS.memberDelete,
  "hiflow.member.read": PERMS.memberRead,
  "hiflow.member.write": PERMS.memberCreate,
  "hiflow.member.create": PERMS.memberCreate,
  "hiflow.member.update": PERMS.memberUpdate,
  "hiflow.member.delete": PERMS.memberDelete,
  "core.member.read": PERMS.memberRead,
  "members.manage": PERMS.memberManage,
  "members.invite": PERMS.memberInvite,
  "access.manage": PERMS.accessManage,

  // نقش — نسخه‌های قدیمی hiflow.role.*
  "role.read": PERMS.roleRead,
  "role.write": PERMS.roleWrite,
  "role.create": PERMS.roleCreate,
  "role.update": PERMS.roleUpdate,
  "role.delete": PERMS.roleDelete,
  "role.assign": PERMS.roleAssign,
  "hiflow.role.read": PERMS.roleRead,
  "hiflow.role.write": PERMS.roleCreate,
  "hiflow.role.create": PERMS.roleCreate,
  "hiflow.role.update": PERMS.roleUpdate,
  "hiflow.role.delete": PERMS.roleDelete,
  "hiflow.role.assign": PERMS.roleAssign,
  "core.role.read": PERMS.accessManage,

  // سازمان — نسخه‌های قدیمی hiflow.organization.*
  "organization.read": PERMS.organizationRead,
  "organization.write": PERMS.organizationWrite,
  "organization.update": PERMS.organizationUpdate,
  "hiflow.organization.read": PERMS.organizationRead,
  "hiflow.organization.write": PERMS.organizationUpdate,
  "hiflow.organization.update": PERMS.organizationUpdate,

  // سایر aliasهای سازگاری
  "analytics.read": PERMS.analyticsRead,
  "milestone.read": PERMS.milestoneRead,
  "milestone.write": PERMS.milestoneWrite,
  "flow.read": PERMS.flowRead,
  "flow.write": PERMS.flowWrite,
  "history.read": PERMS.historyRead,
  "capacity.read": PERMS.capacityRead,
  "capacity.write": PERMS.capacityWrite,
  "worklog.read": PERMS.worklogRead,
  "worklog.write": PERMS.worklogWrite,
  "notification.send": PERMS.notificationSend,
  "notices.send": PERMS.noticesSend,
  "notifications.send": PERMS.notificationsSend,
  "audit.view": PERMS.auditView,

  "agent.read": PERMS.agentRead,
  "agent.write": PERMS.agentWrite,

  "instagram_trend.manage_credits": PERMS.agentManageCredits,
};

/**
 * کد را به شکل واقعی بک‌اند نرمال می‌کند (alias → canonical).
 * اگر کد در aliasها نبود، دست‌نخورده برمی‌گردد.
 */
export function normalizePermission(code?: string): string | undefined {
  if (!code) return undefined;
  return LEGACY_PERM_ALIASES[code] ?? code;
}

/**
 * بررسی می‌کند که آیا کد داده‌شده در مجموعه‌ی permissions سرور هست یا نه.
 * (با نرمال‌سازی aliasها)
 */
export function hasPermission(
  permissions: ReadonlySet<string>,
  code?: string,
): boolean {
  if (!code) return true;
  const canonical = normalizePermission(code);
  return !!canonical && permissions.has(canonical);
}
