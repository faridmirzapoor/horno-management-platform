/** مسیرهای REST ماژول پروژه — بدون «/» انتهایی (api client خودش مدیریت می‌کند). */

export const endpoints = {
  projects: {
    list: () => "/projects",
    create: () => "/projects",
    detail: (projectId: number) => `/projects/${projectId}`,
    update: (projectId: number) => `/projects/${projectId}`,
    remove: (projectId: number) => `/projects/${projectId}`,
    members: (projectId: number) => `/projects/${projectId}/members`,
    memberDetail: (projectId: number, memberId: number) =>
      `/projects/${projectId}/members/${memberId}`,
    overview: () => "/projects/overview",
  },
  contents: {
    list: (projectId: number) => `/projects/${projectId}/contents`,
    create: (projectId: number) => `/projects/${projectId}/contents`,
    detail: (projectId: number, contentId: number) =>
      `/projects/${projectId}/contents/${contentId}`,
    update: (projectId: number, contentId: number) =>
      `/projects/${projectId}/contents/${contentId}`,
    remove: (projectId: number, contentId: number) =>
      `/projects/${projectId}/contents/${contentId}`,
  },
  tasks: {
    /** سراسری — همهٔ تسک‌های قابل مشاهده */
    globalList: () => "/tasks",
    /** فهرست تسک‌های یک کانتنت */
    contentList: (projectId: number, contentId: number) =>
      `/projects/${projectId}/contents/${contentId}/tasks`,
    /** ساخت تسک داخل کانتنت */
    contentCreate: (projectId: number, contentId: number) =>
      `/projects/${projectId}/contents/${contentId}/tasks`,
    /** فهرست تسک‌های پروژه (کانبان) */
    projectList: (projectId: number) => `/projects/${projectId}/tasks`,
    /** ساخت تسک در پروژه (بدون کانتنت اجباری) */
    projectCreate: (projectId: number) => `/projects/${projectId}/tasks`,
    detail: (taskId: number) => `/tasks/${taskId}`,
    update: (taskId: number) => `/tasks/${taskId}`,
    remove: (taskId: number) => `/tasks/${taskId}`,
    assign: (taskId: number) => `/tasks/${taskId}/assign`,
    transition: (taskId: number) => `/tasks/${taskId}/transition`,
    comments: (taskId: number) => `/tasks/${taskId}/comments`,
    history: (taskId: number) => `/tasks/${taskId}/history`,
  },
} as const;