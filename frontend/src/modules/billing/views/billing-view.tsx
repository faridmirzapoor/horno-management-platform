"use client";

import { useRef, useState, type ReactNode } from "react";
import { CatalogView } from "@/modules/catalog/views/catalog-view";
import { useCatalogProduct } from "@/modules/catalog/hooks/use-catalog";
import Link from "next/link";
import { useAuth } from "@/core/auth/auth-provider";
import { ApiError } from "@/shared/api/client";
import { ApiPagination } from "@/shared/components/api-pagination";
import { PageHeader } from "@/shared/components/page-header";
import { PageSkeleton } from "@/shared/components/page-skeleton";
import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import {
  useBillingOffers,
  useBillingOrder,
  useBillingOrders,
  useBillingSubscriptions,
  useCancelBillingOrder,
  useCreateBillingOrder,
} from "../hooks/use-billing";
import type { BillingOffer, BillingOrder } from "../types/billing";

const ORDER_STATUS_LABELS = {
  pending: "در انتظار پرداخت دستی",
  paid: "پرداخت تأییدشده",
  cancelled: "لغوشده",
} as const;

export function BillingView() {
  const { organization } = useAuth();
  const [tab, setTab] = useState<"billing" | "catalog">("billing");
  return (
    <div className="space-y-6">
      <div className="flex gap-2 border-b" aria-label="بخش‌های اشتراک و محصولات">
        {organization?.role === "owner" && <button type="button" onClick={() => setTab("billing")} className={`px-4 py-3 text-sm ${tab === "billing" ? "border-b-2 border-primary font-semibold" : "text-muted-foreground"}`}>اشتراک و سفارش‌ها</button>}
        <button type="button" onClick={() => setTab("catalog")} className={`px-4 py-3 text-sm ${tab === "catalog" || organization?.role !== "owner" ? "border-b-2 border-primary font-semibold" : "text-muted-foreground"}`}>کاتالوگ محصولات</button>
      </div>
      {tab === "billing" && organization?.role === "owner" ? <BillingContent /> : <CatalogView />}
    </div>
  );
}

