"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/shared/api/client";
import { useAuth } from "@/core/auth/auth-provider";
import { PERMS } from "@/core/auth/permissions";
import { Label } from "@/shared/ui/label";
import { Skeleton } from "@/shared/ui/skeleton";

interface MemberOption {
  id: number; // membership id
  user: {
    id: number;
    username: string;
    full_name: string;
  };
  status: string;
}

interface Props {
  value: number | null; // membership_id
  onChange: (membershipId: number | null) => void;
  disabled?: boolean;
}

/** انتخاب مدیر پروژه از بین اعضای فعال سازمان. بدون member.read رندر نمی‌شود. */
export function ManagerPicker({ value, onChange, disabled }: Props) {
  const { can } = useAuth();
  const hasAccess = can(PERMS.memberRead);

  const query = useQuery({
    queryKey: ["org", "members", "active"],
    queryFn: async () => {
      const res = await api.get<{ results: MemberOption[] }>(
        "/organizations/current/members",
        { params: { status: "active" } },
      );
      return res.results;
    },
    enabled: hasAccess,
    staleTime: 5 * 60_000,
    retry: false,
  });

  if (!hasAccess) return null;

  return (
    <div className="space-y-1">
      <Label htmlFor="p-manager">مدیر پروژه</Label>
      {query.isPending ? (
        <Skeleton className="h-9 w-full" />
      ) : (
        <select
          id="p-manager"
          className="h-9 w-full rounded-md border bg-background px-2 text-sm"
          value={value ?? ""}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)}
        >
          <option value="">— بدون مدیر —</option>
          {(query.data ?? []).map((m) => (
            <option key={m.id} value={m.id}>
              {m.user.full_name || m.user.username}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}