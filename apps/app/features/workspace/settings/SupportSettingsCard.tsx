"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Switch } from "@uprevit/ui/components/ui/switch";
import { useUpdateWorkspace } from "@/hooks/workspace/useUpdateWorkspace";
import type { Workspace } from "@/types/workspace";
import { SettingsCard, SettingsCardHeader } from "./SettingsPrimitives";

export function SupportSettingsCard({ workspace }: { workspace: Workspace }) {
  const queryClient = useQueryClient();
  const { mutate: updateWorkspace, isPending } = useUpdateWorkspace();

  return (
    <SettingsCard>
      <SettingsCardHeader
        title="Support & diagnostics"
        aside="Privacy"
        className="px-[18px]"
      />
      <div className="flex items-start justify-between gap-4 px-[18px] py-4">
        <div className="flex flex-col gap-1">
          <label
            htmlFor="support-replay-enabled"
            className="text-body-s leading-4 font-medium text-foreground"
          >
            Session replay for support
          </label>
          <p className="text-label leading-[17px] text-muted-foreground">
            Records a masked replay of member activity so Uprevit support can
            see what happened when someone reports an issue. Text, inputs,
            images and documents are hidden.
          </p>
        </div>
        <Switch
          id="support-replay-enabled"
          checked={workspace.supportReplayEnabled === true}
          disabled={isPending}
          onCheckedChange={(supportReplayEnabled) =>
            updateWorkspace(
              { supportReplayEnabled },
              {
                onSuccess: () =>
                  queryClient.invalidateQueries({ queryKey: ["support", "config"] }),
              },
            )
          }
          className="mt-0.5"
        />
      </div>
    </SettingsCard>
  );
}
