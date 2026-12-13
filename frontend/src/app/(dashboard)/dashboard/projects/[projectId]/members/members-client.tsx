"use client";

import { useParams } from "next/navigation";
import { ProjectMembersView } from "@/modules/projects/views/project-members-view";

export function MembersClient() {
  const params = useParams<{ projectId: string }>();
  return <ProjectMembersView projectId={Number(params.projectId)} />;
}