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
import { Checkbox } from "@/shared/ui/checkbox";
import { useMembers } from "@/modules/organizations/hooks/use-members";
import {
  sendNotificationSchema,
  type SendNotificationParsed,
} from "../schemas/notification.schema";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onSubmit: (input: SendNotificationParsed) => void;
  isSubmitting?: boolean;
  errorMessage?: string | null;
}

export function SendNotificationDialog({
  open,
  onOpenChange,
  onSubmit,
  isSubmitting,
  errorMessage,
}: Props) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [actionUrl, setActionUrl] = useState("");
  const [allMembers, setAllMembers] = useState(true);
  const [recipientIds, setRecipientIds] = useState<number[]>([]);
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});

  const membersQuery = useMembers({ status: "active" }, { enabled: open });
  const members = membersQuery.data ?? [];

  useEffect(() => {
    if (!open) return;
    setTitle("");
    setBody("");
    setActionUrl("");
    setAllMembers(true);
    setRecipientIds([]);
    setLocalErrors({});
  }, [open]);

  const toggleRecipient = (id: number) => {
    setRecipientIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleSubmit = () => {
    setLocalErrors({});
    const parsed = sendNotificationSchema.safeParse({
      title: title.trim(),
      body: body.trim() || undefined,
      all_members: allMembers,
      recipient_ids: allMembers ? undefined : recipientIds,
      action_url: actionUrl.trim() || undefined,
      event_type: "system_announcement",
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
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>ارسال اعلان سازمانی</DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          <div className="space-y-1">
            <Label htmlFor="sn-title">عنوان *</Label>
            <Input
              id="sn-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={250}
            />
            {localErrors.title && (
              <p className="text-xs text-destructive">{localErrors.title}</p>
            )}
          </div>

          <div className="space-y-1">
            <Label htmlFor="sn-body">متن</Label>
            <textarea
              id="sn-body"
              className="min-h-24 w-full rounded-lg border bg-background p-2 text-sm"
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="sn-url">لینک اقدام (اختیاری)</Label>
            <Input
              id="sn-url"
              dir="ltr"
              value={actionUrl}
              onChange={(e) => setActionUrl(e.target.value)}
              placeholder="/dashboard/projects/1"
            />
          </div>

          <label className="flex items-center gap-2 text-sm">
            <Checkbox
              checked={allMembers}
              onCheckedChange={(v) => setAllMembers(v === true)}
            />
            ارسال به همه اعضا
          </label>

          {!allMembers && (
            <div className="space-y-1">
              <Label>دریافت‌کنندگان</Label>
              <div className="max-h-40 overflow-y-auto rounded-lg border p-2">
                {members.length === 0 ? (
                  <p className="text-xs text-muted-foreground">عضوی نیست.</p>
                ) : (
                  <ul className="space-y-1">
                    {members.map((m) => (
                      <li key={m.id}>
                        <label className="flex items-center gap-2 text-sm">
                          <Checkbox
                            checked={recipientIds.includes(m.id)}
                            onCheckedChange={() => toggleRecipient(m.id)}
                          />
                          {m.user.full_name || m.user.username}
                        </label>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              {localErrors.recipient_ids && (
                <p className="text-xs text-destructive">
                  {localErrors.recipient_ids}
                </p>
              )}
            </div>
          )}

          {errorMessage && (
            <p className="text-sm text-destructive">{errorMessage}</p>
          )}
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            انصراف
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting || !title.trim()}
          >
            {isSubmitting ? "در حال ارسال..." : "ارسال"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}