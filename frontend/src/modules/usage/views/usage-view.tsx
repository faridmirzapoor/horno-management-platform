"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/core/auth/auth-provider";
import { ApiPagination } from "@/shared/components/api-pagination";
import { PageHeader } from "@/shared/components/page-header";
import { PageSkeleton } from "@/shared/components/page-skeleton";
import { Button } from "@/shared/ui/button";
import { useCatalogProducts } from "@/modules/catalog/hooks/use-catalog";
import {
  useProductLedger,
  useProductReservations,
  useProductWallet,
} from "../hooks/use-usage";

const LEDGER_KIND_LABELS = {
  allocation: "تخصیص اعتبار",
  reservation: "رزرو",
  consumption: "مصرف",
  release: "آزادسازی",
  expiration: "انقضای رزرو",
} as const;

const RESERVATION_STATUS_LABELS: Record<string, string> = {
  held: "نگه‌داشته‌شده",
  consumed: "مصرف‌شده",
  released: "آزادشده",
  expired: "منقضی",
};

export function UsageView() {
  const { isLoading: authLoading, orgId, organization } = useAuth();
  const isOrganizationOwner = organization?.role === "owner";
  const [productPage, setProductPage] = useState(1);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(
    null,
  );
  const [ledgerPage, setLedgerPage] = useState(1);
  const [reservationPage, setReservationPage] = useState(1);
  const productsQuery = useCatalogProducts(productPage, {
    enabled: !!orgId && !!isOrganizationOwner,
  });
  const products = productsQuery.data?.results ?? [];
  const selectedProduct =
    products.find((product) => product.id === selectedProductId) ??
    products[0] ??
    null;
  const productId = selectedProduct?.id ?? null;
  const walletQuery = useProductWallet(
    orgId && isOrganizationOwner ? orgId : null,
    productId,
  );
  const ledgerQuery = useProductLedger(
    orgId && isOrganizationOwner ? orgId : null,
    productId,
    ledgerPage,
  );
  const reservationsQuery = useProductReservations(
    orgId && isOrganizationOwner ? orgId : null,
    productId,
    reservationPage,
  );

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
        اطلاعات اعتبار مصرفی فقط برای مالک فعال سازمان در دسترس است.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="اعتبار و مصرف"
        description="نمایش فقط‌خواندنیِ کیف پول اعتباری و تاریخچهٔ مصرف محصول."
      />
      <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-4 text-sm">
        اعتبارها واحد غیرپولی و مختص هر محصول هستند. موجودی در این صفحه نه قابل
        خرید است و نه قابل تخصیص؛ موجودی قابل‌استفاده برابر balance منهای رزروهای
        منقضی‌نشده است.
      </div>

      <section className="space-y-3 rounded-xl border p-4">
        <div className="space-y-1">
          <label htmlFor="usage-product" className="text-sm font-medium">
            محصول
          </label>
          {productsQuery.isPending ? (
            <PageSkeleton variant="list" count={2} />
          ) : productsQuery.error ? (
            <InlineError
              error={productsQuery.error}
              onRetry={() => void productsQuery.refetch()}
            />
          ) : products.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              محصولی برای بررسی اعتبار وجود ندارد.
            </p>
          ) : (
            <select
              id="usage-product"
              className="h-10 w-full rounded-lg border bg-background px-3 text-sm sm:max-w-lg"
              value={selectedProduct?.id ?? ""}
              onChange={(event) => {
                setSelectedProductId(event.target.value || null);
                setLedgerPage(1);
                setReservationPage(1);
              }}
            >
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name} ({product.code})
                </option>
              ))}
            </select>
          )}
        </div>
        <ApiPagination
          page={productPage}
          count={productsQuery.data?.count ?? 0}
          onPageChange={(nextPage) => {
            setProductPage(nextPage);
            setSelectedProductId(null);
            setLedgerPage(1);
            setReservationPage(1);
          }}
        />
      </section>

      {productId && (
        <>
          <section className="space-y-3">
            <h2 className="font-semibold">
              کیف پول — {selectedProduct?.name}
            </h2>
            {walletQuery.isPending ? (
              <PageSkeleton variant="cards" count={3} />
            ) : walletQuery.error ? (
              <InlineError
                error={walletQuery.error}
                onRetry={() => void walletQuery.refetch()}
              />
            ) : walletQuery.data ? (
              <div className="grid gap-3 sm:grid-cols-3">
                <WalletValue label="موجودی تسویه‌شده" value={walletQuery.data.balance} />
                <WalletValue label="رزروشده" value={walletQuery.data.reserved} />
                <WalletValue label="قابل‌استفاده" value={walletQuery.data.available} />
                <p className="text-xs text-muted-foreground sm:col-span-3">
                  زمان snapshot: {formatDate(walletQuery.data.as_of)}
                </p>
              </div>
            ) : null}
          </section>

          <section className="space-y-3">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="font-semibold">دفترکل</h2>
                <p className="text-xs text-muted-foreground">
                  تاریخچهٔ append-only؛ مقادیر پولی نیستند.
                </p>
              </div>
              <span className="text-xs text-muted-foreground">
                {ledgerQuery.data?.count ?? 0} ردیف
              </span>
            </div>
            {ledgerQuery.isPending ? (
              <PageSkeleton variant="table" count={3} />
            ) : ledgerQuery.error ? (
              <InlineError
                error={ledgerQuery.error}
                onRetry={() => void ledgerQuery.refetch()}
              />
            ) : (ledgerQuery.data?.results ?? []).length === 0 ? (
              <EmptyMessage text="تراکنشی در دفترکل ثبت نشده است." />
            ) : (
              <div className="overflow-x-auto rounded-xl border">
                <table className="w-full min-w-[700px] text-sm">
                  <thead className="bg-muted/40 text-start">
                    <tr>
                      <th className="px-4 py-3 font-medium">ترتیب</th>
                      <th className="px-4 py-3 font-medium">رویداد</th>
                      <th className="px-4 py-3 font-medium">تغییر</th>
                      <th className="px-4 py-3 font-medium">موجودی پس از رویداد</th>
                      <th className="px-4 py-3 font-medium">تاریخ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {ledgerQuery.data?.results.map((entry) => (
                      <tr key={entry.id}>
                        <td className="px-4 py-3">{entry.sequence.toLocaleString("fa-IR")}</td>
                        <td className="px-4 py-3">
                          {LEDGER_KIND_LABELS[entry.kind]}
                        </td>
                        <td className="px-4 py-3" dir="ltr">
                          {entry.delta > 0 ? "+" : ""}
                          {entry.delta.toLocaleString("fa-IR")}
                        </td>
                        <td className="px-4 py-3" dir="ltr">
                          {entry.balance_after.toLocaleString("fa-IR")}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {formatDate(entry.created_at)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <ApiPagination
              page={ledgerPage}
              count={ledgerQuery.data?.count ?? 0}
              onPageChange={setLedgerPage}
            />
          </section>

          <section className="space-y-3">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="font-semibold">رزروها</h2>
                <p className="text-xs text-muted-foreground">
                  وضعیت مؤثر ممکن است با وضعیت ذخیره‌شده فرق کند اگر زمان انقضا
                  گذشته باشد.
                </p>
              </div>
              <span className="text-xs text-muted-foreground">
                {reservationsQuery.data?.count ?? 0} رزرو
              </span>
            </div>
            {reservationsQuery.isPending ? (
              <PageSkeleton variant="table" count={3} />
            ) : reservationsQuery.error ? (
              <InlineError
                error={reservationsQuery.error}
                onRetry={() => void reservationsQuery.refetch()}
              />
            ) : (reservationsQuery.data?.results ?? []).length === 0 ? (
              <EmptyMessage text="رزروی برای این محصول ثبت نشده است." />
            ) : (
              <div className="overflow-x-auto rounded-xl border">
                <table className="w-full min-w-[720px] text-sm">
                  <thead className="bg-muted/40 text-start">
                    <tr>
                      <th className="px-4 py-3 font-medium">شناسه</th>
                      <th className="px-4 py-3 font-medium">مبلغ اعتبار</th>
                      <th className="px-4 py-3 font-medium">وضعیت ذخیره‌شده</th>
                      <th className="px-4 py-3 font-medium">وضعیت مؤثر</th>
                      <th className="px-4 py-3 font-medium">انقضا</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {reservationsQuery.data?.results.map((reservation) => (
                      <tr key={reservation.id}>
                        <td className="max-w-56 break-all px-4 py-3 font-mono text-xs" dir="ltr">
                          {reservation.id}
                        </td>
                        <td className="px-4 py-3">
                          {reservation.amount.toLocaleString("fa-IR")}
                        </td>
                        <td className="px-4 py-3">
                          {RESERVATION_STATUS_LABELS[reservation.status] ??
                            reservation.status}
                        </td>
                        <td className="px-4 py-3">
                          {RESERVATION_STATUS_LABELS[reservation.effective_status] ??
                            reservation.effective_status}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {formatDate(reservation.expires_at)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <ApiPagination
              page={reservationPage}
              count={reservationsQuery.data?.count ?? 0}
              onPageChange={setReservationPage}
            />
          </section>
        </>
      )}
    </div>
  );
}

function WalletValue({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border bg-card p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-semibold tabular-nums">
        {value.toLocaleString("fa-IR")}
      </p>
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
      <p className="text-sm text-destructive">
        {error instanceof Error ? error.message : "دریافت اطلاعات ناموفق بود."}
      </p>
      <Button size="sm" variant="outline" onClick={onRetry}>
        تلاش مجدد
      </Button>
    </div>
  );
}

function EmptyMessage({ text }: { text: string }) {
  return (
    <div className="rounded-xl border p-6 text-center text-sm text-muted-foreground">
      {text}
    </div>
  );
}

function formatDate(value: string) {
  return new Date(value).toLocaleString("fa-IR");
}
