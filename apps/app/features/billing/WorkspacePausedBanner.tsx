"use client";

import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { PauseIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { useGetWorkspacePause } from "@/hooks/billing/useWorkspacePause";

export function WorkspacePausedBanner() {
  const { data } = useGetWorkspacePause({ poll: true });
  const client = useQueryClient();
  const status = data?.pause?.status;
  const paused = status === "paused" || status === "resuming";
  const previous = useRef<boolean | undefined>(undefined);
  useEffect(() => {
    if (!data) return;
    if (previous.current !== undefined && previous.current !== paused) {
      for (const key of ["user", "product-tab-data", "all-products", "all-bookmarked-products", "workspace-export"]) {
        client.invalidateQueries({ queryKey: [key] });
      }
      client.invalidateQueries({ queryKey: ["billing", "summary"] });
      client.invalidateQueries({ queryKey: ["billing", "chargebee"] });
    }
    previous.current = paused;
  }, [client, data, paused]);
  if (!paused) return null;

  return (
    <div
      role="status"
      className="mx-4 mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-warning/30 bg-warning-soft px-4 py-2.5 text-body-s text-foreground"
    >
      <Icon icon={PauseIcon} size={14} strokeWidth={1.8} className="shrink-0 text-warning-foreground" />
      <span className="flex-1">
        {status === "resuming"
          ? "Resuming the workspace. Changes open up again in a few minutes."
          : "This workspace is paused. You can view everything, but changes, uploads, downloads, invites and exports are off until an admin resumes it."}
      </span>
      {data?.canManage && status === "paused" ? (
        <Link href="/settings?tab=advanced" className="font-medium underline underline-offset-2">
          Resume workspace
        </Link>
      ) : null}
    </div>
  );
}
