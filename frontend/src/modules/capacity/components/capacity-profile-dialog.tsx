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
import type { MemberCapacityOverviewItem } from "../types/capacity";
import type { MemberCapacityProfile } from "../types/capacity";
import { capacityProfileUpsertSchema } from "../schemas/time-off.schema";
import type { CapacityProfileUpsertParsed } from "../schemas/time-off.schema";

const DAYS = ["شنبه", "یک‌شنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  member: MemberCapacityOverviewItem | null;
  existingProfile: MemberCapacityProfile | undefined;
  onSubmit: (input: CapacityProfileUpsertParsed) => void;
  isSubmitting?: boolean;
  errorMessage?: string | null;
}

export function CapacityProfileDialog({
  open,
  onOpenChange,
  member,
  existingProfile,
  onSubmit,
  isSubmitting,
  errorMessage,
}: Props) {
  const [weekly, setWeekly] = useState(2400);
  const [daily, setDaily] = useState(480);
  const [workingDays, setWorkingDays] = useState<number[]>([0, 1, 2, 3, 4]);
  const [notes, setNotes] = useState("");
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    setWeekly(existingProfile?.weekly_capacity_minutes ?? 2400);
    setDaily(existingProfile?.daily_capacity_minutes ?? 480);
    setWorkingDays(existingProfile?.working_days ?? [0, 1, 2, 3, 4]);
    setNotes(existingProfile?.notes ?? "");
    setLocalErrors({});
  }, [open, existingProfile]);

  const toggleDay = (d: number) => {
    setWorkingDays((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d].sort(),
    );
  };

  const handleSubmit = () => {
    setLocalErrors({});
    const parsed = capacityProfileUpsertSchema.safeParse({
      weekly_capacity_minutes: weekly,
      daily_capacity_minutes: daily,
      working_days: workingDays,
      notes: notes.trim() || undefined,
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
    onSubmit(parsed.data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>تنظیم ظرفیت — {member?.full_name ?? ""}</DialogTitle>
          <DialogDescription>
            ظرفیت کاری هفتگی/روزانه و روزهای کاری این عضو.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>ظرفیت هفتگی (دقیقه)</Label>
              <Input
                type="number"
                min={60}
                max={10080}
                value={weekly}
                onChange={(e) => setWeekly(Number(e.target.value))}
              />
              <p className="text-xs text-muted-foreground">
                {(weekly / 60).toFixed(1)} ساعت
              </p>
              {localErrors.weekly_capacity_minutes && (
                <p className="text-xs text-destructive">
                  {localErrors.weekly_capacity_minutes}
                </p>
              )}
            </div>
            <div className="space-y-1">
              <Label>ظرفیت روزانه (دقیقه)</Label>
              <Input
                type="number"
                min={30}
                max={1440}
                value={daily}
                onChange={(e) => setDaily(Number(e.target.value))}
              />
              <p className="text-xs text-muted-foreground">
                {(daily / 60).toFixed(1)} ساعت
              </p>
            </div>
          </div>

          <div className="space-y-1">
            <Label>روزهای کاری</Label>
            <div className="flex flex-wrap gap-2">
              {DAYS.map((label, idx) => (
                <label
                  key={idx}
                  className="flex items-center gap-1 rounded-md border px-2 py-1 text-xs"
                >
                  <input
                    type="checkbox"
                    checked={workingDays.includes(idx)}
                    onChange={() => toggleDay(idx)}
                  />
                  {label}
                </label>
              ))}
            </div>
            {localErrors.working_days && (
              <p className="text-xs text-destructive">{localErrors.working_days}</p>
            )}
          </div>

          <div className="space-y-1">
            <Label>توضیحات</Label>
            <textarea
              className="min-h-16 w-full rounded-md border bg-background p-2 text-sm"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          {errorMessage && <p className="text-sm text-destructive">{errorMessage}</p>}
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