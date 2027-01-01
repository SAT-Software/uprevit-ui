"use client";

import Link from "next/link";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  AlertCircleIcon,
  Invoice01Icon,
  RefreshIcon,
  TimelineEventIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import { cn } from "@uprevit/ui/lib/utils";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { PlatformAdminGuard } from "@/components/common/PlatformAdminGuard";
import { WorkspaceListPagination } from "@/components/table/WorkspaceListPagination";
import { BillingInvoicesTable } from "@/features/billing/BillingInvoicesTable";
import {
  PlatformAdminPageHeader,
  PlatformLogsButton,
  PlatformPanelTitle,
} from "@/features/platform-admin/PlatformAdminPrimitives";
import {
  SECONDARY_ACTION_CLASS,
  WORKSPACE_PANEL_CLASS,
} from "@/features/workspace/common/WorkspaceListPrimitives";
import { SETTINGS_BUTTON_CLASS } from "@/features/workspace/settings/SettingsPrimitives";
import { useGetPlatformBillingChargebee } from "@/hooks/platform-admin/useGetPlatformBillingChargebee";
import { useGetPlatformWorkspaceDetail } from "@/hooks/platform-admin/useGetPlatformWorkspaceDetail";

const INVOICES_PAGE_SIZE = 10;

export default function PlatformAdminWorkspaceInvoicesPage() {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const router = useRouter();
  const [page, setPage] = useState(1);
  const { data: workspace } = useGetPlatformWorkspaceDetail(workspaceId);
  const { data: billing, isPending, isError, isFetching, refetch } =
    useGetPlatformBillingChargebee(workspaceId, {
      page,
      limit: INVOICES_PAGE_SIZE,
    });
  const base = `/platform-admin/workspaces/${workspaceId}`;
  const description = "Chargebee invoices for this workspace. Open one to view or download.";

  const openInvoice = (invoiceId: string) => {
    router.push(`${base}/invoices/${encodeURIComponent(invoiceId)}`);
  };

  return (
    <PlatformAdminGuard>
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <PlatformAdminPageHeader
          title="Invoices"
          description={
            workspace ? `${workspace.workspace.companyName} · ${description}` : description
          }
          actions={
            <>
              <PlatformLogsButton workspaceId={workspaceId} />
              <Button asChild variant="outline" className={cn(SECONDARY_ACTION_CLASS, "gap-1.5")}>
                <Link href={`${base}/usage-events`}>
                  <Icon icon={TimelineEventIcon} size={14} strokeWidth={1.8} className="text-icon" />
                  Usage events
                </Link>
              </Button>
            </>
          }
        />

        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          <section className={cn(WORKSPACE_PANEL_CLASS, "flex flex-col")}>
            <div className="flex min-h-12 shrink-0 items-center justify-between gap-2 border-b border-separator py-2 pr-3 pl-4">
              <PlatformPanelTitle
                title="Chargebee invoices"
                count={billing?.invoicesPagination.totalCount}
              />
              <Button
                type="button"
                variant="outline"
                className={SETTINGS_BUTTON_CLASS}
                onClick={() => refetch()}
                disabled={isFetching}
              >
                <Icon
                  icon={RefreshIcon}
                  size={13}
                  strokeWidth={1.8}
                  className={cn(isFetching && "animate-spin")}
                />
                Refresh
              </Button>
            </div>

            {isPending ? (
              <div className="p-4">
                <Skeleton className="h-64 w-full rounded-xl" />
              </div>
            ) : isError || !billing ? (
              <ErrorState
                variant="panel"
                embedded
                icon={Invoice01Icon}
                title="Failed to load invoices"
                onRetry={() => refetch()}
                className="min-h-48"
              />
            ) : billing.invoiceError ? (
              <div className="flex items-center gap-2 px-4 py-3 text-body-s text-muted-foreground">
                <Icon icon={AlertCircleIcon} size={14} strokeWidth={1.8} className="shrink-0" />
                {billing.invoiceError}
              </div>
            ) : !billing.connection.customerId ? (
              <EmptyState
                embedded
                icon={Invoice01Icon}
                title="No billing set up yet"
                description="Invoices will appear once billing is set up for this workspace"
                className="min-h-48"
              />
            ) : billing.invoicesPagination.totalCount === 0 ? (
              <EmptyState
                embedded
                icon={Invoice01Icon}
                title="No invoices found"
                className="min-h-48"
              />
            ) : (
              <>
                <BillingInvoicesTable
                  invoices={billing.invoices}
                  netTermDays={billing.account.netTermDays}
                  onInvoiceClick={openInvoice}
                />
                <WorkspaceListPagination
                  compact
                  pagination={billing.invoicesPagination}
                  onPageChange={setPage}
                  itemLabel={{ singular: "invoice", plural: "invoices" }}
                />
              </>
            )}
          </section>
        </div>
      </div>
    </PlatformAdminGuard>
  );
}
