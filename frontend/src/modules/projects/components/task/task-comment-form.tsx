"use client";

import { useState } from "react";
import { Button } from "@/shared/ui/button";
import { Label } from "@/shared/ui/label";
import { ApiError } from "@/shared/api/client";

interface Props {
  onSubmit: (input: { body: string; is_internal: boolean }) => void;
  isSubmitting?: boolean;
  errorMessage?: string | null;
}

export function TaskCommentForm({ onSubmit, isSubmitting, errorMessage }: Props) {
  const [body, setBody] = useState("");
  const [isInternal, setIsInternal] = useState(false);

  const handleSubmit = () => {
    const trimmed = body.trim();
    if (!trimmed) return;
    onSubmit({ body: trimmed, is_internal: isInternal });
    setBody("");
  };

  return (
    <div className="space-y-2 rounded-md border p-3">
      <Label htmlFor="comment-body" className="text-xs">
        دیدگاه جدید
      </Label>
      <textarea
        id="comment-body"
        className="min-h-16 w-full rounded-md border bg-background p-2 text-sm"
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="دیدگاه یا یادداشت..."
      />
      <div className="flex items-center justify-between gap-2">
        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          <input
            type="checkbox"
            checked={isInternal}
            onChange={(e) => setIsInternal(e.target.checked)}
          />
          یادداشت داخلی
        </label>
        <Button
          size="sm"
          onClick={handleSubmit}
          disabled={isSubmitting || !body.trim()}
        >
          {isSubmitting ? "در حال ارسال..." : "ثبت دیدگاه"}
        </Button>
      </div>
      {errorMessage && <p className="text-xs text-destructive">{errorMessage}</p>}
    </div>
  );
}