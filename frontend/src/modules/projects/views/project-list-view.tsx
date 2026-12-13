"use client";

import { useState } from "react";
import { Button } from "@/shared/ui/button";
import { Can } from "@/core/auth/require-permission";
import { useAuth } from "@/core/auth/auth-provider";
import { PERMS } from "@/core/auth/permissions";
import { ApiError } from "@/shared/api/client";
import { PageGuard } from "@/shared/components/page-guard";
import { ConfirmDeleteDialog } from "@/shared/components/confirm-delete-dialog";
import { PageHeader } from "@/shared/components/page-header";
import { PageSkeleton } from "@/shared/components/page-skeleton";
import { EmptyState } from "@/shared/components/empty-state";
import { useProjectFilters } from "../hooks/projects/use-project-filters";
import { useProjects } from "../hooks/projects/use-projects";
import { useCreateProject } from "../hooks/projects/use-create-project";
import { useUpdateProject } from "../hooks/projects/use-update-project";
import { useDeleteProject } from "../hooks/projects/use-delete-project";
import { ProjectCard } from "../components/project/project-card";
import { ProjectTable } from "../components/project/project-table";
import { ProjectFiltersBar } from "../components/project/project-filters-bar";
import { ProjectFormDialog } from "../components/project/project-form";
import type { Project } from "../types/project";
import type {
  ProjectCreateParsed,
  ProjectUpdateInput,
} from "../schemas/project.schema";
import { FolderKanban } from "lucide-react";

export function ProjectListView() {
  const { can, isLoading: authLoading } = useAuth();
  const hasRead = can(PERMS.projectRead);

  const { filters, setFilters, reset } = useProjectFilters();
  const listQuery = useProjects(filters, { enabled: !authLoading && hasRead });

  const createMut = useCreateProject();
  const updateMut = useUpdateProject();
  const deleteMut = useDeleteProject();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState<Project | null>(null);

  if (authLoading) {
    return (
      <div className="space-y-4">
        <PageSkeleton variant="cards" count={6} />
      </div>
    );
  }

  if (!hasRead) {
    return (
      <div className="rounded-md border py-12 text-center text-sm text-muted-foreground">
        به پروژه‌ها دسترسی ندارید.
      </div>
    );
  }

  const projects = listQuery.data ?? [];

  const submitError = createMut.error ?? updateMut.error;
  const submitErrorMessage =
    submitError instanceof ApiError ? submitError.message : null;
  const submitFieldErrors =
    submitError instanceof ApiError ? submitError.fieldErrors : undefined;

  const deleteErrorMessage =
    deleteMut.error instanceof ApiError ? deleteMut.error.message : null;

  const openCreate = () => {
    createMut.reset();
    updateMut.reset();
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (p: Project) => {
    createMut.reset();
    updateMut.reset();
    setEditing(p);
    setFormOpen(true);
  };

  const handleCreate = (parsed: ProjectCreateParsed) => {
    createMut.mutate(parsed, { onSuccess: () => setFormOpen(false) });
  };

  const handleUpdate = (input: ProjectUpdateInput) => {
    if (!editing) return;
    updateMut.mutate(
      { projectId: editing.id, input },
      { onSuccess: () => setFormOpen(false) },
    );
  };

  const handleDelete = () => {
    if (!deleting) return;
    deleteMut.mutate(deleting.id, { onSuccess: () => setDeleting(null) });
  };

  return (
    <PageGuard
      isPending={listQuery.isPending}
      error={listQuery.error}
      onRetry={() => void listQuery.refetch()}
      forbiddenBack="/dashboard"
      loadingFallback={<PageSkeleton variant="cards" count={6} />}
    >
      <div className="space-y-4">
        <PageHeader
          title="پروژه‌ها"
          description="مدیریت پروژه‌های سازمان"
          actions={
            <Can code={PERMS.projectCreate}>
              <Button onClick={openCreate}>پروژه جدید</Button>
            </Can>
          }
        />

        <ProjectFiltersBar
          filters={filters}
          onChange={setFilters}
          onReset={reset}
        />

        {projects.length === 0 ? (
          <EmptyState
            title="پروژه‌ای یافت نشد"
            description="اولین پروژه را بسازید تا شروع کنید."
            icon={FolderKanban}
            action={
              <Can code={PERMS.projectCreate}>
                <Button onClick={openCreate}>ساخت اولین پروژه</Button>
              </Can>
            }
          />
        ) : (
          <>
            <div className="hidden md:block">
              <ProjectTable
                projects={projects}
                onEdit={openEdit}
                onDelete={setDeleting}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 md:hidden">
              {projects.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          </>
        )}

        <ProjectFormDialog
          open={formOpen}
          onOpenChange={setFormOpen}
          initial={editing}
          onSubmitCreate={handleCreate}
          onSubmitUpdate={handleUpdate}
          isSubmitting={createMut.isPending || updateMut.isPending}
          errorMessage={submitErrorMessage}
          fieldErrors={submitFieldErrors}
        />

        <ConfirmDeleteDialog
          open={!!deleting}
          onOpenChange={(v: boolean) => {
            if (!v) {
              setDeleting(null);
              deleteMut.reset();
            }
          }}
          title={`حذف پروژه «${deleting?.name ?? ""}»`}
          description="با حذف پروژه، کانتنت‌ها و تسک‌های آن نیز حذف می‌شوند. این عملیات قابل بازگشت نیست."
          requireTyping={deleting?.name}
          onConfirm={handleDelete}
          isPending={deleteMut.isPending}
          errorMessage={deleteErrorMessage}
        />
      </div>
    </PageGuard>
  );
}