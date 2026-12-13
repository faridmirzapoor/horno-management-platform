"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/core/auth/auth-provider";
import { PERMS } from "@/core/auth/permissions";
import { ApiPagination } from "@/shared/components/api-pagination";
import { PageHeader } from "@/shared/components/page-header";
import { PageSkeleton } from "@/shared/components/page-skeleton";
import { Button } from "@/shared/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/shared/ui/dialog";
import { useAuditEntries, useAuditEntry } from "../hooks/use-audit";

export function AuditView() {
  const { isLoading: authLoading, orgId, can } = useAuth();
  const [page, setPage] = useState(1);
  const [action, setAction] = useState("");
  const [actorId, setActorId] = useState("");
  const [systemOnly, setSystemOnly] = useState("");
  const [targetId, setTargetId] = useState("");
  const [createdAfter, setCreatedAfter] = useState("");
  const [createdBefore, setCreatedBefore] = useState("");
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
  const canViewAudit = can(PERMS.auditView);
  const filters = {
    page,
    action: action.trim() || undefined,
    actor_id: actorId.trim() || undefined,
    target_id: targetId.trim() || undefined,
    system_only:
      systemOnly === "true" ? true : systemOnly === "false" ? false : undefined,
    created_after: createdAfter
      ? new Date(createdAfter).toISOString()
      : undefined,
    created_before: createdBefore
      ? new Date(createdBefore).toISOString()
      : undefined,
  };
  const entriesQuery = useAuditEntries(orgId, filters, canViewAudit);
  const detailQuery = useAuditEntry(orgId, selectedEntryId);

  if (authLoading) return <PageSkeleton variant="detail" />;
  if (!orgId) {
    return (
      <div className="rounded-xl border p-6 text-center">
        <p className="font-semibold">ابتدا یک سازمان انتخاب کنید.</p>
        <Button asChild className="mt-3" variant="outline">
          <Link href="/dashboard/settings/organization">مدیریت سازمان‌ها</Link>
        </Button>
      </div>
    );
  }
  if (!canViewAudit) {
    return (
      <div className="rounded-xl border p-6 text-center text-sm text-muted-foreground">
        برای مشاهدهٔ تاریخچهٔ audit به مجوز <span dir="ltr">audit.view</span> نیاز دارید.
      </div>
    );
  }

  function resetFilters() {
    setPage(1);
    setAction("");
    setActorId("");
    setSystemOnly("");
    setTargetId("");
    setCreatedAfter("");
    setCreatedBefore("");
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="تاریخچهٔ audit"
        description="نمایش فقط‌خواندنی رویدادهای سازمان؛ metadata محرمانه فیلتر شده است."
      />

      <section className="grid gap-3 rounded-xl border p-4 sm:grid-cols-2 lg:grid-cols-3">
        <FilterField label="action" value={action} onChange={(value) => { setAction(value); setPage(1); }} />
        <FilterField label="actor_id" value={actorId} onChange={(value) => { setActorId(value); setPage(1); }} />
        <FilterField label="target_id" value={targetId} onChange={(value) => { setTargetId(value); setPage(1); }} />
        <label className="space-y-1 text-sm">
          <span>فقط رویدادهای سیستمی</span>
          <select
            className="h-10 w-full rounded-lg border bg-background px-3"
            value={systemOnly}
            onChange={(event) => { setSystemOnly(event.target.value); setPage(1); }}
          >
            <option value="">همه</option>
            <option value="true">بله</option>
            <option value="false">خیر</option>
          </select>
        </label>
        <FilterField label="created_after" type="datetime-local" value={createdAfter} onChange={(value) => { setCreatedAfter(value); setPage(1); }} />
        <FilterField label="created_before" type="datetime-local" value={createdBefore} onChange={(value) => { setCreatedBefore(value); setPage(1); }} />
        <div className="sm:col-span-2 lg:col-span-3">
          <Button variant="outline" size="sm" onClick={resetFilters}>
            پاک‌کردن فیلترها
          </Button>
        </div>
      </section>

      {entriesQuery.isPending ? (
        <PageSkeleton variant="table" count={5} />
      ) : entriesQuery.error ? (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-destructive/30 p-4">
          <p role="alert" className="text-sm text-destructive">
            {entriesQuery.error instanceof Error
              ? entriesQuery.error.message
              : "دریافت تاریخچهٔ audit ناموفق بود."}
          </p>
          <Button size="sm" variant="outline" onClick={() => void entriesQuery.refetch()}>
            تلاش مجدد
          </Button>
        </div>
      ) : (entriesQuery.data?.results ?? []).length === 0 ? (
        <div className="rounded-xl border p-8 text-center text-sm text-muted-foreground">
          رویدادی با این فیلترها پیدا نشد.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-muted/40">
              <tr>
                <th className="p-3 text-start">action</th>
                <th className="p-3 text-start">actor</th>
                <th className="p-3 text-start">target</th>
                <th className="p-3 text-start">زمان</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {entriesQuery.data?.results.map((entry) => (
                <tr key={entry.id}>
                  <td className="p-3">
                    <button
                      type="button"
                      className="break-all font-mono text-xs text-primary underline"
                      dir="ltr"
                      onClick={() => setSelectedEntryId(entry.id)}
                    >
                      {entry.action}
                    </button>
                  </td>
                  <td className="max-w-52 break-all p-3 font-mono text-xs" dir="ltr">
                    {entry.actor_id ?? "سیستمی"}
                  </td>
                  <td className="max-w-52 break-all p-3 font-mono text-xs" dir="ltr">
                    {entry.target_id}
                  </td>
                  <td className="p-3 text-muted-foreground">{formatDate(entry.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <ApiPagination
        page={page}
        count={entriesQuery.data?.count ?? 0}
        onPageChange={setPage}
      />

      <Dialog open={!!selectedEntryId} onOpenChange={(open) => { if (!open) setSelectedEntryId(null); }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>جزئیات ورودی audit</DialogTitle>
          </DialogHeader>
          {detailQuery.isPending ? (
            <PageSkeleton variant="detail" />
          ) : detailQuery.error ? (
            <p role="alert" className="text-sm text-destructive">
              دریافت جزئیات ناموفق بود.
            </p>
          ) : detailQuery.data ? (
            <dl className="space-y-3 text-sm">
              <AuditRow label="action" value={detailQuery.data.action} />
              <AuditRow label="actor_id" value={detailQuery.data.actor_id ?? "سیستمی"} />
              <AuditRow label="target_id" value={detailQuery.data.target_id} />
              <AuditRow label="زمان" value={formatDate(detailQuery.data.created_at)} />
              <div>
                <dt className="mb-2 text-muted-foreground">metadata امن</dt>
                <dd>
                  <pre className="max-h-72 overflow-auto rounded-lg bg-muted p-3 text-xs" dir="ltr">
                    {JSON.stringify(detailQuery.data.metadata, null, 2)}
                  </pre>
                </dd>
              </div>
            </dl>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function FilterField({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <label className="space-y-1 text-sm">
      <span dir="ltr">{label}</span>
      <input
        type={type}
        className="h-10 w-full rounded-lg border bg-background px-3"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        dir="ltr"
      />
    </label>
  );
}

function AuditRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b pb-2">
      <dt className="text-muted-foreground" dir="ltr">{label}</dt>
      <dd className="max-w-[70%] break-all text-end" dir="ltr">{value}</dd>
    </div>
  );
}

function formatDate(value: string) {
  return new Date(value).toLocaleString("fa-IR");
}
