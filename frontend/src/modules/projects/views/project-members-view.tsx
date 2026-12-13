"use client";

import { useState } from "react";
import { Button } from "@/shared/ui/button";
import { Skeleton } from "@/shared/ui/skeleton";
import { Can } from "@/core/auth/require-permission";
import { ApiError } from "@/shared/api/client";
import { ConfirmDeleteDialog } from "@/shared/components/confirm-delete-dialog";
import { PROJECT_PERMS } from "../permissions";
import { useProjectMembers } from "../hooks/projects/use-project";
import {
  useAddProjectMember,
  useRemoveProjectMember,
  useUpdateProjectMember,
} from "../hooks/projects/use-project-members";
import { ProjectMembersTable } from "../components/project/members/project-members-table";
import { AddProjectMemberDialog } from "../components/project/members/add-project-member-dialog";
import type { ProjectMember, ProjectMemberRole } from "../types/project";

interface Props {
  projectId: number;
}

export function ProjectMembersView({ projectId }: Props) {
  const membersQuery = useProjectMembers(projectId);
  const addMut = useAddProjectMember(projectId);
  const updateMut = useUpdateProjectMember(projectId);
  const removeMut = useRemoveProjectMember(projectId);

  const [addOpen, setAddOpen] = useState(false);
  const [removing, setRemoving] = useState<ProjectMember | null>(null);
  const [updatingRoleId, setUpdatingRoleId] = useState<number | null>(null);

  const members = membersQuery.data ?? [];

  const handleAdd = (input: { membership_id: number; role: ProjectMemberRole }) => {
    addMut.mutate(input, { onSuccess: () => setAddOpen(false) });
  };

  const handleChangeRole = (memberId: number, role: ProjectMemberRole) => {
    setUpdatingRoleId(memberId);
    updateMut.mutate(
      { memberId, role },
      { onSettled: () => setUpdatingRoleId(null) },
    );
  };

  const handleRemove = () => {
    if (!removing) return;
    removeMut.mutate(removing.id, { onSuccess: () => setRemoving(null) });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">اعضای پروژه</h2>
        <Can code={PROJECT_PERMS.projectWrite}>
          <Button onClick={() => setAddOpen(true)}>افزودن عضو</Button>
        </Can>
      </div>

      {membersQuery.isPending ? (
        <Skeleton className="h-40 w-full" />
      ) : membersQuery.error instanceof ApiError ? (
        <div className="rounded-md border p-4 text-sm text-destructive">
          {membersQuery.error.message}
        </div>
      ) : (
        <ProjectMembersTable
          members={members}
          onChangeRole={handleChangeRole}
          onRemove={setRemoving}
          isUpdatingRoleId={updatingRoleId}
        />
      )}

      <AddProjectMemberDialog
        open={addOpen}
        onOpenChange={(v) => {
          if (!v) addMut.reset();
          setAddOpen(v);
        }}
        existingMembershipIds={members.map((m) => m.membership_id)}
        onSubmit={handleAdd}
        isPending={addMut.isPending}
        errorMessage={
          addMut.error instanceof ApiError ? addMut.error.message : null
        }
      />

      <ConfirmDeleteDialog
        open={!!removing}
        onOpenChange={(v) => {
          if (!v) {
            setRemoving(null);
            removeMut.reset();
          }
        }}
        title={`حذف عضو «${removing?.full_name ?? removing?.username ?? ""}»`}
        description="با حذف عضو، دسترسی او به این پروژه قطع می‌شود. تسک‌های تخصیص‌یافته به او بدون مسئول می‌شوند."
        onConfirm={handleRemove}
        isPending={removeMut.isPending}
        errorMessage={
          removeMut.error instanceof ApiError ? removeMut.error.message : null
        }
      />
    </div>
  );
}