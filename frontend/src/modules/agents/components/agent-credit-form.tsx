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
import { agentCreditUpdateSchema } from "../schemas/agent.schema";
import type { AgentStatus } from "../types/agent";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  member: {
    membership_id: number;
    full_name: string;
    username: string;
  } | null;
  currentStatus: AgentStatus | undefined;
  onSubmit: (balance: number) => void;
  isSubmitting?: boolean;
  errorMessage?: string | null;
}

export function AgentCreditFormDialog({
  open,
  onOpenChange,
  member,
  currentStatus,
  onSubmit,
  isSubmitting,
  errorMessage,
}: Props) {
  const [balance, setBalance] = useState<number | "">("");
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setBalance(currentStatus?.balance ?? 0);
    setLocalError(null);
  }, [open, currentStatus]);

  const handleSubmit = () => {
    setLocalError(null);
    const parsed = agentCreditUpdateSchema.safeParse({
      balance: typeof balance === "number" ? balance : NaN,
    });
    if (!parsed.success) {
      setLocalError(parsed.error.issues[0]?.message ?? "مقدار نامعتبر");
      return;
    }
    onSubmit(parsed.data.balance);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            تنظیم اعتبار ایجنت — {member?.full_name ?? ""}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          <div className="space-y-1">
            <Label htmlFor="agent-balance">موجودی (تعداد اعتبار)</Label>
            <Input
              id="agent-balance"
              type="number"
              min={0}
              max={2147483647}
              value={balance}
              onChange={(e) =>
                setBalance(e.target.value ? Number(e.target.value) : "")
              }
            />
            <p className="text-xs text-muted-foreground">
              موجودی فعلی: {currentStatus?.balance ?? "—"}
            </p>
            {localError && (
              <p className="text-xs text-destructive">{localError}</p>
            )}
          </div>

          {errorMessage && (
            <p className="text-sm text-destructive">{errorMessage}</p>
          )}
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            انصراف
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? "در حال ذخیره..." : "ذخیره"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}