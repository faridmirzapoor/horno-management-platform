"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Skeleton } from "@/shared/ui/skeleton";
import { Button } from "@/shared/ui/button";
import { Badge } from "@/shared/ui/badge";
import { InfoCard } from "@/shared/components/info-card";
import { Can } from "@/core/auth/require-permission";
import { PERMS } from "@/core/auth/permissions";
import { ApiError } from "@/shared/api/client";
import { PageGuard } from "@/shared/components/page-guard";
import { ConfirmDeleteDialog } from "@/shared/components/confirm-delete-dialog";
import { useCustomer } from "../hooks/use-customer";
import { useCustomerProjects } from "../hooks/use-customer-projects";
import { useUpdateCustomer } from "../hooks/use-update-customer";

import { useDeleteCustomer } from "../hooks/use-delete-customer";
import { CustomerStatusBadge } from "../components/customer/customer-status-badge";
import { CustomerPortalBadge } from "../components/customer/customer-portal-badge";
import {
  useEnableCustomerPortal,
  useDisableCustomerPortal,
} from "../hooks/use-portal-access";
import { CustomerFormDialog } from "../components/customer/customer-form";
import { PortalAccessDialog } from "../components/customer/portal-access-dialog";
import { CustomerProjectsList } from "../components/customer/customer-projects-list";
import {
  ArrowRight,
  Building2,
  KeyRound,
  Mail,
  Pencil,
  Phone,
  Trash2,
  FileText,
  Calendar,
} from "lucide-react";
import type {
  CustomerCreateParsed,
  CustomerPortalParsed,
  CustomerUpdateInput,
} from "../schemas/customer.schema";

interface Props {
  customerId: number;
}

