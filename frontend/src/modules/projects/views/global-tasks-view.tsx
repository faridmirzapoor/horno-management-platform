"use client";

import { KanbanBoard } from "../components/board/kanban-board";

export function GlobalTasksView() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">تسک‌ها</h1>
        <p className="text-xs text-muted-foreground">
          نمای کانبان همهٔ تسک‌های قابل مشاهده در سازمان.
        </p>
      </div>
      <KanbanBoard showProjectFilter />
    </div>
  );
}