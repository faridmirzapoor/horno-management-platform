import type {
  ContentFilters,
  KanbanFilters,
  ProjectFilters,
  TaskFilters,
} from "../types/filters";

export const projectKeys = {
  all: ["projects"] as const,
  lists: () => [...projectKeys.all, "list"] as const,
  list: (filters: ProjectFilters) => [...projectKeys.lists(), filters] as const,
  details: () => [...projectKeys.all, "detail"] as const,
  detail: (id: number) => [...projectKeys.details(), id] as const,
  members: (id: number) => [...projectKeys.detail(id), "members"] as const,
  overview: () => [...projectKeys.all, "overview"] as const,
};

export const contentKeys = {
  all: (projectId: number) => [...projectKeys.detail(projectId), "contents"] as const,
  lists: (projectId: number) => [...contentKeys.all(projectId), "list"] as const,
  list: (projectId: number, filters: ContentFilters) =>
    [...contentKeys.lists(projectId), filters] as const,
  details: (projectId: number) => [...contentKeys.all(projectId), "detail"] as const,
  detail: (projectId: number, contentId: number) =>
    [...contentKeys.details(projectId), contentId] as const,
};

export const taskKeys = {
  all: ["tasks"] as const,

  /** سراسری (همه پروژه‌ها) */
  globalLists: () => [...taskKeys.all, "global", "list"] as const,
  globalList: (filters: KanbanFilters) =>
    [...taskKeys.globalLists(), filters] as const,

  /** تسک‌های یک کانتنت */
  contentLists: (projectId: number, contentId: number) =>
    [...taskKeys.all, "content", projectId, contentId, "list"] as const,
  contentList: (projectId: number, contentId: number, filters: TaskFilters) =>
    [...taskKeys.contentLists(projectId, contentId), filters] as const,

  /** تسک‌های یک پروژه (کانبان) */
  projectLists: (projectId: number) =>
    [...taskKeys.all, "project", projectId, "list"] as const,
  projectList: (projectId: number, filters: KanbanFilters) =>
    [...taskKeys.projectLists(projectId), filters] as const,

  details: () => [...taskKeys.all, "detail"] as const,
  detail: (taskId: number) => [...taskKeys.details(), taskId] as const,
  comments: (taskId: number) => [...taskKeys.detail(taskId), "comments"] as const,
  history: (taskId: number) => [...taskKeys.detail(taskId), "history"] as const,
};