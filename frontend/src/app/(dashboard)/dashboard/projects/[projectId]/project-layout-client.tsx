"use client";

import { useState, type ReactNode } from "react";
import { useParams, useRouter } from "next/navigation";
import { useProject } from "@/modules/projects/hooks/projects/use-project";
import { useDeleteProject } from "@/modules/projects/hooks/projects/use-delete-project";
import { useUpdateProject } from "@/modules/projects/hooks/projects/use-update-project";
import { ProjectHeader } from "@/modules/projects/components/project/project-header";
import { ProjectTabs } from "@/modules/projects/components/project/project-tabs";
import { ProjectFormDialog } from "@/modules/projects/components/project/project-form";
import { ConfirmDeleteDialog } from "@/shared/components/confirm-delete-dialog";
import { Skeleton } from "@/shared/ui/skeleton";
import { ApiError } from "@/shared/api/client";
import type {
  ProjectCreateParsed,
  ProjectUpdateInput,
} from "@/modules/projects/schemas/project.schema";

interface Props {
  children: ReactNode;
  modal?: ReactNode;
}

export function ProjectLayoutClient({ children, modal }: Props) {
  const params = useParams<{ projectId: string }>();
  const router = useRouter();
  const projectId = Number(params.projectId);

  const projectQuery = useProject(projectId);
  const updateMut = useUpdateProject();
  const deleteMut = useDeleteProject();

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const project = projectQuery.data ?? null;

  const handleUpdate = (input: ProjectUpdateInput) => {
    if (!project) return;
    updateMut.mutate(
      { projectId: project.id, input },
      { onSuccess: () => setEditOpen(false) },
    );
  };

  const handleDelete = () => {
    if (!project) return;
    deleteMut.mutate(project.id, {
      onSuccess: () => {
        setDeleteOpen(false);
        router.replace("/dashboard/projects");
      },
    });
  };

  return (
    <div className="space-y-5">
      {projectQuery.isPending ? (
        <div className="space-y-4">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-20 w-full" />
        </div>
      ) : projectQuery.error ? (
        <div className="rounded-md border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
          {projectQuery.error instanceof ApiError
            ? projectQuery.error.message
            : "بارگذاری پروژه ممکن نشد."}
        </div>
      ) : project ? (
        <>
          <ProjectHeader
            project={project}
            onEdit={() => {
              updateMut.reset();
              setEditOpen(true);
            }}
            onDelete={() => {
              deleteMut.reset();
              setDeleteOpen(true);
            }}
          />
          <ProjectTabs projectId={project.id} />
        </>
      ) : null}

      <div>{children}</div>

      {modal}

      {project && (
        <>
          <ProjectFormDialog
            open={editOpen}
            onOpenChange={setEditOpen}
            initial={project}
            onSubmitCreate={(_: ProjectCreateParsed) => {}}
            onSubmitUpdate={handleUpdate}
            isSubmitting={updateMut.isPending}
            errorMessage={
              updateMut.error instanceof ApiError
                ? updateMut.error.message
                : null
            }
            fieldErrors={
              updateMut.error instanceof ApiError
                ? updateMut.error.fieldErrors
                : undefined
            }
          />

          <ConfirmDeleteDialog
            open={deleteOpen}
            onOpenChange={(v) => {
              if (!v) {
                setDeleteOpen(false);
                deleteMut.reset();
              }
            }}
            title={`حذف پروژه «${project.name}»`}
            description="با حذف پروژه، کانتنت‌ها و تسک‌های آن نیز حذف می‌شوند. این عملیات قابل بازگشت نیست."
            requireTyping={project.name}
            onConfirm={handleDelete}
            isPending={deleteMut.isPending}
            errorMessage={
              deleteMut.error instanceof ApiError
                ? deleteMut.error.message
                : null
            }
          />
        </>
      )}
    </div>
  );
}