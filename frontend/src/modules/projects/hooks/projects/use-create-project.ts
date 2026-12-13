"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { projectsApi } from "../../api/projects.api";
import { projectKeys } from "../../queries/keys";
import type { ProjectCreateParsed } from "../../schemas/project.schema";

export function useCreateProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: ProjectCreateParsed) => projectsApi.create(input),
    onSuccess: (project) => {
      // جزئیات پروژه جدید را در کش بگذار
      qc.setQueryData(projectKeys.detail(project.id), project);
      // لیست‌ها را invalidate کن
      void qc.invalidateQueries({ queryKey: projectKeys.lists() });
      void qc.invalidateQueries({ queryKey: projectKeys.overview() });
    },
  });
}