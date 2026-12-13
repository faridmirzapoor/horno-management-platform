"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/shared/api/client";
import { useAuth } from "@/core/auth/auth-provider";
import { PERMS } from "@/core/auth/permissions";
import { Label } from "@/shared/ui/label";
import { Skeleton } from "@/shared/ui/skeleton";

interface MemberOption {
  id: number;
  user: { id: number; username: string; full_name: string };
  status: string;
}

interface Props {
  value: number[]; // membership ids
  onChange: (ids: number[]) => void;
  disabled?: boolean;
}

/**
 * انتخاب چند عضو برای پروژه (member_ids در POST /projects/).
 * بدون member.read رندر نمی‌شود.
 */
export function MemberMultiPicker({ value, onChange, disabled }: Props) {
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

  const toggle = (id: number) => {
    onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id]);
  };

  return (
    <div className="space-y-1">
      <Label>اعضای پروژه</Label>
      {query.isPending ? (
        <Skeleton className="h-24 w-full" />
      ) : (
        <div className="max-h-40 overflow-y-auto rounded-md border p-2">
          {(query.data ?? []).length === 0 ? (
            <p className="text-xs text-muted-foreground">عضوی یافت نشد.</p>
          ) : (
            <ul className="space-y-1">
              {(query.data ?? []).map((m) => (
                <li key={m.id}>
                  <label className="flex cursor-pointer items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={value.includes(m.id)}
                      disabled={disabled}
                      onChange={() => toggle(m.id)}
                    />
                    {m.user.full_name || m.user.username}
                  </label>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}