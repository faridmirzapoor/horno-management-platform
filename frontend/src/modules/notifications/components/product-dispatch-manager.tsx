"use client";

import { useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiPagination } from "@/shared/components/api-pagination";
import { PageSkeleton } from "@/shared/components/page-skeleton";
import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import { catalogApi } from "@/modules/catalog/api/catalog.api";
import type { CatalogProduct } from "@/modules/catalog/types/catalog";
import { notificationsApi } from "../api/notifications.api";
import type { CreateNotificationDispatchRequest } from "../types/notification";

type DispatchScope = "organization" | "platform";
type DispatchCategory = "activity" | "official_notice";

interface ProductDispatchManagerProps {
  scope: DispatchScope;
  organizationId?: string;
  productIds: string[] | null;
}

export function ProductDispatchManager({
  scope,
  organizationId,
  productIds,
}: ProductDispatchManagerProps) {
  const [selectedProductId, setSelectedProductId] = useState("");
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState<DispatchCategory>("activity");
  const [selectedDispatchId, setSelectedDispatchId] = useState<string | null>(
    null,
  );
  const [receiptPage, setReceiptPage] = useState(1);
  const [readFilter, setReadFilter] = useState<"" | "true" | "false">("");
  const request = useRef<{ fingerprint: string; key: string } | null>(null);
  const queryClient = useQueryClient();

  const productQuery = useQuery({
    queryKey: [
      "notification-dispatch-products",
      scope,
      organizationId ?? "",
      productIds ?? "all",
    ],
    queryFn: async () => {
      if (productIds) {
        return Promise.all(productIds.map((id) => catalogApi.product(id)));
      }

      const products: CatalogProduct[] = [];
      let productPage = 1;
      let response = await catalogApi.products(productPage);
      products.push(...response.results);
      while (response.next) {
        productPage += 1;
        response = await catalogApi.products(productPage);
        products.push(...response.results);
      }
      return products;
    },
    staleTime: 60_000,
    retry: false,
  });

  const products = productQuery.data ?? [];
  const activeProductId = products.some(
    (product) => product.id === selectedProductId,
  )
    ? selectedProductId
    : (products[0]?.id ?? "");
  const activeProduct = products.find(
    (product) => product.id === activeProductId,
  );

  const dispatchQueryKey = useMemo(
    () => [
      "product-notification-dispatches",
      scope,
      organizationId ?? "",
      activeProductId,
      page,
    ],
    [activeProductId, organizationId, page, scope],
  );
  const dispatchesQuery = useQuery({
    queryKey: dispatchQueryKey,
    queryFn: () =>
      scope === "organization"
        ? notificationsApi.organizationDispatches(
            organizationId!,
            page,
            activeProductId,
          )
        : notificationsApi.platformProductDispatches(activeProductId, page),
    enabled: !!activeProductId && (scope === "platform" || !!organizationId),
    retry: false,
  });
  const receiptsQuery = useQuery({
    queryKey: [
      "notification-dispatch-receipts",
      selectedDispatchId ?? "",
      receiptPage,
      readFilter,
    ],
    queryFn: () =>
      notificationsApi.dispatchReceipts(
        selectedDispatchId!,
        receiptPage,
        readFilter === "" ? undefined : readFilter === "true",
      ),
    enabled: !!selectedDispatchId,
    retry: false,
  });
  const createMutation = useMutation({
    mutationFn: () => {
      const payload: CreateNotificationDispatchRequest = {
        idempotency_key: "",
        category,
        title: title.trim(),
        body: body.trim(),
      };
      const fingerprint = JSON.stringify([
        scope,
        organizationId ?? null,
        activeProductId,
        category,
        payload.title,
        payload.body,
      ]);
      if (request.current?.fingerprint !== fingerprint) {
        request.current = { fingerprint, key: crypto.randomUUID() };
      }
      if (!request.current) {
        throw new Error("Unable to create an idempotency key.");
      }
      payload.idempotency_key = request.current.key;

      return scope === "organization"
        ? notificationsApi.organizationCreateDispatch(
            organizationId!,
            payload,
            activeProductId,
          )
        : notificationsApi.platformCreateProductDispatch(
            activeProductId,
            payload,
          );
    },
    onSuccess: async () => {
      request.current = null;
      setCreateOpen(false);
      setTitle("");
      setBody("");
      await queryClient.invalidateQueries({ queryKey: dispatchQueryKey });
    },
  });

  if (productQuery.isPending) {
    return <PageSkeleton variant="table" count={3} />;
  }
  if (productQuery.error) {
    return (
      <InlineError
        error={productQuery.error}
        onRetry={() => void productQuery.refetch()}
      />
    );
  }
  if (products.length === 0) {
    return (
      <section className="space-y-2 rounded-xl border p-4">
        <h2 className="font-semibold">انتشار محصولی</h2>
        <p className="text-sm text-muted-foreground">
          محصول مجازی برای این scope در دسترس نیست.
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-3 rounded-xl border p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold">
            انتشار محصولی {scope === "platform" ? "پلتفرم" : "سازمان"}
          </h2>
          <p className="mt-1 max-w-3xl text-xs text-muted-foreground">
            انتشار به کاربران فعالِ سازمان‌های متصل به محصول انجام می‌شود؛
            حداکثر ۵۰۰ تحویل در هر درخواست پذیرفته می‌شود. انتساب مدیر سرویس در
            این صفحه فقط scope انتشار را مشخص می‌کند و مجوز داخلی محصول یا حق
            خرید ایجاد نمی‌کند.
          </p>
        </div>
        <Button
          size="sm"
          onClick={() => {
            createMutation.reset();
            setCreateOpen(true);
          }}
        >
          انتشار برای محصول
        </Button>
      </div>

      <label className="flex flex-wrap items-center gap-2 text-sm">
        <span>محصول</span>
        <select
          className="h-9 min-w-56 rounded-lg border bg-background px-2"
          value={activeProductId}
          onChange={(event) => {
            setSelectedProductId(event.target.value);
            setPage(1);
            setSelectedDispatchId(null);
          }}
        >
          {products.map((product) => (
            <option key={product.id} value={product.id}>
              {product.name} ({product.code})
            </option>
          ))}
        </select>
      </label>

      {dispatchesQuery.isPending ? (
        <PageSkeleton variant="table" count={3} />
      ) : dispatchesQuery.error ? (
        <InlineError
          error={dispatchesQuery.error}
          onRetry={() => void dispatchesQuery.refetch()}
        />
      ) : (dispatchesQuery.data?.results ?? []).length === 0 ? (
        <div className="rounded-lg border p-5 text-sm text-muted-foreground">
          برای این محصول انتشاری ثبت نشده است.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full min-w-[700px] text-sm">
            <thead className="bg-muted/40">
              <tr>
                <th className="p-3 text-start">شناسه</th>
                <th className="p-3 text-start">دسته</th>
                <th className="p-3 text-start">گیرندگان</th>
                <th className="p-3 text-start">تحویل‌شده</th>
                <th className="p-3 text-start">تاریخ</th>
                <th className="p-3 text-start">رسیدها</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {dispatchesQuery.data?.results.map((dispatch) => (
                <tr key={dispatch.id}>
                  <td className="max-w-56 break-all p-3 font-mono text-xs" dir="ltr">
                    {dispatch.id}
                  </td>
                  <td className="p-3">
                    {dispatch.category === "activity"
                      ? "فعالیت"
                      : "اطلاعیهٔ رسمی"}
                  </td>
                  <td className="p-3">
                    {dispatch.recipient_count.toLocaleString("fa-IR")}
                  </td>
                  <td className="p-3">
                    {dispatch.delivered_count.toLocaleString("fa-IR")}
                  </td>
                  <td className="p-3 text-muted-foreground">
                    {formatDate(dispatch.created_at)}
                  </td>
                  <td className="p-3">
                    {dispatch.category === "official_notice" ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedDispatchId(dispatch.id);
                          setReceiptPage(1);
                        }}
                      >
                        مشاهده
                      </Button>
                    ) : (
                      <span className="text-xs text-muted-foreground">ندارد</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ApiPagination
        page={page}
        count={dispatchesQuery.data?.count ?? 0}
        onPageChange={setPage}
      />

      <Dialog
        open={createOpen}
        onOpenChange={(open) => {
          if (!createMutation.isPending) setCreateOpen(open);
        }}
      >
        <DialogContent
          showCloseButton={!createMutation.isPending}
          className="sm:max-w-lg"
        >
          <DialogHeader>
            <DialogTitle>انتشار برای {activeProduct?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <label className="space-y-1 text-sm">
              <span>دسته</span>
              <select
                className="h-10 w-full rounded-lg border bg-background px-3"
                value={category}
                onChange={(event) =>
                  setCategory(event.target.value as DispatchCategory)
                }
              >
                <option value="activity">فعالیت</option>
                <option value="official_notice">اطلاعیهٔ رسمی</option>
              </select>
            </label>
            <label className="space-y-1 text-sm">
              <span>عنوان</span>
              <input
                className="h-10 w-full rounded-lg border bg-background px-3"
                value={title}
                maxLength={160}
                onChange={(event) => setTitle(event.target.value)}
              />
            </label>
            <label className="space-y-1 text-sm">
              <span>متن</span>
              <textarea
                className="min-h-32 w-full rounded-lg border bg-background p-3"
                value={body}
                maxLength={4000}
                onChange={(event) => setBody(event.target.value)}
              />
            </label>
            <p className="text-xs text-muted-foreground">
              مخاطبان توسط backend از سازمان‌های متصل به محصول تعیین می‌شوند.
              اعلان فعالیتی تنظیمات مخاطبان را رعایت می‌کند؛ اعلان رسمی فقط
              رسید صریح خواندن دارد و رسید، اثبات مشاهده یا ابلاغ حقوقی نیست.
            </p>
            {createMutation.error && (
              <p role="alert" className="text-sm text-destructive">
                {createMutation.error instanceof Error
                  ? createMutation.error.message
                  : "انتشار ناموفق بود."}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              disabled={createMutation.isPending}
              onClick={() => setCreateOpen(false)}
            >
              بازگشت
            </Button>
            <Button
              disabled={
                createMutation.isPending ||
                !activeProductId ||
                title.trim().length === 0 ||
                body.trim().length === 0
              }
              onClick={() => createMutation.mutate()}
            >
              {createMutation.isPending ? "در حال انتشار…" : "انتشار"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!selectedDispatchId}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedDispatchId(null);
            setReceiptPage(1);
            setReadFilter("");
          }
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>رسیدهای اطلاعیهٔ رسمی محصول</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <label className="flex items-center gap-2 text-sm">
              <span>وضعیت خواندن</span>
              <select
                className="h-9 rounded-lg border bg-background px-2"
                value={readFilter}
                onChange={(event) => {
                  setReadFilter(event.target.value as "" | "true" | "false");
                  setReceiptPage(1);
                }}
              >
                <option value="">همه</option>
                <option value="true">خوانده‌شده</option>
                <option value="false">خوانده‌نشده</option>
              </select>
            </label>
            {receiptsQuery.isPending ? (
              <PageSkeleton variant="table" count={4} />
            ) : receiptsQuery.error ? (
              <InlineError
                error={receiptsQuery.error}
                onRetry={() => void receiptsQuery.refetch()}
              />
            ) : (receiptsQuery.data?.results ?? []).length === 0 ? (
              <div className="rounded-lg border p-5 text-sm text-muted-foreground">
                رسیدی مطابق فیلتر انتخاب‌شده وجود ندارد.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-lg border">
                <table className="w-full min-w-[640px] text-sm">
                  <thead className="bg-muted/40">
                    <tr>
                      <th className="p-3 text-start">نام کاربری</th>
                      <th className="p-3 text-start">شناسهٔ کاربر</th>
                      <th className="p-3 text-start">سازمان</th>
                      <th className="p-3 text-start">تحویل</th>
                      <th className="p-3 text-start">خواندن</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {receiptsQuery.data?.results.map((receipt) => (
                      <tr key={`${receipt.organization_id}-${receipt.recipient_id}`}>
                        <td className="p-3">{receipt.username}</td>
                        <td className="max-w-48 break-all p-3 font-mono text-xs" dir="ltr">
                          {receipt.recipient_id}
                        </td>
                        <td className="max-w-48 break-all p-3 font-mono text-xs" dir="ltr">
                          {receipt.organization_id}
                        </td>
                        <td className="p-3 text-muted-foreground">
                          {receipt.delivered_at
                            ? formatDate(receipt.delivered_at)
                            : "—"}
                        </td>
                        <td className="p-3">
                          {receipt.is_read && receipt.read_at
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
              page={receiptPage}
              count={receiptsQuery.data?.count ?? 0}
              onPageChange={setReceiptPage}
            />
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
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

function formatDate(value: string) {
  return new Date(value).toLocaleString("fa-IR");
}
