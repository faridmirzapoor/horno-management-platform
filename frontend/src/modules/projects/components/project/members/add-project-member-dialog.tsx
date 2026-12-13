"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/shared/api/client";
import { Button } from "@/shared/ui/button";
import { Label } from "@/shared/ui/label";
import { Skeleton } from "@/shared/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import { PROJECT_MEMBER_ROLE_LABELS } from "../../../constants";
import type { ProjectMemberRole } from "../../../types/project";

interface MemberOption {
  id: number;
  user: { id: number; username: string; full_name: string };
  status: string;
}

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  existingMembershipIds: number[];
  onSubmit: (input: { membership_id: number; role: ProjectMemberRole }) => void;
  isPending?: boolean;
  errorMessage?: string | null;
}

export function AddProjectMemberDialog({
  open,
  onOpenChange,
  existingMembershipIds,
  onSubmit,
  isPending,
  errorMessage,
}: Props) {
  const [membershipId, setMembershipId] = useState<string>("");
  const [role, setRole] = useState<ProjectMemberRole>("member");

  useEffect(() => {
    if (open) {
      setMembershipId("");
      setRole("member");
    }
  }, [open]);

  const query = useQuery({
    queryKey: ["org", "members", "active"],
    queryFn: async () => {
      const res = await api.get<{ results: MemberOption[] }>(
        "/organizations/current/members",
        { params: { status: "active" } },
      );
      return res.results;
    },
    enabled: open,
    staleTime: 5 * 60_000,
    retry: false,
  });

  const options = (query.data ?? []).filter(
    (m) => !existingMembershipIds.includes(m.id),
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>افزودن عضو به پروژه</DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          <div className="space-y-1">
            <Label>عضو</Label>
            {query.isPending ? (
              <Skeleton className="h-10 w-full" />
            ) : (
              <Select value={membershipId} onValueChange={setMembershipId}>
                <SelectTrigger>
                  <SelectValue placeholder="انتخاب عضو" />
                </SelectTrigger>
                <SelectContent>
                  {options.map((m) => (
                    <SelectItem key={m.id} value={String(m.id)}>
                      {m.user.full_name || m.user.username}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            {query.data && options.length === 0 && (
              <p className="text-xs text-muted-foreground">
                همهٔ اعضای فعال سازمان در این پروژه هستند.
              </p>
            )}
          </div>

          <div className="space-y-1">
            <Label>نقش در پروژه</Label>
            <Select value={role} onValueChange={(v) => setRole(v as ProjectMemberRole)}>
              <SelectTrigger>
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
          </div>

          {errorMessage && <p className="text-sm text-destructive">{errorMessage}</p>}
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={isPending}>
            انصراف
          </Button>
          <Button
            disabled={!membershipId || isPending}
            onClick={() =>
              onSubmit({ membership_id: Number(membershipId), role })
            }
          >
            {isPending ? "در حال افزودن..." : "افزودن"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}