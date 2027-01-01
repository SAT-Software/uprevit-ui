"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircleIcon,
  ArrowRight01Icon,
  Invoice01Icon,
  RefreshIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import { cn } from "@uprevit/ui/lib/utils";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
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
  SETTINGS_SECTION_LABEL_CLASS,
  SettingsCard,
  SettingsCardFooter,
  SettingsCardHeader,
  SettingsCopyableId,
  SettingsDetailRow,
  SettingsDotChip,
} from "./SettingsPrimitives";

function BillingSkeleton() {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-5 lg:flex-row">
        <Skeleton className="h-64 flex-1 rounded-xl" />
        <Skeleton className="h-64 rounded-xl lg:w-[368px]" />
      </div>
      <Skeleton className="h-72 rounded-xl" />
    </div>
  );
}

function BillingTab() {
  const router = useRouter();
  const invoicesSectionRef = useRef<HTMLDivElement>(null);
  const [now] = useState(() => Date.now());
  const { data, isLoading, isError, isFetching, refetch } =
    useGetBillingChargebee();
  const { data: cancellationData } = useGetWorkspaceCancellation();
  const { isAdmin } = useWorkspaceAccess();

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

  const { account, connection, invoices, invoiceError } = data;
  const subscription = account.chargebee;
  const planName =
    subscription?.planName ??
    subscription?.planId
      ?.replace(/-[A-Z]{3}-Monthly$/, "")
      .replace(/-/g, " ") ??
    "No plan";
  const cadence = "Monthly";
  const openInvoice = (invoiceId: string) =>
    router.push(`/settings/billing/invoices/${encodeURIComponent(invoiceId)}`);
  const dueSummary = getDueInvoicesSummary(invoices, account.pastDue, now, account.netTermDays);

  return (
    <div className="flex flex-col gap-5">
      <DueInvoiceBanner
        invoices={invoices}
        accountPastDue={account.pastDue}
        netTermDays={account.netTermDays}
        onViewInvoices={() =>
          invoicesSectionRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          })
        }
      />

      <div className="flex flex-col gap-5 lg:flex-row lg:items-stretch">
        <SettingsCard className="flex-1">
          <div className="flex flex-col gap-1.5 border-b border-separator px-[22px] py-[18px]">
            <h2 className="font-sans text-[24px] leading-[30px] font-semibold tracking-[-0.025em] text-foreground capitalize">
              {planName}
            </h2>
            <p className="text-body-s leading-5 text-muted-foreground">
              Workspace platform with role-based seats, plus metered storage
              and export billing.
            </p>
          </div>
          <div className="grid flex-1 md:grid-cols-2">
            <div className="flex flex-col gap-3 border-separator px-[22px] py-[18px] max-md:border-b md:border-r">
              <span className={SETTINGS_SECTION_LABEL_CLASS}>
                Included in agreement
              </span>
              <dl className="flex flex-col gap-3">
                <SettingsDetailRow
                  label="Full seats"
                  value={`${account.usageLimits.seats.toLocaleString()} seats`}
                />
                <SettingsDetailRow
                  label="Approver seats"
                  value={`${account.usageLimits.approverSeats.toLocaleString()} seats`}
                />
                <SettingsDetailRow label="Manager seats" value="Free" />
                <SettingsDetailRow
                  label="SSO add-on"
                  value={
                    <SettingsDotChip tone={account.sso.enabled ? "success" : "neutral"}>
                      {account.sso.enabled ? "Enabled" : "Not included"}
                    </SettingsDotChip>
                  }
                />
              </dl>
            </div>
            <div className="flex flex-col gap-3 px-[22px] py-[18px]">
              <span className={SETTINGS_SECTION_LABEL_CLASS}>Usage limits</span>
              <dl className="flex flex-col gap-3">
                <SettingsDetailRow
                  label="Monthly exports"
                  value={account.usageLimits.exports.toLocaleString()}
                />
                <SettingsDetailRow
                  label="Storage limit"
                  value={`${account.usageLimits.uploadGb.toLocaleString()} GB`}
                />
                <SettingsDetailRow
                  label="Over limit"
                  value={
                    !account.limitsEnabled
                      ? "Not enforced"
                      : account.limits.enforcementMode === "block"
                        ? "Blocked"
                        : "Overage allowed"
                  }
                />
              </dl>
            </div>
          </div>
          <SettingsCardFooter className="justify-between border-t border-separator px-[22px]">
            <span className="text-label leading-4 text-muted-foreground">
              Stored files and exports are metered monthly per your agreement.
            </span>
            <Button asChild variant="outline" className={SETTINGS_BUTTON_CLASS}>
              <Link href="/settings?tab=usage">
                View usage
                <Icon icon={ArrowRight01Icon} size={13} strokeWidth={1.8} />
              </Link>
            </Button>
          </SettingsCardFooter>
        </SettingsCard>

        <SettingsCard className="lg:w-[368px] lg:shrink-0">
          <SettingsCardHeader
            title="Subscription details"
            aside={`${cadence} term`}
          />
          <dl className="flex flex-col gap-3 px-5 py-4">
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
          </dl>
          <dl className="flex flex-col gap-3 border-t border-separator px-5 py-4">
            <SettingsDetailRow
              label="Customer ID"
              value={<SettingsCopyableId value={connection.customerId} />}
            />
            <SettingsDetailRow
              label="Subscription ID"
              value={<SettingsCopyableId value={connection.subscriptionId} />}
            />
          </dl>
          <SettingsCardFooter className="flex-col items-start gap-1 border-t border-separator">
            <span className="text-label leading-4 text-muted-foreground">
              Contact Uprevit support to adjust seats or terms.
            </span>
            {isAdmin && cancellationData ? (
              <span className="text-label leading-4 text-muted-foreground">
                Cancel subscription is in{" "}
                <Link
                  href="/settings?tab=advanced"
                  className="font-medium text-foreground underline-offset-2 hover:underline"
                >
                  Advanced
                </Link>
                .
              </span>
            ) : null}
          </SettingsCardFooter>
        </SettingsCard>
      </div>

      <div ref={invoicesSectionRef}>
        <SettingsCard>
          <SettingsCardHeader
            className="py-3"
            title={
              <>
                Invoice history
                {invoices.length > 0 ? (
                  <span className="rounded-sm bg-muted px-1.5 py-px text-caption font-medium text-muted-foreground tabular-nums dark:bg-surface-3">
                    {invoices.length}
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
                size={13}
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
        ) : invoices.length === 0 ? (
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
          <BillingInvoicesTable
            invoices={invoices}
            netTermDays={account.netTermDays}
            onInvoiceClick={openInvoice}
          />
        )}
        </SettingsCard>
      </div>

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
