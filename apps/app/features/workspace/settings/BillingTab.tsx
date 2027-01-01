"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircleIcon,
  Invoice01Icon,
  RefreshIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import { cn } from "@uprevit/ui/lib/utils";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { WorkspaceListPagination } from "@/components/table/WorkspaceListPagination";
import { BillingInvoicesTable } from "@/features/billing/BillingInvoicesTable";
import { WorkspaceCancellationCard } from "@/features/billing/WorkspaceCancellationCard";
import { DueInvoiceBanner } from "@/features/billing/DueInvoiceBanner";
import { useGetBillingChargebee } from "@/hooks/billing/useGetBillingChargebee";
import { useGetWorkspaceCancellation } from "@/hooks/billing/useWorkspaceCancellation";
import { useWorkspaceAccess } from "@/hooks/user/useWorkspaceAccess";
import { getDueInvoicesSummary } from "@/utils/billingFormat";
import { formatSubscriptionStatusLabel } from "@/utils/billingStatusDisplay";
import { formatToLocalDate } from "@/utils/formatDateAndTimeLocal";
import {
  SETTINGS_BUTTON_CLASS,
  SettingsCard,
  SettingsCardFooter,
  SettingsCardHeader,
  SettingsCopyableId,
  SettingsDetailRow,
  SettingsDotChip,
} from "./SettingsPrimitives";

const INVOICES_PAGE_SIZE = 10;

function BillingSkeleton() {
  return (
    <div className="flex flex-col gap-5">
      <Skeleton className="h-64 rounded-xl" />
      <Skeleton className="h-72 rounded-xl" />
    </div>
  );
}

