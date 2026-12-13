// src/app/(dashboard)/dashboard/projects/[projectId]/tasks/[taskId]/page.tsx
"use client";

import { useParams } from "next/navigation";
import { TaskDetailView } from "@/modules/projects/views/task-detail-view";

export default function TaskDetailPage() {
  const params = useParams<{ projectId: string; taskId: string }>();
  return (
    <TaskDetailView
      taskId={Number(params.taskId)}
      projectId={Number(params.projectId)}
    />
  );
}