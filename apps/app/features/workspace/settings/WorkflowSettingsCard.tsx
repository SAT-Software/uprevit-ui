"use client";

import { WorkflowCompletionModeSelect } from "@/features/workspace/workflows/WorkflowCompletionModeSelect";
import { useUpdateWorkspace } from "@/hooks/workspace/useUpdateWorkspace";
import type { Workspace } from "@/types/workspace";
import { WORKFLOW_COMPLETION_MODE_OPTIONS } from "@/utils/workflow/workflow-labels";
import { SettingsCard, SettingsCardHeader } from "./SettingsPrimitives";

export function WorkflowSettingsCard({ workspace, readOnly }: { workspace: Workspace; readOnly: boolean }) {
  const { mutate: updateWorkspace, isPending } = useUpdateWorkspace();
  const completionMode = workspace.defaultWorkflowCompletionMode ?? "automatic";
  const completionDescription = WORKFLOW_COMPLETION_MODE_OPTIONS.find(
    (option) => option.value === completionMode,
  )?.description;

  return (
    <SettingsCard>
      <SettingsCardHeader title="Approval workflows" />
      <div className="flex flex-col gap-4 px-5 py-4 md:flex-row md:items-start md:gap-8">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <label
            htmlFor="default-workflow-completion"
            className="text-body-s leading-4 font-medium text-foreground"
          >
            Default workflow completion
          </label>
          {completionDescription ? (
            <p className="text-label leading-[17px] text-muted-foreground">
              {completionDescription}
            </p>
          ) : null}
        </div>
        <div className="w-full shrink-0 md:w-[380px] [&_[data-slot=select-trigger]]:rounded-sm">
          <WorkflowCompletionModeSelect
            key={readOnly ? "readonly" : "editable"}
            id="default-workflow-completion"
            value={completionMode}
            disabled={readOnly || isPending}
            showDescription={false}
            onValueChange={(defaultWorkflowCompletionMode) => {
              if (!readOnly) updateWorkspace({ defaultWorkflowCompletionMode });
            }}
          />
        </div>
      </div>
    </SettingsCard>
  );
}
