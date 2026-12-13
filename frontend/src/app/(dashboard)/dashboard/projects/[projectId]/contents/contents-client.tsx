"use client";

import { useParams } from "next/navigation";
import { ProjectContentsView } from "@/modules/projects/views/project-contents-view";

export function ContentsClient() {
  const params = useParams<{ projectId: string }>();
  return <ProjectContentsView projectId={Number(params.projectId)} />;
}