export function CustomerDetailView({ customerId }: Props) {
  const router = useRouter();
  const customerQuery = useCustomer(customerId);
  const projectsQuery = useCustomerProjects(customerId);

  const updateMut = useUpdateCustomer();
  const deleteMut = useDeleteCustomer();
  const enablePortalMut = useEnableCustomerPortal(customerId);
  const disablePortalMut = useDisableCustomerPortal(customerId);

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [portalOpen, setPortalOpen] = useState(false);

  const customer = customerQuery.data ?? null;
  const projects = projectsQuery.data ?? [];

  const handleUpdate = (input: CustomerUpdateInput) => {
    if (!customer) return;
    updateMut.mutate(
      { customerId: customer.id, input },
      { onSuccess: () => setEditOpen(false) },
    );
  };

  const handleDelete = () => {
    if (!customer) return;
    deleteMut.mutate(customer.id, {
      onSuccess: () => {
        setDeleteOpen(false);
        router.replace("/dashboard/customers");
      },
    });
  };

  const handleEnablePortal = (input: CustomerPortalParsed) => {
    enablePortalMut.mutate(input);
  };

  const handleDisablePortal = () => {
    disablePortalMut.mutate();
  };

  return (
    <PageGuard
      isPending={customerQuery.isPending}
      error={customerQuery.error}
      onRetry={() => void customerQuery.refetch()}
      forbiddenBack="/dashboard/customers"
      notFoundBack="/dashboard/customers"
      loadingFallback={
        <div className="space-y-3">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      }
    >
      {customer && (
        <div className="space-y-5">
          {/* دکمهٔ بازگشت */}
          <Button asChild variant="ghost" size="sm" className="-ms-2 mb-1">
            <Link href="/dashboard/customers">
              <ArrowRight className="me-1 h-4 w-4" />
              بازگشت به لیست
            </Link>
          </Button>
          {/* هدر */}
          <div className="flex flex-wrap items-start justify-between gap-4">
            {/* سمت راست: آواتار + نام + شرکت */}
            <div className="flex items-start gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary/20 to-primary/5 text-base font-bold text-primary">
                {customer.name
                  .split(" ")
                  .map((w) => w.charAt(0))
                  .join("")
                  .slice(0, 2)
                  .toUpperCase() || "؟"}
              </div>
              <div className="min-w-0">
                <h1 className="text-xl font-semibold">{customer.name}</h1>
                {customer.company_name && (
                  <p className="text-sm text-muted-foreground">
                    {customer.company_name}
                  </p>
                )}
              </div>
            </div>

            {/* سمت چپ: بج‌ها + دکمه‌ها (هم‌راستا با نام) */}
            <div className="flex flex-wrap items-center gap-2">
              <CustomerStatusBadge isActive={customer.is_active} size="lg" />
              {customer.portal_enabled && (
                <CustomerPortalBadge
                  enabled={customer.portal_enabled}
                  size="lg"
                />
              )}

              <div className="mx-1 h-6 w-px bg-border" />

              <Can anyOf={[PERMS.customerWrite, PERMS.customerCreate]}>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    enablePortalMut.reset();
                    disablePortalMut.reset();
                    setPortalOpen(true);
                  }}
                >
                  <KeyRound className="me-1 h-4 w-4" />
                  دسترسی پورتال
                </Button>
              </Can>
              <Can anyOf={[PERMS.customerWrite, PERMS.customerCreate]}>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    updateMut.reset();
                    setEditOpen(true);
                  }}
                >
                  <Pencil className="me-1 h-4 w-4" />
                  ویرایش
                </Button>
              </Can>
              <Can code={PERMS.customerDelete}>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-destructive"
                  onClick={() => {
                    deleteMut.reset();
                    setDeleteOpen(true);
                  }}
                >
                  <Trash2 className="me-1 h-4 w-4" />
                  حذف
                </Button>
              </Can>
            </div>
          </div>
          {/* کارت‌های شناسه */}
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <InfoBox label="کد" value={customer.code || "—"} mono />
            <InfoBox
              label="وضعیت"
              value={customer.is_active ? "فعال" : "غیرفعال"}
              tone={customer.is_active ? "success" : "muted"}
            />
            <InfoBox
              label="پورتال"
              value={customer.portal_enabled ? "فعال" : "غیرفعال"}
              tone={customer.portal_enabled ? "success" : "muted"}
            />
            <InfoBox
              label="تاریخ ایجاد"
              value={new Date(customer.created_at).toLocaleDateString("fa-IR")}
            />
          </div>

          {/* تماس و توضیحات */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <InfoCard title="اطلاعات تماس" icon={Phone}>
              <dl className="space-y-2 text-sm">
                <Row
                  icon={Phone}
                  label="شماره تماس"
                  value={customer.phone ?? "—"}
                  mono
                />
                <Row
                  icon={Mail}
                  label="ایمیل"
                  value={customer.email ?? "—"}
                  mono
                />
                <Row
                  icon={KeyRound}
                  label="نام کاربری پورتال"
                  value={customer.portal_username ?? "—"}
                  mono
                />
              </dl>
            </InfoCard>

            <InfoCard title="توضیحات" icon={FileText}>
              <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                {customer.notes?.trim() || "توضیحی ثبت نشده است."}
              </p>
            </InfoCard>
          </div>

          {/* پروژه‌های مرتبط */}
          <InfoCard
            title="پروژه‌های مرتبط"
            icon={Building2}
            action={
              <span className="text-xs text-muted-foreground">
                {projectsQuery.isPending
                  ? "در حال بارگذاری..."
                  : `${projects.length} پروژه`}
              </span>
            }
          >
            <CustomerProjectsList
              projects={projects}
              isLoading={projectsQuery.isPending}
            />
          </InfoCard>

          {/* دیالوگ‌ها */}
          <CustomerFormDialog
            open={editOpen}
            onOpenChange={setEditOpen}
            initial={customer}
            onSubmitCreate={(_: CustomerCreateParsed) => {
              /* در ویرایش استفاده نمی‌شود */
            }}
            onSubmitUpdate={handleUpdate}
            isSubmitting={updateMut.isPending}
            errorMessage={
              updateMut.error instanceof ApiError
                ? updateMut.error.message
                : null
            }
            fieldErrors={
              updateMut.error instanceof ApiError
                ? updateMut.error.fieldErrors
                : undefined
            }
          />

          <ConfirmDeleteDialog
            open={deleteOpen}
            onOpenChange={(v) => {
              if (!v) {
                setDeleteOpen(false);
                deleteMut.reset();
              }
            }}
            title={`حذف مشتری «${customer.name}»`}
            description="با حذف مشتری، پروژه‌های مرتبط بدون مشتری می‌شوند. این عملیات قابل بازگشت نیست."
            onConfirm={handleDelete}
            isPending={deleteMut.isPending}
            errorMessage={
              deleteMut.error instanceof ApiError
                ? deleteMut.error.message
                : null
            }
          />

          <PortalAccessDialog
            open={portalOpen}
            onOpenChange={(v) => {
              if (!v) {
                setPortalOpen(false);
                enablePortalMut.reset();
                disablePortalMut.reset();
              }
            }}
            customer={customer}
            onEnable={handleEnablePortal}
            onDisable={handleDisablePortal}
            isSubmitting={
              enablePortalMut.isPending || disablePortalMut.isPending
            }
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
      )}
    </PageGuard>
  );
}

function InfoBox({
  label,
  value,
  mono,
  tone,
}: {
  label: string;
  value: string;
  mono?: boolean;
  tone?: "success" | "muted";
}) {
  return (
    <div className="rounded-xl border bg-card p-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div
        className={`mt-1 text-sm font-semibold ${
          tone === "success"
            ? "text-emerald-700"
            : tone === "muted"
              ? "text-muted-foreground"
              : ""
        } ${mono ? "font-mono" : ""}`}
      >
        {value}
      </div>
    </div>
  );
}

function Row({
  icon: Icon,
  label,
  value,
  mono,
}: {
  icon: typeof Phone;
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="flex items-center gap-1.5 text-muted-foreground">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </dt>
      <dd
        className={`text-end ${mono ? "font-mono" : ""}`}
        dir={mono ? "ltr" : undefined}
      >
        {value}
      </dd>
    </div>
  );
}
