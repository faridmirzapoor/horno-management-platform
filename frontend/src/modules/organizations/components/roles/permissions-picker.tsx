"use client";

import { useMemo } from "react";
import { Skeleton } from "@/shared/ui/skeleton";
import { usePermissions } from "../../hooks/use-permissions";

interface Props {
  value: string[]; // permission codes
  onChange: (codes: string[]) => void;
  disabled?: boolean;
}

/**
 * انتخاب مجوزها بر اساس app_code/resource.
 * هر گروه یک section با چک‌باکس‌های مجوز.
 */
export function PermissionsPicker({ value, onChange, disabled }: Props) {
  const query = usePermissions();

  const grouped = useMemo(() => {
    const map = new Map<string, { code: string; name: string; description: string }[]>();
    for (const p of query.data ?? []) {
      const key = `${p.app_code} / ${p.resource}`;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push({
        code: p.code,
        name: p.name,
        description: p.description,
      });
    }
    return map;
  }, [query.data]);

  const toggle = (code: string) => {
    onChange(
      value.includes(code) ? value.filter((c) => c !== code) : [...value, code],
    );
  };

  if (query.isPending) {
    return <Skeleton className="h-40 w-full" />;
  }

  if (grouped.size === 0) {
    return (
      <p className="text-xs text-muted-foreground">مجوزی یافت نشد.</p>
    );
  }

  return (
    <div className="max-h-64 space-y-3 overflow-y-auto rounded-md border p-2">
      {Array.from(grouped.entries()).map(([group, items]) => (
        <div key={group}>
          <div className="mb-1 border-b pb-1 text-xs font-semibold text-muted-foreground">
            {group}
          </div>
          <ul className="space-y-1">
            {items.map((p) => (
              <li key={p.code}>
                <label className="flex items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={value.includes(p.code)}
                    disabled={disabled}
                    onChange={() => toggle(p.code)}
                    className="mt-1"
                  />
                  <div>
                    <div>{p.name}</div>
                    {p.description && (
                      <div className="text-xs text-muted-foreground">
                        {p.description}
                      </div>
                    )}
                  </div>
                </label>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}