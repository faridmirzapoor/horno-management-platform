"use client";

import { useEffect, useState } from "react";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import { PermissionsPicker } from "./permissions-picker";
import { roleCreateSchema } from "../../schemas/role.schema";
import type {
  RoleCreateParsed,
  RoleUpdateInput,
} from "../../schemas/role.schema";
import type { Role } from "../../types/role";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  initial: Role | null;
  onSubmitCreate: (input: RoleCreateParsed) => void;
  onSubmitUpdate: (input: RoleUpdateInput) => void;
  isSubmitting?: boolean;
  errorMessage?: string | null;
  fieldErrors?: Record<string, string>;
}

export function RoleFormDialog({
  open,
  onOpenChange,
  initial,
  onSubmitCreate,
  onSubmitUpdate,
  isSubmitting,
  errorMessage,
  fieldErrors,
}: Props) {
  const isEdit = !!initial;
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [permissionCodes, setPermissionCodes] = useState<string[]>([]);
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    setName(initial?.name ?? "");
    setSlug(initial?.slug ?? "");
    setDescription(initial?.description ?? "");
    setIsActive(initial?.is_active ?? true);
    setPermissionCodes(initial?.permission_codes ?? []);
    setLocalErrors({});
  }, [open, initial]);

  const errors = { ...localErrors, ...(fieldErrors ?? {}) };

  const handleSubmit = () => {
    setLocalErrors({});
    const parsed = roleCreateSchema.safeParse({
      name: name.trim(),
      slug: slug.trim() || undefined,
      description: description.trim() || undefined,
      is_active: isActive,
      permission_codes: permissionCodes,
    });
    if (!parsed.success) {
      const map: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const k = issue.path[0];
        if (typeof k === "string" && !map[k]) map[k] = issue.message;
      }
      setLocalErrors(map);
      return;
    }
    if (isEdit) {
      onSubmitUpdate(parsed.data);
    } else {
      onSubmitCreate(parsed.data);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEdit ? "ویرایش نقش" : "نقش جدید"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="r-name">نام نقش *</Label>
              <Input
                id="r-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={100}
                disabled={initial?.is_system}
              />
              {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
            </div>
            <div className="space-y-1">
              <Label htmlFor="r-slug">slug</Label>
              <Input
                id="r-slug"
                dir="ltr"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="خالی = تولید خودکار"
                maxLength={120}
                disabled={initial?.is_system}
              />
              {errors.slug && <p className="text-xs text-destructive">{errors.slug}</p>}
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="r-desc">توضیحات</Label>
            <textarea
              id="r-desc"
              className="min-h-16 w-full rounded-md border bg-background p-2 text-sm"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
            />
            فعال
          </label>

          <div className="space-y-1">
            <Label>مجوزها ({permissionCodes.length} انتخاب‌شده)</Label>
            <PermissionsPicker
              value={permissionCodes}
              onChange={setPermissionCodes}
              disabled={isSubmitting}
            />
          </div>

          {errorMessage && <p className="text-sm text-destructive">{errorMessage}</p>}
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            انصراف
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting || !name.trim()}
          >
            {isSubmitting ? "در حال ذخیره..." : isEdit ? "ذخیره تغییرات" : "ساخت نقش"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}