function BillingContent() {
  const { isLoading: authLoading, orgId, organization } = useAuth();
  const isOrganizationOwner = organization?.role === "owner";
  const [offerPage, setOfferPage] = useState(1);
  const [orderPage, setOrderPage] = useState(1);
  const [subscriptionPage, setSubscriptionPage] = useState(1);
  const [selectedOffer, setSelectedOffer] = useState<BillingOffer | null>(null);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [orderToCancel, setOrderToCancel] = useState<BillingOrder | null>(null);
  const [createdOrder, setCreatedOrder] = useState<BillingOrder | null>(null);
  const idempotencyKeys = useRef(new Map<string, string>());
  const offersQuery = useBillingOffers(
    orgId && isOrganizationOwner ? orgId : null,
    offerPage,
  );
  const ordersQuery = useBillingOrders(
    orgId && isOrganizationOwner ? orgId : null,
    orderPage,
  );
  const subscriptionsQuery = useBillingSubscriptions(
    orgId && isOrganizationOwner ? orgId : null,
    subscriptionPage,
  );
  const orderDetailQuery = useBillingOrder(
    orgId && isOrganizationOwner ? orgId : null,
    selectedOrderId,
  );
  const createOrderMutation = useCreateBillingOrder();
  const cancelOrderMutation = useCancelBillingOrder();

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
  if (!isOrganizationOwner) {
    return (
      <div className="rounded-xl border p-6 text-center text-sm text-muted-foreground">
        اطلاعات خرید و اشتراک فقط برای مالک فعال سازمان در دسترس است.
      </div>
    );
  }

  function createOrder() {
    if (!selectedOffer || !orgId) return;
    const offerId = selectedOffer.id;
    let idempotencyKey = idempotencyKeys.current.get(offerId);
    if (!idempotencyKey) {
      idempotencyKey = crypto.randomUUID();
      idempotencyKeys.current.set(offerId, idempotencyKey);
    }

    createOrderMutation.mutate(
      {
        organizationId: orgId,
        body: { offer_id: offerId, idempotency_key: idempotencyKey },
      },
      {
        onSuccess: (order) => {
          idempotencyKeys.current.delete(offerId);
          setSelectedOffer(null);
          setCreatedOrder(order);
        },
      },
    );
  }

  function cancelOrder() {
    if (!orderToCancel || !orgId) return;
    cancelOrderMutation.mutate(
      { organizationId: orgId, orderId: orderToCancel.id },
      {
        onSuccess: () => setOrderToCancel(null),
      },
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="اشتراک و سفارش‌ها"
        description="طرح‌های ماهانه، اشتراک‌های سازمان و سفارش‌های پرداخت دستی."
      />
      <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-4 text-sm">
        ثبت سفارش فقط سفارش پرداخت دستیِ در انتظار ایجاد می‌کند؛ پرداختی انجام
        نمی‌شود و اشتراک یا مجوز تجاری فعال نخواهد شد. مبلغ طرح نهایی است اما این
        API فاکتور مالیاتی یا تأیید بانکی ارائه نمی‌کند. ظرفیت مجوز تجاری نیز
        تعداد صندلی تخصیص‌یافته یا permission کاربران نیست.
      </div>

      <section className="space-y-3">
        <div>
          <h2 className="font-semibold">طرح‌های موجود</h2>
          <p className="text-xs text-muted-foreground">
            ظرفیت هر طرح برای تمام قابلیت‌های فهرست‌شده یکسان است.
          </p>
        </div>
        {offersQuery.isPending ? (
          <PageSkeleton variant="cards" count={3} />
        ) : offersQuery.error ? (
          <InlineError
            error={offersQuery.error}
            onRetry={() => void offersQuery.refetch()}
          />
        ) : (offersQuery.data?.results ?? []).length === 0 ? (
          <EmptyMessage text="طرح فعالی برای نمایش وجود ندارد." />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {offersQuery.data?.results.map((offer) => (
              <article
                key={offer.id}
                className="flex flex-col gap-3 rounded-xl border bg-card p-4"
              >
                <div>
                  <h3 className="font-semibold">{offer.name}</h3>
                  <p className="font-mono text-xs text-muted-foreground" dir="ltr">
                    {offer.code}
                  </p>
                </div>
                <p className="text-2xl font-semibold tabular-nums">
                  {formatAmount(offer.amount_irr, offer.currency)}
                  <span className="ms-1 text-sm font-normal text-muted-foreground">
                    / ماه
                  </span>
                </p>
                <dl className="space-y-2 border-t pt-3 text-sm">
                  <InfoRow
                    label="ظرفیت تجاری"
                    value={`${offer.licensed_user_limit.toLocaleString("fa-IR")} کاربر`}
                  />
                  <InfoRow
                    label="قابلیت‌ها"
                    value={`${offer.feature_ids.length.toLocaleString("fa-IR")} قابلیت`}
                  />
                  <InfoRow label="دوره" value={offer.interval === "calendar_month_utc" ? "ماهانه" : offer.interval} />
                  <InfoRow
                    label="شناسه محصول"
                    value={<span className="break-all font-mono text-xs" dir="ltr">{offer.product_id}</span>}
                  />
                </dl>
                <OfferFeatures offer={offer} />
                <Button
                  className="mt-auto"
                  onClick={() => {
                    createOrderMutation.reset();
                    setSelectedOffer(offer);
                  }}
                >
                  ساخت سفارش پرداخت دستی
                </Button>
              </article>
            ))}
          </div>
        )}
        <ApiPagination
          page={offerPage}
          count={offersQuery.data?.count ?? 0}
          onPageChange={setOfferPage}
        />
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-semibold">سفارش‌ها</h2>
            <p className="text-xs text-muted-foreground">
              جزئیات مبلغ و شرایط هر سفارش پس از ساخت تغییر نمی‌کند.
            </p>
          </div>
          <span className="text-xs text-muted-foreground">
            {ordersQuery.data?.count ?? 0} سفارش
          </span>
        </div>
        {ordersQuery.isPending ? (
          <PageSkeleton variant="table" count={3} />
        ) : ordersQuery.error ? (
          <InlineError
            error={ordersQuery.error}
            onRetry={() => void ordersQuery.refetch()}
          />
        ) : (ordersQuery.data?.results ?? []).length === 0 ? (
          <EmptyMessage text="سفارشی برای این سازمان ثبت نشده است." />
        ) : (
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="bg-muted/40 text-start">
                <tr>
                  <th className="px-4 py-3 font-medium">طرح</th>
                  <th className="px-4 py-3 font-medium">مبلغ</th>
                  <th className="px-4 py-3 font-medium">وضعیت</th>
                  <th className="px-4 py-3 font-medium">ثبت سفارش</th>
                  <th className="px-4 py-3 font-medium">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {ordersQuery.data?.results.map((order) => (
                  <tr key={order.id}>
                    <td className="px-4 py-3">
                      <p className="font-medium">{order.offer.name}</p>
                      <button
                        className="font-mono text-xs text-primary underline"
                        dir="ltr"
                        onClick={() => setSelectedOrderId(order.id)}
                      >
                        {order.id}
                      </button>
                    </td>
                    <td className="px-4 py-3">{formatAmount(order.amount_irr, order.currency)}</td>
                    <td className="px-4 py-3">{ORDER_STATUS_LABELS[order.status]}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {formatDate(order.created_at)}
                    </td>
                    <td className="px-4 py-3">
                      {order.status === "pending" ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            cancelOrderMutation.reset();
                            setOrderToCancel(order);
                          }}
                        >
                          لغو سفارش
                        </Button>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <ApiPagination
          page={orderPage}
          count={ordersQuery.data?.count ?? 0}
          onPageChange={setOrderPage}
        />
      </section>

      <section id="subscriptions" className="scroll-mt-24 space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-semibold">اشتراک‌های سازمان</h2>
            <p className="text-xs text-muted-foreground">
              تمدید دستی است؛ پایان اشتراک دسترسی محصول را متوقف می‌کند اما دادهٔ
              محصول را حذف نمی‌کند.
            </p>
          </div>
          <span className="text-xs text-muted-foreground">
            {subscriptionsQuery.data?.count ?? 0} اشتراک
          </span>
        </div>
        {subscriptionsQuery.isPending ? (
          <PageSkeleton variant="table" count={3} />
        ) : subscriptionsQuery.error ? (
          <InlineError
            error={subscriptionsQuery.error}
            onRetry={() => void subscriptionsQuery.refetch()}
          />
        ) : (subscriptionsQuery.data?.results ?? []).length === 0 ? (
          <EmptyMessage text="اشتراکی برای این سازمان ثبت نشده است." />
        ) : (
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full min-w-[680px] text-sm">
              <thead className="bg-muted/40 text-start">
                <tr>
                  <th className="px-4 py-3 font-medium">محصول</th>
                  <th className="px-4 py-3 font-medium">طرح</th>
                  <th className="px-4 py-3 font-medium">وضعیت</th>
                  <th className="px-4 py-3 font-medium">شروع</th>
                  <th className="px-4 py-3 font-medium">پایان</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {subscriptionsQuery.data?.results.map((subscription) => (
                  <tr key={subscription.id}>
                    <td className="max-w-56 break-all px-4 py-3 font-mono text-xs" dir="ltr">
                      {subscription.product_id}
                    </td>
                    <td className="max-w-56 break-all px-4 py-3 font-mono text-xs" dir="ltr">
                      {subscription.offer_id}
                    </td>
                    <td className="px-4 py-3">{subscription.status}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {formatDate(subscription.starts_at)}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {formatDate(subscription.ends_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <ApiPagination
          page={subscriptionPage}
          count={subscriptionsQuery.data?.count ?? 0}
          onPageChange={setSubscriptionPage}
        />
      </section>

      <Dialog
        open={!!selectedOffer}
        onOpenChange={(open) => {
          if (!open && !createOrderMutation.isPending) setSelectedOffer(null);
        }}
      >
        <DialogContent showCloseButton={!createOrderMutation.isPending}>
          <DialogHeader>
            <DialogTitle>ایجاد سفارش</DialogTitle>
            <DialogDescription>
              سفارش در وضعیت پرداخت دستی ایجاد می‌شود و این کار پرداخت یا فعال‌سازی
              اشتراک را انجام نمی‌دهد.
            </DialogDescription>
          </DialogHeader>
          {selectedOffer && (
            <div className="space-y-2 rounded-lg bg-muted/40 p-4 text-sm">
              <InfoRow label="طرح" value={selectedOffer.name} />
              <label className="block space-y-1">
                <span>دوره اشتراک</span>
                <select className="h-10 w-full rounded-lg border bg-background px-3" defaultValue="monthly">
                  <option value="monthly">ماهانه</option>
                  <option value="quarterly" disabled>سه‌ماهه (به‌زودی)</option>
                  <option value="semiannual" disabled>شش‌ماهه (به‌زودی)</option>
                  <option value="annual" disabled>یک‌ساله (به‌زودی)</option>
                </select>
                <span className="block text-xs text-muted-foreground">در حال حاضر فقط سفارش ماهانه پشتیبانی می‌شود.</span>
              </label>
              <InfoRow
                label="مبلغ نهایی"
                value={formatAmount(selectedOffer.amount_irr, selectedOffer.currency)}
              />
              <InfoRow
                label="ظرفیت تجاری"
                value={`${selectedOffer.licensed_user_limit.toLocaleString("fa-IR")} کاربر`}
              />
            </div>
          )}
          {createOrderMutation.error && (
            <ErrorMessage error={createOrderMutation.error} />
          )}
          <DialogFooter>
            <Button
              variant="outline"
              disabled={createOrderMutation.isPending}
              onClick={() => setSelectedOffer(null)}
            >
              بازگشت
            </Button>
            <Button
              disabled={createOrderMutation.isPending}
              onClick={createOrder}
            >
              {createOrderMutation.isPending ? "در حال ثبت…" : "تأیید و ثبت سفارش"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!orderToCancel}
        onOpenChange={(open) => {
          if (!open && !cancelOrderMutation.isPending) setOrderToCancel(null);
        }}
      >
        <DialogContent showCloseButton={!cancelOrderMutation.isPending}>
          <DialogHeader>
            <DialogTitle>لغو سفارش پرداخت‌نشده</DialogTitle>
            <DialogDescription>
              این عمل فقط سفارش در انتظار را لغو می‌کند؛ سفارش پرداخت‌شده قابل لغو
              نیست و این API عملیات بازپرداخت یا لغو اشتراک انجام نمی‌دهد.
            </DialogDescription>
          </DialogHeader>
          {orderToCancel && (
            <p className="break-all font-mono text-xs" dir="ltr">
              {orderToCancel.id}
            </p>
          )}
          {cancelOrderMutation.error && (
            <ErrorMessage error={cancelOrderMutation.error} />
          )}
          <DialogFooter>
            <Button
              variant="outline"
              disabled={cancelOrderMutation.isPending}
              onClick={() => setOrderToCancel(null)}
            >
              بازگشت
            </Button>
            <Button
              variant="destructive"
              disabled={cancelOrderMutation.isPending}
              onClick={cancelOrder}
            >
              {cancelOrderMutation.isPending ? "در حال لغو…" : "لغو سفارش"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!selectedOrderId}
        onOpenChange={(open) => {
          if (!open) setSelectedOrderId(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>جزئیات سفارش</DialogTitle>
          </DialogHeader>
          {orderDetailQuery.isPending ? (
            <PageSkeleton variant="detail" />
          ) : orderDetailQuery.error ? (
            <div className="space-y-3">
              <ErrorMessage error={orderDetailQuery.error} />
              <Button
                size="sm"
                variant="outline"
                onClick={() => void orderDetailQuery.refetch()}
              >
                تلاش مجدد
              </Button>
            </div>
          ) : orderDetailQuery.data ? (
            <dl className="space-y-3 text-sm">
              <InfoRow label="طرح" value={orderDetailQuery.data.offer.name} />
              <InfoRow
                label="وضعیت"
                value={ORDER_STATUS_LABELS[orderDetailQuery.data.status]}
              />
              <InfoRow
                label="مبلغ"
                value={formatAmount(orderDetailQuery.data.amount_irr, orderDetailQuery.data.currency)}
              />
              <InfoRow label="ثبت سفارش" value={formatDate(orderDetailQuery.data.created_at)} />
              <InfoRow
                label="تأیید پرداخت"
                value={
                  orderDetailQuery.data.confirmed_at
                    ? formatDate(orderDetailQuery.data.confirmed_at)
                    : "تأیید نشده"
                }
              />
              <InfoRow
                label="دورهٔ اشتراک"
                value={
                  orderDetailQuery.data.period_start &&
                  orderDetailQuery.data.period_end
                    ? `${formatDate(orderDetailQuery.data.period_start)} تا ${formatDate(orderDetailQuery.data.period_end)}`
                    : "هنوز تعیین نشده"
                }
              />
              <InfoRow
                label="شناسهٔ اشتراک"
                value={orderDetailQuery.data.subscription_id ?? "ایجاد نشده"}
              />
            </dl>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!createdOrder}
        onOpenChange={(open) => {
          if (!open) setCreatedOrder(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>سفارش ثبت شد</DialogTitle>
            <DialogDescription>
              ثبت سفارش به معنی پرداخت یا فعال‌شدن اشتراک نیست. وضعیت سفارش از
              فهرست سفارش‌ها قابل پیگیری است.
            </DialogDescription>
          </DialogHeader>
          {createdOrder && (
            <dl className="space-y-3 text-sm">
              <InfoRow label="طرح" value={createdOrder.offer.name} />
              <InfoRow
                label="مبلغ"
                value={formatAmount(createdOrder.amount_irr, createdOrder.currency)}
              />
              <InfoRow
                label="وضعیت"
                value={ORDER_STATUS_LABELS[createdOrder.status]}
              />
              <InfoRow
                label="شناسه سفارش"
                value={<span className="break-all font-mono text-xs" dir="ltr">{createdOrder.id}</span>}
              />
            </dl>
          )}
          <DialogFooter>
            <Button onClick={() => setCreatedOrder(null)}>بستن</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b pb-2 last:border-0 last:pb-0">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-end">{value}</dd>
    </div>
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
      <ErrorMessage error={error} />
      <Button size="sm" variant="outline" onClick={onRetry}>
        تلاش مجدد
      </Button>
    </div>
  );
}

function ErrorMessage({ error }: { error: unknown }) {
  return (
    <p role="alert" className="text-sm text-destructive">
      {error instanceof ApiError || error instanceof Error
        ? error.message
        : "درخواست ناموفق بود."}
    </p>
  );
}

function EmptyMessage({ text }: { text: string }) {
  return (
    <div className="rounded-xl border p-6 text-center text-sm text-muted-foreground">
      {text}
    </div>
  );
}

function formatAmount(amount: number, currency: string) {
  const currencyLabel = currency === "IRR" ? "ریال" : currency;
  return `${amount.toLocaleString("fa-IR")} ${currencyLabel}`;
}

function formatDate(value: string) {
  return new Date(value).toLocaleString("fa-IR");
}

function OfferFeatures({ offer }: { offer: BillingOffer }) {
  const product = useCatalogProduct(offer.product_id);
  if (!offer.feature_ids.length) return <p className="text-sm text-muted-foreground">قابلیتی برای این طرح ثبت نشده است.</p>;
  if (product.isPending) return <p className="text-sm text-muted-foreground">در حال دریافت قابلیت‌ها…</p>;
  if (product.error) return <div className="text-sm text-destructive">دریافت قابلیت‌ها ناموفق بود. <Button size="sm" variant="outline" onClick={() => void product.refetch()}>تلاش مجدد</Button></div>;
  return <div className="border-t pt-3"><p className="mb-2 text-sm font-medium">قابلیت‌های طرح</p><ul className="space-y-1 text-sm">{offer.feature_ids.map((id) => {
    const feature = product.data?.features.find((item) => item.id === id);
    return <li key={id} className="flex items-start gap-2"><span className="text-primary">✓</span><span>{feature?.name ?? <span className="break-all font-mono text-xs" dir="ltr">{id}</span>}</span></li>;
  })}</ul></div>;
}
