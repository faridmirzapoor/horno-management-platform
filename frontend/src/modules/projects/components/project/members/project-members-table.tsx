"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/ui/table";
import { Button } from "@/shared/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";
import { Can } from "@/core/auth/require-permission";
import { PERMS } from "@/core/auth/permissions";
import { PROJECT_MEMBER_ROLE_LABELS } from "../../../constants";
import type { ProjectMember, ProjectMemberRole } from "../../../types/project";
import { Trash2 } from "lucide-react";

interface Props {
  members: ProjectMember[];
  onChangeRole: (memberId: number, role: ProjectMemberRole) => void;
  onRemove: (member: ProjectMember) => void;
  isUpdatingRoleId?: number | null;
}

export function ProjectMembersTable({
  members,
  onChangeRole,
  onRemove,
  isUpdatingRoleId,
}: Props) {
  if (members.length === 0) {
    return (
      <div className="rounded-md border py-12 text-center text-sm text-muted-foreground">
        هنوز عضوی به این پروژه اضافه نشده است.
      </div>
    );
  }

  return (
    <div className="rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/40 hover:bg-muted/40">
            <TableHead>عضو</TableHead>
            <TableHead>نام کاربری</TableHead>
            <TableHead>نقش‌های سازمان</TableHead>
            <TableHead>نقش در پروژه</TableHead>
            <TableHead className="text-end">عملیات</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {members.map((m) => {
            const changing = isUpdatingRoleId === m.id;
            return (
              <TableRow key={m.id} className="group">
                <TableCell>
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary/20 to-primary/5 text-xs font-semibold text-primary">
                      {(m.full_name || m.username).charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate font-medium">
                        {m.full_name || "—"}
                      </div>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {m.username}
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {m.role_names.join("، ") || "—"}
                </TableCell>
                <TableCell>
                  <Can
                    code={PERMS.projectManageMembers}
                    mode="readonly"
                    fallback={
                      <span className="text-sm">
                        {PROJECT_MEMBER_ROLE_LABELS[m.role]}
                      </span>
                    }
                  >
                    <Select
                      value={m.role}
                      onValueChange={(v) =>
                        onChangeRole(m.id, v as ProjectMemberRole)
                      }
                      disabled={changing}
                    >
                      <SelectTrigger className="h-9 w-36">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="lead">
                          {PROJECT_MEMBER_ROLE_LABELS.lead}
                        </SelectItem>
                        <SelectItem value="member">
                          {PROJECT_MEMBER_ROLE_LABELS.member}
                        </SelectItem>
                        <SelectItem value="viewer">
                          {PROJECT_MEMBER_ROLE_LABELS.viewer}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </Can>
                </TableCell>
                <TableCell className="text-end">
                  <Can code={PERMS.projectManageMembers}>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive"
                      onClick={() => onRemove(m)}
                      aria-label="حذف عضو"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </Can>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}