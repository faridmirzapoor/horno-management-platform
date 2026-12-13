"use client";

import { useEffect, useState } from "react";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { LogoUploader } from "./logo-uploader";
import type { Organization } from "../../types/organization";
import type { UpdateOrganizationInput } from "../../api/organizations.api";

interface Props {
  organization: Organization;
  onSubmit: (input: UpdateOrganizationInput) => void;
  isSubmitting?: boolean;
  errorMessage?: string | null;
  fieldErrors?: Record<string, string>;
}

export function OrganizationForm({
  organization,
  onSubmit,
  isSubmitting,
  errorMessage,
  fieldErrors,
}: Props) {
  const [name, setName] = useState(organization.name);
  const [phone, setPhone] = useState(organization.phone ?? "");
  const [description, setDescription] = useState(organization.description);
  const [logo, setLogo] = useState<File | null>(null);
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});

  // اگر organization از بیرون عوض شد (مثلاً بعد از ذخیره)، فرم را همگام کن
  useEffect(() => {
    setName(organization.name);
    setPhone(organization.phone ?? "");
    setDescription(organization.description);
    setLogo(null);
    setLocalErrors({});
  }, [organization]);

  const errors = { ...localErrors, ...(fieldErrors ?? {}) };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLocalErrors({});
    if (!name.trim()) {
      setLocalErrors({ name: "نام سازمان الزامی است." });
      return;
    }
    onSubmit({
      name: name.trim(),
      phone: phone.trim() || undefined,
      description: description,
      logo: logo ?? undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1">
        <Label htmlFor="org-name">نام سازمان *</Label>
        <Input
          id="org-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={150}
          disabled={isSubmitting}
        />
        {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
      </div>

      <div className="space-y-1">
        <Label>شناسه یکتا (slug)</Label>
        <Input value={organization.slug} disabled dir="ltr" />
        <p className="text-xs text-muted-foreground">
          شناسه یکتا پس از ساخت سازمان قابل تغییر نیست.
        </p>
      </div>

      <div className="space-y-1">
        <Label htmlFor="org-phone">شماره تماس</Label>
        <Input
          id="org-phone"
          dir="ltr"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          disabled={isSubmitting}
        />
      </div>

      <div className="space-y-1">
        <Label htmlFor="org-desc">توضیحات</Label>
        <textarea
          id="org-desc"
          className="min-h-24 w-full rounded-md border bg-background p-2 text-sm"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          disabled={isSubmitting}
        />
      </div>

      <LogoUploader
        currentLogoUrl={organization.logo}
        onPick={setLogo}
        disabled={isSubmitting}
      />

      {errorMessage && <p className="text-sm text-destructive">{errorMessage}</p>}

      <div className="flex justify-end">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "در حال ذخیره..." : "ذخیره تغییرات"}
        </Button>
      </div>
    </form>
  );
}