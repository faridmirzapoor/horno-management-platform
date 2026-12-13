"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { projectsApi } from "../../api/projects.api";
import { projectKeys } from "../../queries/keys";
import type { ProjectUpdateInput } from "../../schemas/project.schema";

export function useUpdateProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      projectId,
      input,
    }: {
      projectId: number;
      input: ProjectUpdateInput;
    }) => projectsApi.update(projectId, input),
    onSuccess: (project) => {
      qc.setQueryData(projectKeys.detail(project.id), project);
      void qc.invalidateQueries({ queryKey: projectKeys.lists() });
      void qc.invalidateQueries({ queryKey: projectKeys.overview() });
    },
  });
}