function BillingTab() {
  const router = useRouter();
  const [now] = useState(() => Date.now());
  const [invoicePage, setInvoicePage] = useState(1);
  const { data, isLoading, isError, isFetching, refetch } =
    useGetBillingChargebee({ page: invoicePage, limit: INVOICES_PAGE_SIZE });
  const { data: cancellationData } = useGetWorkspaceCancellation();
  const { isAdmin, canManageBilling } = useWorkspaceAccess();

  if (isLoading) return <BillingSkeleton />;

  if (isError || !data) {
    return (
      <ErrorState
        icon={AlertCircleIcon}
        title="Failed to load billing information"
        description="Something went wrong while fetching your plan and invoices."
        onRetry={() => refetch()}
      />
    );
  }

  const {
    account,
    connection,
    invoices,
    dueInvoices,
    invoicesPagination,
    invoiceError,
  } = data;
  const subscription = account.chargebee;
  const cadence = "Monthly";
  const openInvoice = (invoiceId: string) =>
    router.push(`/settings/billing/invoices/${encodeURIComponent(invoiceId)}`);
  const dueSummary = getDueInvoicesSummary(dueInvoices, account.pastDue, now, account.netTermDays);
  const noPaymentsDue =
    invoicesPagination.totalCount > 0 && !dueSummary.hasDue;

  return (
    <div className="flex flex-col gap-5">
      <DueInvoiceBanner
        invoices={dueInvoices}
        accountPastDue={account.pastDue}
        netTermDays={account.netTermDays}
      />

      <SettingsCard>
        <SettingsCardHeader title="Subscription details" />
        <div className="flex flex-col md:flex-row md:items-stretch">
          <div className="flex min-w-0 flex-1 flex-col gap-3 border-b border-separator px-5 py-4 md:border-r md:border-b-0">
            <SettingsDetailRow
              label="Current term"
              value={
                subscription?.currentTermStart && subscription.currentTermEnd
                  ? `${formatToLocalDate(subscription.currentTermStart)} – ${formatToLocalDate(subscription.currentTermEnd)}`
                  : "—"
              }
            />
            <SettingsDetailRow
              label="Next billing"
              value={
                subscription?.nextBillingAt
                  ? formatToLocalDate(subscription.nextBillingAt)
                  : "—"
              }
            />
            <SettingsDetailRow label="Billing cadence" value={cadence} />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-3 px-5 py-4">
            <SettingsDetailRow
              label="Subscription"
              value={
                <span className="capitalize">
                  {formatSubscriptionStatusLabel(
                    subscription?.subscriptionStatus,
                    account.status,
                  )}
                </span>
              }
            />
            <SettingsDetailRow
              label="Customer ID"
              value={<SettingsCopyableId value={connection.customerId} />}
            />
            <SettingsDetailRow
              label="Subscription ID"
              value={<SettingsCopyableId value={connection.subscriptionId} />}
            />
          </div>
        </div>
        <SettingsCardFooter className="justify-between border-t border-separator">
          <span className="text-label leading-4 text-muted-foreground">
            Contact Uprevit support to adjust seats or terms.
          </span>
          {canManageBilling ? (
            <span className="text-label leading-4 text-muted-foreground">
              Check your usage and limits in{" "}
              <Link
                href="/settings?tab=usage"
                className="font-medium text-foreground underline underline-offset-2"
              >
                Usage
              </Link>
              .
            </span>
          ) : null}
        </SettingsCardFooter>
      </SettingsCard>

      <SettingsCard>
          <SettingsCardHeader
            className="py-3"
            title={
              <>
                Invoice history
                {invoicesPagination.totalCount > 0 ? (
                  <span className="inline-flex h-5 items-center rounded-tile bg-muted px-1.5 text-caption leading-[14px] font-medium text-muted-foreground tabular-nums dark:bg-surface-3">
                    {invoicesPagination.totalCount}
                  </span>
                ) : null}
                {dueSummary.overdueCount > 0 ? (
                  <SettingsDotChip tone="destructive">
                    {dueSummary.overdueCount} past due
                  </SettingsDotChip>
                ) : dueSummary.dueInvoices.length > 0 ? (
                  <SettingsDotChip tone="warning">
                    {dueSummary.dueInvoices.length} payment due
                  </SettingsDotChip>
                ) : noPaymentsDue ? (
                  <span className="text-label leading-4 font-normal text-muted-foreground">
                    No payments due
                  </span>
                ) : null}
              </>
            }
          aside={
            <Button
              type="button"
              variant="outline"
              onClick={() => refetch()}
              disabled={isFetching}
              className={SETTINGS_BUTTON_CLASS}
            >
              <Icon
                icon={RefreshIcon}
                size={14}
                strokeWidth={1.8}
                className={cn(isFetching && "animate-spin")}
              />
              {isFetching ? "Refreshing…" : "Refresh"}
            </Button>
          }
        />
        {invoiceError ? (
          <ErrorState
            icon={AlertCircleIcon}
            title="Couldn't load invoices"
            description="Unable to reach the billing provider. Try again, or contact Uprevit support if it keeps happening."
            onRetry={() => refetch()}
            embedded
          />
        ) : invoicesPagination.totalCount === 0 ? (
          <EmptyState
            icon={Invoice01Icon}
            title={connection.customerId ? "No invoices yet" : "Billing isn't set up yet"}
            description={
              connection.customerId
                ? "Invoices appear here once they're issued."
                : "Invoices appear here once Uprevit sets up billing for this workspace."
            }
            embedded
          />
        ) : (
          <>
            <BillingInvoicesTable
              invoices={invoices}
              netTermDays={account.netTermDays}
              onInvoiceClick={openInvoice}
            />
            <WorkspaceListPagination
              compact
              pagination={invoicesPagination}
              onPageChange={setInvoicePage}
              itemLabel={{ singular: "invoice", plural: "invoices" }}
            />
          </>
        )}
      </SettingsCard>

      {cancellationData && !isAdmin ? (
        <WorkspaceCancellationCard
          cancellation={cancellationData.cancellation}
          subscription={subscription}
          canManage={cancellationData.canManage}
        />
      ) : null}
    </div>
  );
}

export default BillingTab;
