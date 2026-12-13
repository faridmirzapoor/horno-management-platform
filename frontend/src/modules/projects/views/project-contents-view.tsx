"use client";

import { useState } from "react";
import { Button } from "@/shared/ui/button";
import { Skeleton } from "@/shared/ui/skeleton";
import { Can } from "@/core/auth/require-permission";
import { useAuth } from "@/core/auth/auth-provider";
import { ApiError } from "@/shared/api/client";
import { PageGuard } from "@/shared/components/page-guard";
import { ConfirmDeleteDialog } from "@/shared/components/confirm-delete-dialog";
import { PROJECT_PERMS } from "../permissions";
import { useContents } from "../hooks/contents/use-contents";
import { useCreateContent } from "../hooks/contents/use-create-content";
import { useUpdateContent } from "../hooks/contents/use-update-content";
import { useDeleteContent } from "../hooks/contents/use-delete-content";
import { useReorderContents } from "../hooks/contents/use-reorder-contents";
import { ContentList } from "../components/content/content-list";
import { ContentFormDialog } from "../components/content/content-form";
import { ContentTasksPanel } from "../components/content/content-tasks-panel";
import type { Content } from "../types/content";
import type {
  ContentCreateParsed,
  ContentUpdateInput,
} from "../schemas/content.schema";

import { PageHeader } from "@/shared/components/page-header";
import { PageSkeleton } from "@/shared/components/page-skeleton";
import { EmptyState } from "@/shared/components/empty-state";
import { Layers } from "lucide-react";
import { PERMS } from "@/core/auth/permissions";

interface Props {
  projectId: number;
}

export function ProjectContentsView({ projectId }: Props) {
  const { can, isLoading: authLoading } = useAuth();
  const hasRead = can(PROJECT_PERMS.contentRead);
  const hasWrite = can(PROJECT_PERMS.contentWrite);

  const listQuery = useContents(
    projectId,
    {},
    { enabled: !authLoading && hasRead },
  );

  const createMut = useCreateContent(projectId);
  const updateMut = useUpdateContent(projectId);
  const deleteMut = useDeleteContent(projectId);
  const reorderMut = useReorderContents(projectId);

  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Content | null>(null);
  const [deleting, setDeleting] = useState<Content | null>(null);

  const contents = listQuery.data ?? [];

  const submitError = createMut.error ?? updateMut.error;
  const submitErrorMessage =
    submitError instanceof ApiError ? submitError.message : null;
  const submitFieldErrors =
    submitError instanceof ApiError ? submitError.fieldErrors : undefined;

  const openCreate = () => {
    createMut.reset();
    updateMut.reset();
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (c: Content) => {
    createMut.reset();
    updateMut.reset();
    setEditing(c);
    setFormOpen(true);
  };

  const handleCreate = (input: ContentCreateParsed) => {
    createMut.mutate(input, { onSuccess: () => setFormOpen(false) });
  };

  const handleUpdate = (input: ContentUpdateInput) => {
    if (!editing) return;
    updateMut.mutate(
      { contentId: editing.id, input },
      { onSuccess: () => setFormOpen(false) },
    );
  };

  const handleDelete = () => {
    if (!deleting) return;
    deleteMut.mutate(deleting.id, {
      onSuccess: () => {
        if (expandedId === deleting.id) setExpandedId(null);
        setDeleting(null);
      },
    });
  };

  /**
   * بعد از جابه‌جایی در UI، فقط کانتنت‌هایی که order‌شان عوض شده PATCH می‌شوند.
   * order جدید = index در آرایهٔ مرتب‌شده.
   */
  const handleReorder = (ordered: Content[]) => {
    ordered.forEach((c, index) => {
      if (c.order !== index) {
        reorderMut.mutate({ contentId: c.id, order: index });
      }
    });
  };

  if (authLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    );
  }

  if (!hasRead) {
    return (
      <div className="rounded-md border py-12 text-center text-sm text-muted-foreground">
        به کانتنت‌های این پروژه دسترسی ندارید.
      </div>
    );
  }

  return (
    <PageGuard
      isPending={listQuery.isPending}
      error={listQuery.error}
      onRetry={() => void listQuery.refetch()}
      forbiddenBack={`/dashboard/projects/${projectId}`}
      loadingFallback={
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      }
    >
      <div className="space-y-4">
        <PageHeader
          title="کانتنت‌ها"
          description="بخش‌های پروژه و تسک‌های هر بخش"
          actions={
            <Can code={PERMS.contentCreate}>
              <Button onClick={openCreate}>کانتنت جدید</Button>
            </Can>
          }
        />

        {reorderMut.error instanceof ApiError && (
          <p className="text-xs text-destructive">
            تغییر ترتیب ممکن نشد: {reorderMut.error.message}
          </p>
        )}

        <ContentList
          contents={contents}
          expandedId={expandedId}
          onToggle={(id) => setExpandedId((prev) => (prev === id ? null : id))}
          onEdit={openEdit}
          onDelete={setDeleting}
          canReorder={hasWrite}
          onReorder={handleReorder}
        />

        {expandedId !== null && (
          <ContentTasksPanel projectId={projectId} contentId={expandedId} />
        )}

        <ContentFormDialog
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
          onOpenChange={(v) => {
            if (!v) {
              setDeleting(null);
              deleteMut.reset();
            }
          }}
          title={`حذف کانتنت «${deleting?.title ?? ""}»`}
          description="با حذف کانتنت، تسک‌های داخل آن نیز حذف می‌شوند. این عملیات قابل بازگشت نیست."
          onConfirm={handleDelete}
          isPending={deleteMut.isPending}
          errorMessage={
            deleteMut.error instanceof ApiError ? deleteMut.error.message : null
          }
        />
      </div>
    </PageGuard>
  );
}
