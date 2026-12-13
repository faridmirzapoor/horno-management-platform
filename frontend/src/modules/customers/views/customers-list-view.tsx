"use client";

import { useState } from "react";
import { Button } from "@/shared/ui/button";
import { Can } from "@/core/auth/require-permission";
import { PERMS } from "@/core/auth/permissions";
import { useAuth } from "@/core/auth/auth-provider";
import { ApiError } from "@/shared/api/client";
import { PageGuard } from "@/shared/components/page-guard";
import { ConfirmDeleteDialog } from "@/shared/components/confirm-delete-dialog";
import { PageHeader } from "@/shared/components/page-header";
import { PageSkeleton } from "@/shared/components/page-skeleton";
import { EmptyState } from "@/shared/components/empty-state";
import { useCustomerFilters } from "../hooks/use-customer-filters";
import { useCustomers } from "../hooks/use-customers";
import { useCreateCustomer } from "../hooks/use-create-customer";
import { useUpdateCustomer } from "../hooks/use-update-customer";
import { useDeleteCustomer } from "../hooks/use-delete-customer";
import {
  useEnableCustomerPortal,
  useDisableCustomerPortal,
} from "../hooks/use-portal-access";
import { CustomerTable } from "../components/customer/customer-table";
import { CustomerCard } from "../components/customer/customer-card";
import { CustomerFiltersBar } from "../components/customer/customer-filters-bar";
import { CustomerFormDialog } from "../components/customer/customer-form";
import { PortalAccessDialog } from "../components/customer/portal-access-dialog";
import type { Customer } from "../types/customer";
import type {
  CustomerCreateParsed,
  CustomerPortalParsed,
  CustomerUpdateInput,
} from "../schemas/customer.schema";
import { Users } from "lucide-react";

export function CustomersListView() {
  const { can, isLoading: authLoading } = useAuth();
  const hasRead = can(PERMS.customerRead);

  const { filters, setFilters, reset } = useCustomerFilters();
  const listQuery = useCustomers(filters, { enabled: !authLoading && hasRead });

  const createMut = useCreateCustomer();
  const updateMut = useUpdateCustomer();
  const deleteMut = useDeleteCustomer();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [deleting, setDeleting] = useState<Customer | null>(null);
  const [portalCustomer, setPortalCustomer] = useState<Customer | null>(null);

  const enablePortalMut = useEnableCustomerPortal(portalCustomer?.id ?? 0);
  const disablePortalMut = useDisableCustomerPortal(portalCustomer?.id ?? 0);

  if (authLoading) {
    return <PageSkeleton variant="cards" count={6} />;
  }

  if (!hasRead) {
    return (
      <div className="rounded-md border py-12 text-center text-sm text-muted-foreground">
        به مشتریان دسترسی ندارید.
      </div>
    );
  }

  const customers = listQuery.data ?? [];

  const submitError = createMut.error ?? updateMut.error;
  const submitErrorMessage =
    submitError instanceof ApiError ? submitError.message : null;
  const submitFieldErrors =
    submitError instanceof ApiError ? submitError.fieldErrors : undefined;

  const openCreate = () => {
    createMut.reset();
    updateMut.reset();
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (c: Customer) => {
    createMut.reset();
    updateMut.reset();
    setEditing(c);
    setFormOpen(true);
  };

  const handleCreate = (input: CustomerCreateParsed) => {
    createMut.mutate(input, { onSuccess: () => setFormOpen(false) });
  };

  const handleUpdate = (input: CustomerUpdateInput) => {
    if (!editing) return;
    updateMut.mutate(
      { customerId: editing.id, input },
      { onSuccess: () => setFormOpen(false) },
    );
  };

  const handleDelete = () => {
    if (!deleting) return;
    deleteMut.mutate(deleting.id, { onSuccess: () => setDeleting(null) });
  };

  const handleEnablePortal = (input: CustomerPortalParsed) => {
    if (!portalCustomer) return;
    enablePortalMut.mutate(input, {
      onSuccess: (res) => setPortalCustomer(res.customer),
    });
  };

  const handleDisablePortal = () => {
    if (!portalCustomer) return;
    disablePortalMut.mutate(undefined, {
      onSuccess: (c) => setPortalCustomer(c),
    });
  };

  return (
    <PageGuard
      isPending={listQuery.isPending}
      error={listQuery.error}
      onRetry={() => void listQuery.refetch()}
      forbiddenBack="/dashboard"
      loadingFallback={<PageSkeleton variant="table" count={6} />}
    >
      <div className="space-y-4">
        <PageHeader
          title="مشتریان"
          description="مدیریت مشتریان سازمان"
          actions={
            <Can code={PERMS.customerCreate}>
              <Button onClick={openCreate}>مشتری جدید</Button>
            </Can>
          }
        />

        <CustomerFiltersBar
          filters={filters}
          onChange={setFilters}
          onReset={reset}
        />

        {customers.length === 0 ? (
          <EmptyState
            title="مشتری‌ای یافت نشد"
            description="اولین مشتری را اضافه کنید."
            icon={Users}
            action={
              <Can code={PERMS.customerCreate}>
                <Button onClick={openCreate}>افزودن اولین مشتری</Button>
              </Can>
            }
          />
        ) : (
          <>
            <div className="hidden md:block">
              <CustomerTable
                customers={customers}
                onEdit={openEdit}
                onDelete={setDeleting}
                onPortal={setPortalCustomer}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 md:hidden">
              {customers.map((c) => (
                <CustomerCard key={c.id} customer={c} />
              ))}
            </div>
          </>
        )}

        <CustomerFormDialog
          open={formOpen}
          onOpenChange={setFormOpen}
          initial={editing}
          onSubmitCreate={handleCreate}
          onSubmitUpdate={handleUpdate}
          isSubmitting={createMut.isPending || updateMut.isPending}
          errorMessage={submitErrorMessage}
          fieldErrors={submitFieldErrors}
        />

        <ConfirmDeleteDialog
          open={!!deleting}
          onOpenChange={(v) => {
            if (!v) {
              setDeleting(null);
              deleteMut.reset();
            }
          }}
          title={`حذف مشتری «${deleting?.name ?? ""}»`}
          description="با حذف مشتری، پروژه‌های مرتبط بدون مشتری می‌شوند. این عملیات قابل بازگشت نیست."
          onConfirm={handleDelete}
          isPending={deleteMut.isPending}
          errorMessage={
            deleteMut.error instanceof ApiError ? deleteMut.error.message : null
          }
        />

        <PortalAccessDialog
          open={!!portalCustomer}
          onOpenChange={(v) => {
            if (!v) {
              setPortalCustomer(null);
              enablePortalMut.reset();
              disablePortalMut.reset();
            }
          }}
          customer={portalCustomer}
          onEnable={handleEnablePortal}
          onDisable={handleDisablePortal}
          isSubmitting={enablePortalMut.isPending || disablePortalMut.isPending}
          errorMessage={
            (enablePortalMut.error instanceof ApiError
              ? enablePortalMut.error.message
              : null) ??
            (disablePortalMut.error instanceof ApiError
              ? disablePortalMut.error.message
              : null)
          }
        />
      </div>
    </PageGuard>
  );
}