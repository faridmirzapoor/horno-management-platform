"use client";

import { useParams } from "next/navigation";
import { useProject } from "@/modules/projects/hooks/projects/use-project";
import { ProjectDetailView } from "@/modules/projects/views/project-detail-view";
import { Skeleton } from "@/shared/ui/skeleton";

export function ProjectOverviewClient() {
  const params = useParams<{ projectId: string }>();
  const projectId = Number(params.projectId);

  const query = useProject(projectId);

  if (!query.data) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  return <ProjectDetailView project={query.data} />;
}