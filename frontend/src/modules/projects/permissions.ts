// src/modules/projects/permissions.ts
import { PERMS } from "@/core/auth/permissions";

export const PROJECT_PERMS = {
  projectRead: PERMS.projectRead,
  projectReadAll: PERMS.projectReadAll,
  projectWrite: PERMS.projectWrite,
  projectCreate: PERMS.projectCreate,
  projectDelete: PERMS.projectDelete,
  projectManageMembers: PERMS.projectManageMembers,
  contentRead: PERMS.contentRead,
  contentCreate: PERMS.contentCreate,
  contentWrite: PERMS.contentWrite,
  contentDelete: PERMS.contentDelete,
  taskRead: PERMS.taskRead,
  taskReadAll: PERMS.taskReadAll,
  taskWrite: PERMS.taskWrite,
  taskWriteAll: PERMS.taskWriteAll,
  taskCreate: PERMS.taskCreate,
  taskDelete: PERMS.taskDelete,
  taskAssign: PERMS.taskAssign,
  taskComment: PERMS.taskComment,
} as const;

export type ProjectPerm = (typeof PROJECT_PERMS)[keyof typeof PROJECT_PERMS];

export function canReadTask(can: (c?: string) => boolean): boolean {
  return can(PERMS.taskRead) || can(PERMS.taskReadAll);
}

export function canWriteTask(can: (c?: string) => boolean): boolean {
  return can(PERMS.taskWrite) || can(PERMS.taskWriteAll);
}