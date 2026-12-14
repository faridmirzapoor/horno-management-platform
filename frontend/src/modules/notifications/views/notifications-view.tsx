"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Bell, Plus } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/core/auth/auth-provider";
import { PERMS } from "@/core/auth/permissions";
import { catalogApi } from "@/modules/catalog/api/catalog.api";
import type { CatalogProduct } from "@/modules/catalog/types/catalog";
import { ApiPagination } from "@/shared/components/api-pagination";
import { PageGuard } from "@/shared/components/page-guard";
import { PageHeader } from "@/shared/components/page-header";
import { PageSkeleton } from "@/shared/components/page-skeleton";
import { Button } from "@/shared/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/shared/ui/dialog";
import { notificationsApi } from "../api/notifications.api";
import { useNotifications } from "../hooks/use-notifications";
import { useNotificationPreferences, useUpdateNotificationPreferences } from "../hooks/use-notification-preferences";
import { useMarkRead } from "../hooks/use-notification-mutations";

type SendType = "activity" | "notice" | "product";

export function NotificationsView() {
  const { isLoading: authLoading, orgId, can, organization, user } = useAuth();
  const managedIds = user?.access.organizations.find((access) => access.organization_id === orgId)?.managed_service_ids ?? [];
  const canProduct = organization?.role === "owner" || managedIds.length > 0;
  const canActivity = can(PERMS.notificationsSend);
  const canNotice = can(PERMS.noticesSend);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<SendType>("activity");
  const [productId, setProductId] = useState("");
  const [category, setCategory] = useState<"activity" | "official_notice">("activity");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const request = useRef<{ fingerprint: string; key: string } | null>(null);
  const queryClient = useQueryClient();
  const listQuery = useNotifications(filter === "unread" ? { unread: true } : {}, page, { enabled: !authLoading });
  const preferences = useNotificationPreferences({ enabled: !authLoading && !!orgId });
  const updatePreferences = useUpdateNotificationPreferences();
  const markRead = useMarkRead();
  const products = useQuery({
    queryKey: ["notification-dispatch-products", "organization", orgId ?? "", organization?.role === "owner" ? "all" : managedIds],
    queryFn: async () => {
      if (organization?.role !== "owner") return Promise.all(managedIds.map((id) => catalogApi.product(id)));
      const result: CatalogProduct[] = [];
      let productPage = 1;
      let response = await catalogApi.products(productPage);
      result.push(...response.results);
      while (response.next) {
        response = await catalogApi.products(++productPage);
        result.push(...response.results);
      }
      return result;
    },
    enabled: open && type === "product" && canProduct && !!orgId,
    staleTime: 60_000,
    retry: false,
  });
  const activeProductId = products.data?.some((product) => product.id === productId) ? productId : (products.data?.[0]?.id ?? "");
  const send = useMutation({
    mutationFn: async () => {
      const fingerprint = JSON.stringify([orgId, type, type === "product" ? activeProductId : null, category, title.trim(), body.trim()]);
      if (request.current?.fingerprint !== fingerprint) request.current = { fingerprint, key: crypto.randomUUID() };
      const payload = { idempotency_key: request.current.key, title: title.trim(), body: body.trim() };
      if (type === "notice") {
        await notificationsApi.organizationCreateNotice(orgId!, payload);
      } else {
        await notificationsApi.organizationCreateDispatch(orgId!, { ...payload, category: type === "product" ? category : "activity" }, type === "product" ? activeProductId : undefined);
      }
    },
    onSuccess: async () => {
      request.current = null;
      setOpen(false);
      setTitle("");
      setBody("");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["organization-notices", orgId ?? ""] }),
        queryClient.invalidateQueries({ queryKey: ["organization-notification-dispatches", orgId ?? ""] }),
        queryClient.invalidateQueries({ queryKey: ["product-notification-dispatches"] }),
        queryClient.invalidateQueries({ queryKey: ["notifications"] }),
      ]);
      void listQuery.refetch();
    },
  });

  if (authLoading) return <PageSkeleton variant="list" count={5} />;
  if (!orgId) return <div className="rounded-xl border p-6 text-center"><p className="font-semibold">ابتدا یک سازمان انتخاب کنید.</p><Button asChild className="mt-3" variant="outline"><Link href="/dashboard/settings/organization">مدیریت سازمان‌ها</Link></Button></div>;

  const notifications = listQuery.data?.results ?? [];
  return (
    <PageGuard isPending={listQuery.isPending} error={listQuery.error} onRetry={() => void listQuery.refetch()} forbiddenBack="/dashboard" loadingFallback={<PageSkeleton variant="list" count={5} />}>
      <div className="space-y-6">
        <PageHeader title="اعلان‌ها" description="صندوق اعلان‌های سازمان و ارسال پیام به مخاطبان" icon={Bell} actions={(canActivity || canNotice || canProduct) && <Button onClick={() => { setType(canActivity ? "activity" : canNotice ? "notice" : "product"); send.reset(); setOpen(true); }}><Plus className="size-4" /> ارسال اعلان</Button>} />
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><h2 className="font-semibold">فهرست اعلان‌ها</h2><p className="mt-1 text-sm text-muted-foreground">اعلان‌های دریافتی شما در این سازمان</p></div>
            <div className="flex gap-1 rounded-lg bg-muted p-1">
              {([ ["all", "همه"], ["unread", "خوانده‌نشده"] ] as const).map(([value, label]) => <button key={value} type="button" onClick={() => { setFilter(value); setPage(1); }} className={`rounded-md px-3 py-1.5 text-sm ${filter === value ? "bg-background font-medium shadow-sm" : "text-muted-foreground"}`}>{label}</button>)}
            </div>
          </div>
          {notifications.length === 0 ? <div className="rounded-xl border p-8 text-center text-sm text-muted-foreground">اعلانی برای نمایش نیست.</div> : <div className="overflow-x-auto rounded-xl border"><table className="w-full min-w-[700px] text-sm"><thead className="bg-muted/40"><tr><th className="p-3 text-start">عنوان و متن</th><th className="p-3 text-start">دسته</th><th className="p-3 text-start">تاریخ</th><th className="p-3 text-start">وضعیت</th><th className="p-3 text-start">عملیات</th></tr></thead><tbody className="divide-y">{notifications.map((item) => <tr key={item.id}><td className="max-w-md p-3"><div className="flex items-center gap-2"><span className={item.read_at ? "font-medium" : "font-semibold"}>{item.title}</span>{item.is_pinned && <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-xs text-amber-700">سنجاق‌شده</span>}</div>{item.body && <p className="mt-1 whitespace-pre-wrap break-words text-muted-foreground">{item.body}</p>}</td><td className="p-3">{item.category}</td><td className="p-3 text-muted-foreground">{new Date(item.created_at).toLocaleString("fa-IR")}</td><td className="p-3">{item.read_at ? "خوانده‌شده" : "خوانده‌نشده"}</td><td className="p-3">{!item.read_at && <Button size="sm" variant="outline" disabled={markRead.isPending} onClick={() => markRead.mutate(item.id)}>علامت‌گذاری به‌عنوان خوانده‌شده</Button>}</td></tr>)}</tbody></table></div>}
          {markRead.error && <p role="alert" className="text-sm text-destructive">{markRead.error instanceof Error ? markRead.error.message : "ثبت وضعیت خواندن ناموفق بود."}</p>}
          <ApiPagination page={page} count={listQuery.data?.count ?? 0} onPageChange={setPage} />
        </section>
        <section className="rounded-xl border p-4"><h2 className="font-semibold">تنظیمات اعلان‌های این سازمان</h2>{preferences.isPending ? <PageSkeleton variant="detail" /> : preferences.error ? <div className="mt-3 text-sm text-destructive">دریافت تنظیمات ناموفق بود. <Button size="sm" variant="outline" onClick={() => void preferences.refetch()}>تلاش مجدد</Button></div> : preferences.data && <div className="mt-3 flex flex-wrap items-center justify-between gap-3"><div className="text-sm"><p>اعلان‌های فعالیتی: {preferences.data.activity_enabled ? "روشن" : "خاموش"}</p><p className="text-xs text-muted-foreground">دسته‌های اجباری: {preferences.data.mandatory_categories.join("، ") || "ندارد"}</p></div><div>{updatePreferences.error && <p role="alert" className="text-sm text-destructive">{updatePreferences.error instanceof Error ? updatePreferences.error.message : "ذخیرهٔ تنظیمات ناموفق بود."}</p>}<Button variant="outline" disabled={updatePreferences.isPending} onClick={() => updatePreferences.mutate(!preferences.data!.activity_enabled)}>{updatePreferences.isPending ? "در حال ذخیره…" : preferences.data.activity_enabled ? "خاموش کردن" : "روشن کردن"}</Button></div></div>}</section>
      </div>
      <Dialog open={open} onOpenChange={(value) => { if (!send.isPending) setOpen(value); }}><DialogContent showCloseButton={!send.isPending} className="max-h-[90vh] overflow-y-auto sm:max-w-lg"><DialogHeader><DialogTitle>ارسال اعلان</DialogTitle></DialogHeader><div className="space-y-4">
        <label className="block space-y-1 text-sm"><span>نوع ارسال</span><select className="h-10 w-full rounded-lg border bg-background px-3" value={type} onChange={(event) => { setType(event.target.value as SendType); send.reset(); }}>{canActivity && <option value="activity">اعلان فعالیتی سازمان</option>}{canNotice && <option value="notice">اطلاعیه رسمی سازمان</option>}{canProduct && <option value="product">اعلان محصولی</option>}</select></label>
        {type === "product" && <><label className="block space-y-1 text-sm"><span>محصول</span><select className="h-10 w-full rounded-lg border bg-background px-3" value={activeProductId} onChange={(event) => setProductId(event.target.value)} disabled={products.isPending || !!products.error || !products.data?.length}>{!products.data?.length && <option value="">{products.isPending ? "در حال دریافت محصولات…" : "محصولی در دسترس نیست"}</option>}{products.data?.map((product) => <option key={product.id} value={product.id}>{product.name} ({product.code})</option>)}</select></label>{products.error && <div role="alert" className="text-sm text-destructive">دریافت محصولات ناموفق بود. <Button size="sm" variant="outline" onClick={() => void products.refetch()}>تلاش مجدد</Button></div>}<label className="block space-y-1 text-sm"><span>دسته اعلان</span><select className="h-10 w-full rounded-lg border bg-background px-3" value={category} onChange={(event) => setCategory(event.target.value as typeof category)}><option value="activity">فعالیت</option><option value="official_notice">اطلاعیه رسمی</option></select></label></>}
        <label className="block space-y-1 text-sm"><span>عنوان</span><input className="h-10 w-full rounded-lg border bg-background px-3" value={title} maxLength={160} onChange={(event) => setTitle(event.target.value)} /></label><label className="block space-y-1 text-sm"><span>متن</span><textarea className="min-h-32 w-full rounded-lg border bg-background p-3" value={body} maxLength={4000} onChange={(event) => setBody(event.target.value)} /></label>
        <p className="text-xs leading-5 text-muted-foreground">{type === "product" ? "مخاطبان از سازمان‌های متصل به محصول تعیین می‌شوند؛ حداکثر ۵۰۰ تحویل در هر درخواست پذیرفته می‌شود." : "ارسال برای اعضای فعال فعلی سازمان انجام می‌شود."} {(type === "activity" || (type === "product" && category === "activity")) ? "تنظیمات اعلان فعالیتی مخاطبان رعایت می‌شود." : "رسید خواندن اثبات مشاهده، فهم یا ابلاغ حقوقی نیست."}</p>
        {send.error && <p role="alert" className="text-sm text-destructive">{send.error instanceof Error ? send.error.message : "ارسال اعلان ناموفق بود."}</p>}
      </div><DialogFooter><Button variant="outline" disabled={send.isPending} onClick={() => setOpen(false)}>بازگشت</Button><Button disabled={send.isPending || !title.trim() || !body.trim() || (type === "product" && !activeProductId)} onClick={() => send.mutate()}>{send.isPending ? "در حال ارسال…" : "ارسال اعلان"}</Button></DialogFooter></DialogContent></Dialog>
    </PageGuard>
  );
}
