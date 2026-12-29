"use client";

import { AlertCircleIcon } from "@hugeicons/core-free-icons";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import { ErrorState } from "@/components/common/ErrorState";
import { useGetWorkspace } from "@/hooks/workspace/useGetWorkspace";
import { useWorkspaceAccess } from "@/hooks/user/useWorkspaceAccess";
import { ProductStagesCard } from "./ProductStagesCard";
import { SupportSettingsCard } from "./SupportSettingsCard";
import { WorkflowSettingsCard } from "./WorkflowSettingsCard";

function PreferencesTab() {
  const { data, isPending, error, refetch } = useGetWorkspace();
  const { canManageWorkspace } = useWorkspaceAccess();
  const workspace = data?.workspace;
  const readOnly = !canManageWorkspace;

  if (isPending) {
    return (
      <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
        <div className="flex flex-col gap-4">
          <Skeleton className="h-44 rounded-xl" />
          <Skeleton className="h-40 rounded-xl" />
        </div>
        <Skeleton className="h-60 rounded-xl" />
      </div>
    );
  }

  if ((error && !data) || !workspace) {
    return (
      <ErrorState
        icon={AlertCircleIcon}
        title="Failed to load preferences"
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-body-s text-muted-foreground">
        These settings apply to everyone in the workspace.
      </p>
      <fieldset
        disabled={readOnly}
        className="grid min-w-0 gap-4 lg:grid-cols-2 lg:items-start"
      >
        <div className="flex min-w-0 flex-col gap-4">
          <WorkflowSettingsCard workspace={workspace} readOnly={readOnly} />
          <SupportSettingsCard workspace={workspace} />
        </div>
        <ProductStagesCard
          key={workspace.productStagesRevision ?? 0}
          workspace={workspace}
          readOnly={readOnly}
        />
      </fieldset>
    </div>
  );
}

export default PreferencesTab;
