"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { useAuth } from "@/core/auth/auth-provider";
import { PERMS } from "@/core/auth/permissions";
import { ApiPagination } from "@/shared/components/api-pagination";
import { PageGuard } from "@/shared/components/page-guard";
import { PageHeader } from "@/shared/components/page-header";
import { PageSkeleton } from "@/shared/components/page-skeleton";
import { Button } from "@/shared/ui/button";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { notificationsApi } from "../api/notifications.api";
import { useNotifications } from "../hooks/use-notifications";
import {
  useNotificationPreferences,
  useUpdateNotificationPreferences,
} from "../hooks/use-notification-preferences";
import { useMarkRead } from "../hooks/use-notification-mutations";
import { ProductDispatchManager } from "../components/product-dispatch-manager";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import type { OrganizationInboxItem } from "../types/notification";

type Filter = "all" | "unread";

export function NotificationsView() {
  const { isLoading: authLoading, orgId, can, organization, user } = useAuth();
  const organizationAccess = user?.access.organizations.find(
    (access) => access.organization_id === orgId,
  );
  const managedProductIds = organizationAccess?.managed_service_ids ?? [];
  const canManageProductDispatches =
    organization?.role === "owner" || managedProductIds.length > 0;
  const [filter, setFilter] = useState<Filter>("all");
  const [page, setPage] = useState(1);
  const listQuery = useNotifications(
    filter === "unread" ? { unread: true } : {},
    page,
    { enabled: !authLoading },
  );
  const preferencesQuery = useNotificationPreferences({
    enabled: !authLoading && !!orgId,
  });
  const updatePreferences = useUpdateNotificationPreferences();
  const markRead = useMarkRead();
  const [noticePage, setNoticePage] = useState(1);
  const [noticeReadFilter, setNoticeReadFilter] = useState<"" | "true" | "false">("");
  const [selectedNoticeId, setSelectedNoticeId] = useState<string | null>(null);
  const [noticeReceiptPage, setNoticeReceiptPage] = useState(1);
  const [dispatchPage, setDispatchPage] = useState(1);
  const [dispatchOpen, setDispatchOpen] = useState(false);
  const [dispatchTitle, setDispatchTitle] = useState("");
  const [dispatchBody, setDispatchBody] = useState("");
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [noticeTitle, setNoticeTitle] = useState("");
  const [noticeBody, setNoticeBody] = useState("");
  const noticeRequest = useRef<{ fingerprint: string; key: string } | null>(
    null,
  );
  const dispatchRequest = useRef<{ fingerprint: string; key: string } | null>(
    null,
  );
  const queryClient = useQueryClient();
  const noticesQuery = useQuery({
    queryKey: ["organization-notices", orgId ?? "", noticePage],
    queryFn: () => notificationsApi.organizationNotices(orgId!, noticePage),
    enabled: !!orgId && can(PERMS.noticesSend),
    retry: false,
  });
  const noticeReceiptsQuery = useQuery({
    queryKey: [
      "organization-notice-receipts",
      orgId ?? "",
      selectedNoticeId ?? "",
      noticeReceiptPage,
      noticeReadFilter,
    ],
    queryFn: () =>
      notificationsApi.organizationNoticeReceipts(
        orgId!,
        selectedNoticeId!,
        noticeReceiptPage,
        noticeReadFilter === "" ? undefined : noticeReadFilter === "true",
      ),
    enabled: !!orgId && !!selectedNoticeId && can(PERMS.noticesSend),
    retry: false,
  });
  const categoriesQuery = useQuery({
    queryKey: ["organization-notification-categories", orgId ?? ""],
    queryFn: () => notificationsApi.organizationNotificationCategories(orgId!),
    enabled: !!orgId,
    staleTime: 60_000,
    retry: false,
  });
  const dispatchesQuery = useQuery({
    queryKey: ["organization-notification-dispatches", orgId ?? "", dispatchPage],
    queryFn: () => notificationsApi.organizationDispatches(orgId!, dispatchPage),
    enabled: !!orgId && can(PERMS.notificationsSend),
    retry: false,
  });
  const createNoticeMutation = useMutation({
    mutationFn: () => {
      const fingerprint = JSON.stringify([
        noticeTitle.trim(),
        noticeBody.trim(),
      ]);
      if (noticeRequest.current?.fingerprint !== fingerprint) {
        noticeRequest.current = {
          fingerprint,
          key: crypto.randomUUID(),
        };
      }
      const request = noticeRequest.current;
      if (!request) throw new Error("Unable to create an idempotency key.");
      return notificationsApi.organizationCreateNotice(orgId!, {
        idempotency_key: request.key,
        title: noticeTitle.trim(),
        body: noticeBody.trim(),
      });
    },
    onSuccess: async () => {
      noticeRequest.current = null;
      setNoticeOpen(false);
      setNoticeTitle("");
      setNoticeBody("");
      await queryClient.invalidateQueries({
        queryKey: ["organization-notices", orgId ?? ""],
      });
    },
  });
  const createDispatchMutation = useMutation({
    mutationFn: () => {
      const title = dispatchTitle.trim();
      const body = dispatchBody.trim();
      const fingerprint = JSON.stringify([title, body, "activity"]);
      if (dispatchRequest.current?.fingerprint !== fingerprint) {
        dispatchRequest.current = {
          fingerprint,
          key: crypto.randomUUID(),
        };
      }
      const request = dispatchRequest.current;
      if (!request) throw new Error("Unable to create an idempotency key.");
      return notificationsApi.organizationCreateDispatch(orgId!, {
        idempotency_key: request.key,
        category: "activity",
        title,
        body,
      });
    },
    onSuccess: async () => {
      dispatchRequest.current = null;
      setDispatchOpen(false);
      setDispatchTitle("");
      setDispatchBody("");
      await queryClient.invalidateQueries({
        queryKey: ["organization-notification-dispatches", orgId ?? ""],
      });
    },
  });

  if (authLoading) {
    return <PageSkeleton variant="list" count={5} />;
  }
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

  const notifications = listQuery.data?.results ?? [];

  return (
    <PageGuard
      isPending={listQuery.isPending}
      error={listQuery.error}
      onRetry={() => void listQuery.refetch()}
      forbiddenBack="/dashboard"
      loadingFallback={<PageSkeleton variant="list" count={5} />}
    >
      <div className="space-y-5">
        <PageHeader
          title="اعلان‌ها"
          description="صندوق پیام‌های فعلی سازمان، بدون دسترسی به اعلان‌های سایر کاربران"
          icon={Bell}
        />

        {/* تب‌ها */}
        <div className="flex gap-1 overflow-x-auto border-b">
          <FilterTab
            label="همه"
            active={filter === "all"}
            onClick={() => {
              setFilter("all");
              setPage(1);
            }}
          />
          <FilterTab label="خوانده‌نشده" active={filter === "unread"} onClick={() => { setFilter("unread"); setPage(1); }} />
        </div>

        {listQuery.isPending ? (
          <PageSkeleton variant="list" count={5} />
        ) : notifications.length === 0 ? (
          <div className="rounded-xl border p-8 text-center text-sm text-muted-foreground">
            اعلانی برای نمایش نیست.
          </div>
        ) : (
          <ul className="space-y-2">
            {notifications.map((notification) => (
              <OrganizationNotificationRow
                key={notification.id}
                notification={notification}
                onRead={() => markRead.mutate(notification.id)}
                reading={markRead.isPending}
              />
            ))}
          </ul>
        )}
        <ApiPagination page={page} count={listQuery.data?.count ?? 0} onPageChange={setPage} />

        <section className="space-y-3 rounded-xl border p-4">
          <h2 className="font-semibold">دسته‌های اعلان</h2>
          {categoriesQuery.isPending ? (
            <PageSkeleton variant="list" count={3} />
          ) : categoriesQuery.error ? (
            <InlineError
              error={categoriesQuery.error}
              onRetry={() => void categoriesQuery.refetch()}
            />
          ) : (
            <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {(categoriesQuery.data?.categories ?? []).map((category) => (
                <li key={category.code} className="rounded-lg bg-muted/40 p-3 text-sm">
                  <p className="font-medium">{category.label}</p>
                  <p className="mt-1 text-xs text-muted-foreground" dir="ltr">
                    {category.code}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {category.mandatory ? "اجباری" : "اختیاری"}
                    {category.internal_only ? " · داخلی" : ""}
                    {category.can_send_to_organization ? " · مجاز به انتشار سازمانی" : ""}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border p-4">
          <h2 className="font-semibold">تنظیمات اعلان‌های این سازمان</h2>
          {preferencesQuery.isPending ? (
            <PageSkeleton variant="detail" />
          ) : preferencesQuery.error ? (
            <InlineError
              error={preferencesQuery.error}
              onRetry={() => void preferencesQuery.refetch()}
            />
          ) : preferencesQuery.data ? (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm">
                <p>اعلان‌های فعالیتی: {preferencesQuery.data.activity_enabled ? "روشن" : "خاموش"}</p>
                <p className="text-xs text-muted-foreground">
                  دسته‌های اجباری: {preferencesQuery.data.mandatory_categories.join("، ") || "ندارد"}
                </p>
              </div>
              <div className="space-y-2">
                {updatePreferences.error && (
                  <p role="alert" className="text-sm text-destructive">
                    {updatePreferences.error instanceof Error
                      ? updatePreferences.error.message
                      : "ذخیرهٔ تنظیمات ناموفق بود."}
                  </p>
                )}
                <Button
                  variant="outline"
                  disabled={updatePreferences.isPending}
                  onClick={() =>
                    updatePreferences.mutate(!preferencesQuery.data.activity_enabled)
                  }
                >
                  {updatePreferences.isPending
                    ? "در حال ذخیره…"
                    : preferencesQuery.data.activity_enabled
                      ? "خاموش کردن"
                      : "روشن کردن"}
                </Button>
              </div>
            </div>
          ) : null}
        </section>

        {can(PERMS.noticesSend) && (
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-semibold">اطلاعیه‌های رسمی سازمان</h2>
              <Button
                size="sm"
                onClick={() => {
                  createNoticeMutation.reset();
                  setNoticeOpen(true);
                }}
              >
                ارسال اطلاعیه رسمی
              </Button>
            </div>
            {noticesQuery.isPending ? (
              <PageSkeleton variant="table" count={3} />
            ) : noticesQuery.error ? (
              <InlineError
                error={noticesQuery.error}
                onRetry={() => void noticesQuery.refetch()}
              />
            ) : (noticesQuery.data?.results ?? []).length === 0 ? (
              <div className="rounded-xl border p-6 text-sm text-muted-foreground">اطلاعیه رسمی‌ای ثبت نشده است.</div>
            ) : (
              <div className="overflow-x-auto rounded-xl border">
                <table className="w-full min-w-[680px] text-sm">
                  <thead className="bg-muted/40"><tr><th className="p-3 text-start">عنوان</th><th className="p-3 text-start">گیرندگان</th><th className="p-3 text-start">خوانده‌شده</th><th className="p-3 text-start">تاریخ</th><th className="p-3 text-start">رسیدها</th></tr></thead>
                  <tbody className="divide-y">
                    {noticesQuery.data?.results.map((notice) => (
                      <tr key={notice.id}>
                        <td className="p-3">{notice.title}</td>
                        <td className="p-3">{notice.recipient_count.toLocaleString("fa-IR")}</td>
                        <td className="p-3">{notice.read_count.toLocaleString("fa-IR")}</td>
                        <td className="p-3 text-muted-foreground">{formatDate(notice.created_at)}</td>
                        <td className="p-3">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedNoticeId(notice.id);
                              setNoticeReceiptPage(1);
                            }}
                          >
                            مشاهدهٔ رسیدها
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <ApiPagination page={noticePage} count={noticesQuery.data?.count ?? 0} onPageChange={setNoticePage} />
          </section>
        )}

        {can(PERMS.notificationsSend) && (
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold">انتشار اعلان فعالیتی</h2>
                <p className="text-xs text-muted-foreground">
                  انتشار برای تمام اعضای فعال فعلی؛ تنظیمات فعالیتی مخاطبان رعایت می‌شود.
                </p>
              </div>
              <Button
                size="sm"
                onClick={() => {
                  createDispatchMutation.reset();
                  setDispatchOpen(true);
                }}
              >
                انتشار اعلان
              </Button>
            </div>
            {dispatchesQuery.isPending ? (
              <PageSkeleton variant="table" count={3} />
            ) : dispatchesQuery.error ? (
              <InlineError
                error={dispatchesQuery.error}
                onRetry={() => void dispatchesQuery.refetch()}
              />
            ) : (dispatchesQuery.data?.results ?? []).length === 0 ? (
              <div className="rounded-xl border p-6 text-sm text-muted-foreground">
                انتشاری برای این سازمان ثبت نشده است.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border">
                <table className="w-full min-w-[700px] text-sm">
                  <thead className="bg-muted/40">
                    <tr>
                      <th className="p-3 text-start">شناسه</th>
                      <th className="p-3 text-start">دسته</th>
                      <th className="p-3 text-start">گیرندگان</th>
                      <th className="p-3 text-start">تحویل‌شده</th>
                      <th className="p-3 text-start">تاریخ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {dispatchesQuery.data?.results.map((dispatch) => (
                      <tr key={dispatch.id}>
                        <td className="max-w-56 break-all p-3 font-mono text-xs" dir="ltr">{dispatch.id}</td>
                        <td className="p-3">{dispatch.category === "activity" ? "فعالیت" : "اطلاعیهٔ رسمی"}</td>
                        <td className="p-3">{dispatch.recipient_count.toLocaleString("fa-IR")}</td>
                        <td className="p-3">{dispatch.delivered_count.toLocaleString("fa-IR")}</td>
                        <td className="p-3 text-muted-foreground">{formatDate(dispatch.created_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <ApiPagination
              page={dispatchPage}
              count={dispatchesQuery.data?.count ?? 0}
              onPageChange={setDispatchPage}
            />
          </section>
        )}

        {canManageProductDispatches && (
          <ProductDispatchManager
            scope="organization"
            organizationId={orgId}
            productIds={
              organization?.role === "owner" ? null : managedProductIds
            }
          />
        )}
      </div>

      <Dialog
        open={noticeOpen}
        onOpenChange={(open) => {
          if (!createNoticeMutation.isPending) setNoticeOpen(open);
        }}
      >
        <DialogContent showCloseButton={!createNoticeMutation.isPending} className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>ارسال اطلاعیه رسمی</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <label className="space-y-1 text-sm">
              <span>عنوان</span>
              <input
                className="h-10 w-full rounded-lg border bg-background px-3"
                value={noticeTitle}
                maxLength={160}
                onChange={(event) => setNoticeTitle(event.target.value)}
              />
            </label>
            <label className="space-y-1 text-sm">
              <span>متن</span>
              <textarea
                className="min-h-32 w-full rounded-lg border bg-background p-3"
                value={noticeBody}
                maxLength={4000}
                onChange={(event) => setNoticeBody(event.target.value)}
              />
            </label>
            <p className="text-xs text-muted-foreground">
              این ارسال برای تمام اعضای فعال فعلی سازمان انجام می‌شود. شمارش خواندن
              اثبات مشاهده، فهم یا تأیید حقوقی نیست.
            </p>
            {createNoticeMutation.error && (
              <p role="alert" className="text-sm text-destructive">
                {createNoticeMutation.error instanceof Error
                  ? createNoticeMutation.error.message
                  : "ارسال اطلاعیه ناموفق بود."}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              disabled={createNoticeMutation.isPending}
              onClick={() => setNoticeOpen(false)}
            >
              بازگشت
            </Button>
            <Button
              disabled={
                createNoticeMutation.isPending ||
                noticeTitle.trim().length === 0 ||
                noticeBody.trim().length === 0
              }
              onClick={() => createNoticeMutation.mutate()}
            >
              {createNoticeMutation.isPending ? "در حال ارسال…" : "ارسال اطلاعیه"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={dispatchOpen}
        onOpenChange={(open) => {
          if (!createDispatchMutation.isPending) setDispatchOpen(open);
        }}
      >
        <DialogContent
          showCloseButton={!createDispatchMutation.isPending}
          className="sm:max-w-lg"
        >
          <DialogHeader>
            <DialogTitle>انتشار اعلان فعالیتی</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <label className="space-y-1 text-sm">
              <span>عنوان</span>
              <input
                className="h-10 w-full rounded-lg border bg-background px-3"
                value={dispatchTitle}
                maxLength={160}
                onChange={(event) => setDispatchTitle(event.target.value)}
              />
            </label>
            <label className="space-y-1 text-sm">
              <span>متن</span>
              <textarea
                className="min-h-32 w-full rounded-lg border bg-background p-3"
                value={dispatchBody}
                maxLength={4000}
                onChange={(event) => setDispatchBody(event.target.value)}
              />
            </label>
            <p className="text-xs text-muted-foreground">
              ارسال برای تمام اعضای فعال فعلی انجام می‌شود و تنظیمات اعلان
              فعالیتی مخاطبان اعمال خواهد شد.
            </p>
            {createDispatchMutation.error && (
              <p role="alert" className="text-sm text-destructive">
                {createDispatchMutation.error instanceof Error
                  ? createDispatchMutation.error.message
                  : "انتشار اعلان ناموفق بود."}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              disabled={createDispatchMutation.isPending}
              onClick={() => setDispatchOpen(false)}
            >
              بازگشت
            </Button>
            <Button
              disabled={
                createDispatchMutation.isPending ||
                dispatchTitle.trim().length === 0 ||
                dispatchBody.trim().length === 0
              }
              onClick={() => createDispatchMutation.mutate()}
            >
              {createDispatchMutation.isPending ? "در حال انتشار…" : "انتشار"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!selectedNoticeId}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedNoticeId(null);
            setNoticeReadFilter("");
            setNoticeReceiptPage(1);
          }
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>رسیدهای اطلاعیهٔ رسمی</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <label className="flex items-center gap-2 text-sm">
              <span>وضعیت خواندن</span>
              <select
                className="h-9 rounded-lg border bg-background px-2"
                value={noticeReadFilter}
                onChange={(event) => {
                  setNoticeReadFilter(event.target.value as "" | "true" | "false");
                  setNoticeReceiptPage(1);
                }}
              >
                <option value="">همه</option>
                <option value="true">خوانده‌شده</option>
                <option value="false">خوانده‌نشده</option>
              </select>
            </label>
            {noticeReceiptsQuery.isPending ? (
              <PageSkeleton variant="table" count={4} />
            ) : noticeReceiptsQuery.error ? (
              <InlineError
                error={noticeReceiptsQuery.error}
                onRetry={() => void noticeReceiptsQuery.refetch()}
              />
            ) : (noticeReceiptsQuery.data?.results ?? []).length === 0 ? (
              <div className="rounded-lg border p-5 text-sm text-muted-foreground">
                رسیدی مطابق فیلتر انتخاب‌شده وجود ندارد.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-lg border">
                <table className="w-full min-w-[600px] text-sm">
                  <thead className="bg-muted/40">
                    <tr>
                      <th className="p-3 text-start">نام کاربری</th>
                      <th className="p-3 text-start">شناسه عضو</th>
                      <th className="p-3 text-start">تحویل</th>
                      <th className="p-3 text-start">خواندن</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {noticeReceiptsQuery.data?.results.map((receipt) => (
                      <tr key={receipt.recipient_id}>
                        <td className="p-3">{receipt.username}</td>
                        <td className="max-w-52 break-all p-3 font-mono text-xs" dir="ltr">
                          {receipt.recipient_id}
                        </td>
                        <td className="p-3 text-muted-foreground">
                          {receipt.delivered_at ? formatDate(receipt.delivered_at) : "—"}
                        </td>
                        <td className="p-3">
                          {receipt.read_at
                            ? formatDate(receipt.read_at)
                            : "خوانده‌نشده"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p className="text-xs text-muted-foreground">
              رسید فقط ثبت صریح خواندن است و اثبات مشاهده، فهم یا ابلاغ حقوقی نیست.
            </p>
            <ApiPagination
              page={noticeReceiptPage}
              count={noticeReceiptsQuery.data?.count ?? 0}
              onPageChange={setNoticeReceiptPage}
            />
          </div>
        </DialogContent>
      </Dialog>
    </PageGuard>
  );
}

function FilterTab({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 px-3 py-2 text-sm transition-colors ${
        active
          ? "border-b-2 border-primary font-medium text-foreground"
          : "text-muted-foreground hover:text-foreground"
      }`}
    >
      {label}
    </button>
  );
}

function OrganizationNotificationRow({
  notification,
  onRead,
  reading,
}: {
  notification: OrganizationInboxItem;
  onRead: () => void;
  reading: boolean;
}) {
  return (
    <li className="rounded-xl border p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className={notification.read_at ? "font-medium" : "font-semibold"}>
              {notification.title}
            </p>
            {notification.is_pinned && (
              <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] text-amber-700">
                سنجاق‌شده
              </span>
            )}
          </div>
          {notification.body && (
            <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">
              {notification.body}
            </p>
          )}
          <p className="mt-2 text-xs text-muted-foreground">
            {notification.category} · {formatDate(notification.created_at)}
          </p>
        </div>
        {!notification.read_at && (
          <Button size="sm" variant="outline" disabled={reading} onClick={onRead}>
            خوانده‌شده
          </Button>
        )}
      </div>
    </li>
  );
}

function formatDate(value: string) {
  return new Date(value).toLocaleString("fa-IR");
}

function InlineError({
  error,
  onRetry,
}: {
  error: unknown;
  onRetry: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/30 p-4">
      <p role="alert" className="text-sm text-destructive">
        {error instanceof Error ? error.message : "دریافت اطلاعات ناموفق بود."}
      </p>
      <Button size="sm" variant="outline" onClick={onRetry}>
        تلاش مجدد
      </Button>
    </div>
  );
}