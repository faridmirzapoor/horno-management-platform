"use client";

import { useState } from "react";
import { useAuth } from "@/core/auth/auth-provider";
import { ApiError } from "@/shared/api/client";
import { ApiPagination } from "@/shared/components/api-pagination";
import { PageSkeleton } from "@/shared/components/page-skeleton";
import { Button } from "@/shared/ui/button";
import { useCatalogProducts } from "@/modules/catalog/hooks/use-catalog";
import { useSaasMemberships } from "@/modules/organizations/hooks/use-saas-members";
import {
  useServiceManagers,
  useSetServiceManager,
} from "../hooks/use-service-managers";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function ServiceManagerAssignments({
  organizationId,
}: {
  organizationId: string | null;
}) {
  const { orgId } = useAuth();
  const [productPage, setProductPage] = useState(1);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [membershipPage, setMembershipPage] = useState(1);
  const [targetUserId, setTargetUserId] = useState("");
  const [assignmentPage, setAssignmentPage] = useState(1);
  const productsQuery = useCatalogProducts(productPage);
  const membershipsQuery = useSaasMemberships(
    organizationId ? orgId : null,
    membershipPage,
  );
  const assignmentsQuery = useServiceManagers(
    organizationId,
    selectedProductId || null,
    assignmentPage,
  );
  const setManagerMutation = useSetServiceManager();
  const products = productsQuery.data?.results ?? [];
  const selectedProduct = products.find(
    (product) => product.id === selectedProductId,
  );
  const memberCandidates = (membershipsQuery.data?.results ?? []).filter(
    (membership) => membership.is_active,
  );
  const canAssign = organizationId
    ? !!targetUserId
    : UUID_PATTERN.test(targetUserId);

  function setManager(userId: string, enabled: boolean) {
    if (!selectedProductId) return;
    setManagerMutation.mutate({
      organizationId,
      productId: selectedProductId,
      userId,
      enabled,
    });
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        مدیر سرویس فقط اجازهٔ مدیریت سرویسِ همین scope را می‌گیرد؛ این انتساب
        دسترسی داخلی محصول، مجوز خرید یا permission کاربر را اعطا نمی‌کند.
      </p>
      <div className="space-y-2">
        <label htmlFor={`manager-product-${organizationId ?? "platform"}`} className="text-sm font-medium">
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
          <p className="text-sm text-muted-foreground">محصولی در کاتالوگ نیست.</p>
        ) : (
          <select
            id={`manager-product-${organizationId ?? "platform"}`}
            className="h-10 w-full rounded-lg border bg-background px-3 text-sm sm:max-w-lg"
            value={selectedProductId}
            onChange={(event) => {
              setSelectedProductId(event.target.value);
              setAssignmentPage(1);
              setManagerMutation.reset();
            }}
          >
            <option value="">انتخاب محصول</option>
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name} ({product.code})
              </option>
            ))}
          </select>
        )}
        <ApiPagination
          page={productPage}
          count={productsQuery.data?.count ?? 0}
          onPageChange={(page) => {
            setProductPage(page);
            setSelectedProductId("");
          }}
        />
      </div>

      {selectedProduct && (
        <>
          <div className="space-y-2">
            {organizationId ? (
              <>
                <label htmlFor="org-manager-target" className="text-sm font-medium">
                  عضو فعال
                </label>
                {membershipsQuery.isPending ? (
                  <PageSkeleton variant="list" count={2} />
                ) : membershipsQuery.error ? (
                  <InlineError
                    error={membershipsQuery.error}
                    onRetry={() => void membershipsQuery.refetch()}
                  />
                ) : (
                  <select
                    id="org-manager-target"
                    className="h-10 w-full rounded-lg border bg-background px-3 text-sm sm:max-w-lg"
                    value={targetUserId}
                    onChange={(event) => setTargetUserId(event.target.value)}
                  >
                    <option value="">انتخاب عضو فعال</option>
                    {memberCandidates.map((membership) => (
                      <option key={membership.id} value={membership.user_id}>
                        {membership.user_id} — {membership.role}
                      </option>
                    ))}
                  </select>
                )}
                <ApiPagination
                  page={membershipPage}
                  count={membershipsQuery.data?.count ?? 0}
                  onPageChange={(page) => {
                    setMembershipPage(page);
                    setTargetUserId("");
                  }}
                />
              </>
            ) : (
              <>
                <label htmlFor="platform-manager-target" className="text-sm font-medium">
                  شناسهٔ کاربر (UUID)
                </label>
                <input
                  id="platform-manager-target"
                  className="h-10 w-full rounded-lg border bg-background px-3 text-sm sm:max-w-lg"
                  dir="ltr"
                  value={targetUserId}
                  onChange={(event) => setTargetUserId(event.target.value.trim())}
                  placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                  aria-invalid={!!targetUserId && !UUID_PATTERN.test(targetUserId)}
                />
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              disabled={
                !canAssign ||
                !selectedProductId ||
                setManagerMutation.isPending ||
                (!!organizationId && membershipsQuery.isPending)
              }
              onClick={() => setManager(targetUserId, true)}
            >
              افزودن مدیر سرویس
            </Button>
            {setManagerMutation.error && (
              <p role="alert" className="text-sm text-destructive">
                {setManagerMutation.error instanceof ApiError ||
                setManagerMutation.error instanceof Error
                  ? setManagerMutation.error.message
                  : "تغییر انتساب مدیر انجام نشد."}
              </p>
            )}
          </div>

          <section className="space-y-2 rounded-lg bg-muted/30 p-3">
            <h3 className="text-sm font-medium">
              مدیران ثبت‌شده — {selectedProduct.name}
            </h3>
            {assignmentsQuery.isPending ? (
              <PageSkeleton variant="list" count={2} />
            ) : assignmentsQuery.error ? (
              <InlineError
                error={assignmentsQuery.error}
                onRetry={() => void assignmentsQuery.refetch()}
              />
            ) : (assignmentsQuery.data?.results ?? []).length === 0 ? (
              <p className="text-sm text-muted-foreground">
                مدیر سرویسی برای این محصول در این scope ثبت نشده است.
              </p>
            ) : (
              <ul className="divide-y">
                {assignmentsQuery.data?.results.map((assignment) => (
                  <li
                    key={assignment.user_id}
                    className="flex flex-wrap items-center justify-between gap-2 py-2"
                  >
                    <span className="break-all font-mono text-xs" dir="ltr">
                      {assignment.user_id}
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={setManagerMutation.isPending}
                      onClick={() => setManager(assignment.user_id, false)}
                    >
                      حذف انتساب
                    </Button>
                  </li>
                ))}
              </ul>
            )}
            <ApiPagination
              page={assignmentPage}
              count={assignmentsQuery.data?.count ?? 0}
              onPageChange={setAssignmentPage}
            />
          </section>
        </>
      )}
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
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-destructive/30 p-3">
      <p role="alert" className="text-sm text-destructive">
        {error instanceof Error ? error.message : "دریافت اطلاعات ناموفق بود."}
      </p>
      <Button size="sm" variant="outline" onClick={onRetry}>
        تلاش مجدد
      </Button>
    </div>
  );
}
