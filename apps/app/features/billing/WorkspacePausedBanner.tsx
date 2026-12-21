"use client";

import Link from "next/link";
import { PauseIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { useGetWorkspacePause } from "@/hooks/billing/useWorkspacePause";

export function WorkspacePausedBanner() {
  const { data } = useGetWorkspacePause();
  const status = data?.pause?.status;
  if (status !== "paused" && status !== "resuming") return null;

  return (
    <div
      role="status"
      className="mx-4 mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-warning/30 bg-warning-soft px-4 py-2.5 text-body-s text-foreground"
    >
      <Icon icon={PauseIcon} size={14} strokeWidth={1.8} className="shrink-0 text-warning-foreground" />
      <span className="flex-1">
        {status === "resuming"
          ? "Resuming the workspace. Changes open up again in a few minutes."
          : "This workspace is paused. You can view everything, but changes, uploads, invites and exports are off until an admin resumes it."}
      </span>
      {data?.canManage && status === "paused" ? (
        <Link href="/settings?tab=usage" className="font-medium underline underline-offset-2">
          Resume workspace
        </Link>
      ) : null}
    </div>
  );
}
