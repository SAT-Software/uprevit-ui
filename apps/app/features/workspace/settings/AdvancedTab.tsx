"use client";

import { AlertCircleIcon } from "@hugeicons/core-free-icons";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import { ErrorState } from "@/components/common/ErrorState";
import { WorkspaceCancellationCard } from "@/features/billing/WorkspaceCancellationCard";
import { WorkspacePauseCard } from "@/features/billing/WorkspacePauseCard";
import { useGetBillingSummary } from "@/hooks/billing/useGetBillingSummary";
import { useGetWorkspacePause } from "@/hooks/billing/useWorkspacePause";
import { useWorkspaceAccess } from "@/hooks/user/useWorkspaceAccess";
import { WorkspaceExportCard } from "./WorkspaceExportCard";

function AdvancedTab() {
  const { canManageWorkspace } = useWorkspaceAccess();
  const summaryQuery = useGetBillingSummary();
  const pauseQuery = useGetWorkspacePause();
  const summary = summaryQuery.data;
  const pauseData = pauseQuery.data;
  const subscriptionId = summary?.account.chargebee?.subscriptionId;

  return (
    <div className="flex flex-col gap-4">
      {canManageWorkspace && <WorkspaceExportCard />}
      {summaryQuery.isPending || pauseQuery.isPending ? (
        <Skeleton className="h-40 rounded-xl" />
      ) : summaryQuery.isError || pauseQuery.isError || !summary || !pauseData ? (
        <ErrorState
          icon={AlertCircleIcon}
          title="Could not check workspace status"
          description="Check the status again before pausing or cancelling the workspace."
          onRetry={() => {
            void summaryQuery.refetch();
            void pauseQuery.refetch();
          }}
        />
      ) : (
        <>
          {subscriptionId || pauseData.pause ? (
            <WorkspacePauseCard
              key={pauseData.pause?.status ?? "active"}
              pause={pauseData.pause}
              canManage={pauseData.canManage && !!subscriptionId}
              endsAt={summary.freezes?.endedAt}
            />
          ) : null}
          {pauseData.canManage ? (
            <WorkspaceCancellationCard
              cancellation={summary.freezes?.cancellation ?? null}
              subscription={summary.account.chargebee}
              canManage
              className="shadow-none ring-1 ring-destructive/30 dark:shadow-none"
            />
          ) : null}
        </>
      )}
    </div>
  );
}

export default AdvancedTab;
