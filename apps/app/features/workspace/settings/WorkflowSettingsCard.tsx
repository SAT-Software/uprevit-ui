"use client";

import { WorkflowCompletionModeSelect } from "@/features/workspace/workflows/WorkflowCompletionModeSelect";
import { useUpdateWorkspace } from "@/hooks/workspace/useUpdateWorkspace";
import type { Workspace } from "@/types/workspace";
import { SettingsCard, SettingsCardHeader } from "./SettingsPrimitives";

export function WorkflowSettingsCard({ workspace, readOnly }: { workspace: Workspace; readOnly: boolean }) {
  const { mutate: updateWorkspace, isPending } = useUpdateWorkspace();

  return (
    <SettingsCard>
      <SettingsCardHeader
        title="Approval workflows"
        aside="Admin only"
        className="px-[18px]"
      />
      <div className="flex flex-col gap-3 px-[18px] py-4">
        <div className="flex flex-col gap-0.5">
          <label
            htmlFor="default-workflow-completion"
            className="text-body-s leading-4 font-medium text-foreground"
          >
            Default workflow completion
          </label>
          <p className="text-label leading-[17px] text-muted-foreground">
            Prefills new workflow drafts. The initiator can change it on each
            draft.
          </p>
        </div>
        <WorkflowCompletionModeSelect
          key={readOnly ? "readonly" : "editable"}
          id="default-workflow-completion"
          value={workspace.defaultWorkflowCompletionMode ?? "automatic"}
          disabled={readOnly || isPending}
          onValueChange={(defaultWorkflowCompletionMode) => {
            if (!readOnly) updateWorkspace({ defaultWorkflowCompletionMode });
          }}
        />
      </div>
    </SettingsCard>
  );
}
