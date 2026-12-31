"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import { cn } from "@uprevit/ui/lib/utils";
import {
  SETTINGS_BUTTON_CLASS,
  SettingsCard,
  SettingsDotChip,
} from "@/features/workspace/settings/SettingsPrimitives";
import { useGetBillingChargebee } from "@/hooks/billing/useGetBillingChargebee";
import { useGetUser } from "@/hooks/user/useGetUser";
import { useWorkspaceAccess } from "@/hooks/user/useWorkspaceAccess";
import type { ChargebeeInvoice } from "@/types/billing";
import { getDueInvoicesSummary, getInvoiceDeadline } from "@/utils/billingFormat";
import { formatToLocalDate } from "@/utils/formatDateAndTimeLocal";

export function DueInvoiceBanner({
  invoices,
  accountPastDue,
  netTermDays,
  variant = "billing",
  onViewInvoices,
}: {
  invoices: ChargebeeInvoice[];
  accountPastDue: boolean;
  netTermDays?: number;
  variant?: "billing" | "dashboard";
  onViewInvoices?: () => void;
}) {
  const [now] = useState(() => Date.now());
  const {
    hasDue,
    isPastDue,
    shownInvoices: dueInvoices,
    primaryInvoice,
    formattedTotal,
  } = getDueInvoicesSummary(invoices, accountPastDue, now, netTermDays);

  if (!hasDue) return null;

  const isSingle = dueInvoices.length === 1 && primaryInvoice !== null;
  const deadline = primaryInvoice && getInvoiceDeadline(primaryInvoice, netTermDays);
  const dueDateLabel = deadline ? formatToLocalDate(new Date(deadline).toISOString()) : null;

  const badgeLabel = isPastDue ? "Past due" : "Payment due";
  const badgeTone = isPastDue ? "destructive" : "warning";

  const headline = isSingle
    ? formattedTotal
      ? dueDateLabel
        ? `${formattedTotal} due ${isPastDue ? "since" : "on"} ${dueDateLabel}`
        : `${formattedTotal} ${isPastDue ? "past due" : "payment due"}`
      : `Invoice ${primaryInvoice.id} is ${isPastDue ? "past due" : "due"}`
    : dueInvoices.length > 1
      ? `${dueInvoices.length} invoices ${isPastDue ? "past due" : "due"}${formattedTotal ? ` · ${formattedTotal}` : ""}`
      : "An invoice is past due";

  const detail =
    variant === "dashboard"
      ? isSingle
        ? `Invoice ${primaryInvoice.id} · Review details in workspace billing.`
        : "Review open invoices in workspace billing."
      : isSingle
        ? `Invoice ${primaryInvoice.id} · Contact Uprevit support if you've already paid.`
        : "Review the invoices below, or contact Uprevit support if you've already paid.";

  const invoiceHref = isSingle
    ? `/settings/billing/invoices/${encodeURIComponent(primaryInvoice.id)}`
    : "/settings?tab=billing";

  return (
    <SettingsCard
      role="status"
      className={cn(
        "flex-row flex-wrap items-center justify-between gap-x-4 gap-y-3 py-3.5",
        variant === "dashboard" ? "px-4" : "px-5",
      )}
    >
      <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5">
        <SettingsDotChip tone={badgeTone}>{badgeLabel}</SettingsDotChip>
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="text-body-s leading-4 font-semibold text-foreground tabular-nums">
            {headline}
          </span>
          <span className="text-label leading-4 text-muted-foreground">
            {detail}
          </span>
        </div>
      </div>

      {isSingle || variant === "dashboard" ? (
        <Button asChild variant="outline" className={cn(SETTINGS_BUTTON_CLASS, "shrink-0")}>
          <Link href={invoiceHref}>
            {isSingle ? "View invoice" : "Review billing"}
            <Icon icon={ArrowRight01Icon} size={13} strokeWidth={1.8} />
          </Link>
        </Button>
      ) : onViewInvoices ? (
        <Button
          type="button"
          variant="outline"
          onClick={onViewInvoices}
          className={cn(SETTINGS_BUTTON_CLASS, "shrink-0")}
        >
          View invoices
          <Icon icon={ArrowRight01Icon} size={13} strokeWidth={1.8} />
        </Button>
      ) : null}
    </SettingsCard>
  );
}

export function DashboardDueInvoiceNotice() {
  const { isManager } = useWorkspaceAccess();
  const member = useGetUser();
  const canView = isManager && member.isSuccess && member.data.user?.isManager === true;
  const billing = useGetBillingChargebee({ enabled: canView });
  const data = billing.data;

  if (!canView || !billing.isSuccess || !data || data.invoiceError) return null;

  return (
    <DueInvoiceBanner
      invoices={data.invoices}
      accountPastDue={false}
      netTermDays={data.account.netTermDays}
      variant="dashboard"
    />
  );
}
