// src/app/(dashboard)/dashboard/projects/[projectId]/@modal/(.)tasks/[taskId]/page.tsx
"use client";

import { useParams, useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
} from "@/shared/ui/dialog";
import { TaskDetailView } from "@/modules/projects/views/task-detail-view";

export default function TaskModalPage() {
  const params = useParams<{ projectId: string; taskId: string }>();
  const router = useRouter();
  const projectId = Number(params.projectId);

  return (
    <Dialog open onOpenChange={(v) => !v && router.back()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <TaskDetailView
          taskId={Number(params.taskId)}
          projectId={projectId}
          inModal
        />
      </DialogContent>
    </Dialog>
  );
}