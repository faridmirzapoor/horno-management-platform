"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import type { AuthUser } from "@/core/auth/types";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import type { UpdateProfileInput } from "../api/profile.api";

interface Props {
  user: AuthUser;
  onSubmit: (input: UpdateProfileInput) => void;
  isSubmitting?: boolean;
  errorMessage?: string | null;
  fieldErrors?: Record<string, string>;
}

export function ProfileForm({
  user,
  onSubmit,
  isSubmitting,
  errorMessage,
  fieldErrors,
}: Props) {
  const [firstName, setFirstName] = useState(user.first_name);
  const [lastName, setLastName] = useState(user.last_name);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit({
      first_name: firstName.trim(),
      last_name: lastName.trim(),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1">
        <Label htmlFor="p-username">نام کاربری</Label>
        <Input id="p-username" value={user.username} dir="ltr" disabled />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="p-first">نام</Label>
          <Input
            id="p-first"
            value={firstName}
            onChange={(event) => setFirstName(event.target.value)}
            maxLength={150}
            disabled={isSubmitting}
            aria-invalid={!!fieldErrors?.first_name}
          />
          {fieldErrors?.first_name && (
            <p className="text-xs text-destructive">{fieldErrors.first_name}</p>
          )}
        </div>
        <div className="space-y-1">
          <Label htmlFor="p-last">نام خانوادگی</Label>
          <Input
            id="p-last"
            value={lastName}
            onChange={(event) => setLastName(event.target.value)}
            maxLength={150}
            disabled={isSubmitting}
            aria-invalid={!!fieldErrors?.last_name}
          />
          {fieldErrors?.last_name && (
            <p className="text-xs text-destructive">{fieldErrors.last_name}</p>
          )}
        </div>
      </div>

      {errorMessage && (
        <p role="alert" className="text-sm text-destructive">
          {errorMessage}
        </p>
      )}

      <div className="flex justify-end">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "در حال ذخیره..." : "ذخیره تغییرات"}
        </Button>
      </div>
    </form>
  );
}
