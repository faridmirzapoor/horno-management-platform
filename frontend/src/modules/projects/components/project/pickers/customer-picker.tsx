"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/shared/api/client";
import { useAuth } from "@/core/auth/auth-provider";
import { PERMS } from "@/core/auth/permissions";
import { Label } from "@/shared/ui/label";
import { Skeleton } from "@/shared/ui/skeleton";

interface CustomerOption {
  id: number;
  name: string;
  company_name: string;
  is_active: boolean;
}

interface Props {
  value: number | null;
  onChange: (id: number | null) => void;
  disabled?: boolean;
}

/**
 * انتخاب مشتری. اگر کاربر customer.read نداشته باشد، هیچ‌چیز رندر نمی‌شود
 * (نه حتی فیلد). مقدار فعلی حفظ می‌شود (در ویرایش، اگر مقدار قبلی set شده باشد،
 * به‌صورت متن نمایش داده می‌شود).
 */
export function CustomerPicker({ value, onChange, disabled }: Props) {
  const { can } = useAuth();
  const hasAccess = can(PERMS.customerRead);

  const query = useQuery({
    queryKey: ["customers", "options"],
    queryFn: async () => {
      const res = await api.get<{ results: CustomerOption[] }>("/customers", {
        params: { is_active: true },
      });
      return res.results;
    },
    enabled: hasAccess,
    staleTime: 5 * 60_000,
    retry: false,
  });

  // بدون دسترسی: اصلاً رندر نکن
  if (!hasAccess) return null;

  return (
    <div className="space-y-1">
      <Label htmlFor="p-customer">مشتری</Label>
      {query.isPending ? (
        <Skeleton className="h-9 w-full" />
      ) : (
        <select
          id="p-customer"
          className="h-9 w-full rounded-md border bg-background px-2 text-sm"
          value={value ?? ""}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)}
        >
          <option value="">— بدون مشتری —</option>
          {(query.data ?? []).map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
              {c.company_name ? ` (${c.company_name})` : ""}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}