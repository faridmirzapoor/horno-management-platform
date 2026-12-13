"use client";

import { useEffect, useState } from "react";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  title: string;
  description: string;
  /** برای حذف حساس: کاربر باید این متن را عیناً تایپ کند. */
  requireTyping?: string;
  confirmLabel?: string;
  onConfirm: () => void;
  isPending?: boolean;
  errorMessage?: string | null;
}

export function ConfirmDeleteDialog({
  open,
  onOpenChange,
  title,
  description,
  requireTyping,
  confirmLabel = "حذف",
  onConfirm,
  isPending,
  errorMessage,
}: Props) {
  const [typed, setTyped] = useState("");

  useEffect(() => {
    if (open) setTyped("");
  }, [open]);

  const canConfirm = !requireTyping || typed.trim() === requireTyping.trim();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        {requireTyping && (
          <div className="space-y-1">
            <Label htmlFor="confirm-typing" className="text-xs">
              برای تأیید، عبارت{" "}
              <span className="font-mono font-semibold">{requireTyping}</span> را
              تایپ کنید:
            </Label>
            <Input
              id="confirm-typing"
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              disabled={isPending}
              autoComplete="off"
            />
          </div>
        )}

        {errorMessage && <p className="text-sm text-destructive">{errorMessage}</p>}

        <DialogFooter>
          <Button
            variant="ghost"
            onClick={() => onOpenChange(false)}
            disabled={isPending}
          >
            انصراف
          </Button>
          <Button
            variant="destructive"
            onClick={onConfirm}
            disabled={isPending || !canConfirm}
          >
            {isPending ? "در حال حذف..." : confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}