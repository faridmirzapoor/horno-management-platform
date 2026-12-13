// src/app/(dashboard)/dashboard/projects/[projectId]/board/board-client.tsx
"use client";

import { useParams } from "next/navigation";
import { ProjectBoardView } from "@/modules/projects/views/project-board-view";

export function BoardClient() {
  const params = useParams<{ projectId: string }>();
  return <ProjectBoardView projectId={Number(params.projectId)} />;
}