"use client";

import { type ReactNode, useCallback, useSyncExternalStore } from "react";
import { Download04Icon, FolderZipIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import { cn } from "@uprevit/ui/lib/utils";
import { toast } from "sonner";
import { isActiveExportJob } from "@/hooks/exports/useExportJobs";
import {
  useGetWorkspaceExport,
  useStartWorkspaceExport,
} from "@/hooks/workspace/useWorkspaceExport";
import { getErrorMessage } from "@/lib/api-error";
import type { WorkspaceExport } from "@/types/export-job";
import {
  SETTINGS_BUTTON_CLASS,
  SettingsCard,
  SettingsCardHeader,
  SettingsMeter,
} from "./SettingsPrimitives";

const count = new Intl.NumberFormat("en-US");
const dateTime = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

const STAGE_LABELS: Record<WorkspaceExport["stage"], string> = {
  departments: "Departments",
  projects: "Projects",
  products: "Products",
  audit_log: "Audit log",
  uploads: "Uploads",
  archive: "Building zip file",
};

function stageText({ stage, processed, total }: WorkspaceExport) {
  const label = STAGE_LABELS[stage];
  return (stage === "products" || stage === "uploads") && total > 0
    ? `${label} ${count.format(processed)} / ${count.format(total)}`
    : label;
}

function progressPercent({ stage, processed, total }: WorkspaceExport) {
  const share = total > 0 ? processed / total : 0;
  if (stage === "departments") return 2;
  if (stage === "projects") return 5;
  if (stage === "products") return 5 + share * 75;
  if (stage === "audit_log") return 82;
  if (stage === "uploads") return 85 + share * 12;
  return 98;
}

export function WorkspaceExportProgress({
  data,
  action,
  refresh,
}: {
  data: WorkspaceExport | null;
  action: ReactNode;
  refresh: () => Promise<WorkspaceExport | null>;
}) {
  const expiresAt = data?.downloadUrl ? Date.parse(data.expiresAt) : 0;
  const subscribe = useCallback(
    (refresh: () => void) => {
      const delay = expiresAt - Date.now();
      if (delay <= 0) return () => {};
      const timer = window.setTimeout(refresh, delay);
      return () => window.clearTimeout(timer);
    },
    [expiresAt],
  );
  const downloadable = useSyncExternalStore(
    subscribe,
    () => Date.now() < expiresAt,
    () => false,
  );

  if (!data) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-label text-muted-foreground">No export yet.</p>
        {action}
      </div>
    );
  }

  if (isActiveExportJob(data.status)) {
    return (
      <div className="flex flex-col gap-2" role="status" aria-live="polite">
        <div className="flex items-center justify-between gap-3 text-body-s">
          <span className="font-medium text-foreground tabular-nums">
            {data.status === "queued" ? "Waiting to start" : stageText(data)}
          </span>
          <span className="text-label text-muted-foreground">
            Started {dateTime.format(new Date(data.createdAt))}
          </span>
        </div>
        <SettingsMeter percent={progressPercent(data)} />
        <p className="text-label text-muted-foreground">
          You can leave this page. We will email you when the export is ready.
        </p>
      </div>
    );
  }

  if (data.status === "failed") {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="alert" className="text-body-s text-destructive-strong">
          {data.errorMessage ?? "The last export failed. Try again."}
        </p>
        {action}
      </div>
    );
  }

  const downloads = data.downloads ?? (data.downloadUrl ? [data] : []);
  const download = async (fileName?: string) => {
    const latest = await refresh();
    const url = latest?.jobId === data.jobId
      ? latest.downloads?.find((part) => part.fileName === fileName)?.downloadUrl
        ?? (latest.fileName === fileName ? latest.downloadUrl : undefined)
      : undefined;
    if (url) window.location.assign(url);
    else toast.error("This export is no longer available. Check the latest export.");
  };
  return (
    <div className="flex flex-col gap-3">
      {downloadable && downloads.length > 0 ? (
        <div className="flex flex-col gap-2">
          {downloads.length > 1 && (
            <p className="text-body-s font-medium">
              Download all {downloads.length} files for the complete export.
            </p>
          )}
          {downloads.map(({ fileName }) => (
            <div key={fileName} className="flex items-center justify-between gap-3">
              <p className="min-w-0 break-all text-body-s font-medium text-foreground">
                {fileName}
              </p>
              <Button
                variant="outline"
                className={SETTINGS_BUTTON_CLASS}
                aria-label={downloads.length > 1 ? `Download ${fileName}` : "Download"}
                onClick={() => download(fileName)}
              >
                <Icon icon={Download04Icon} aria-hidden />
                Download
              </Button>
            </div>
          ))}
          <p className="text-label text-muted-foreground">
            Export expires {dateTime.format(new Date(data.expiresAt))}
            {data.warnings > 0
              ? ` · ${data.warnings} ${data.warnings === 1 ? "item" : "items"} listed in export-notes.txt`
              : ""}
          </p>
        </div>
      ) : (
        <p className="text-label text-muted-foreground">
          The last export expired on {dateTime.format(new Date(data.expiresAt))}.
        </p>
      )}
      <div className="flex justify-end">{action}</div>
    </div>
  );
}

export function WorkspaceExportCard() {
  const query = useGetWorkspaceExport();
  const start = useStartWorkspaceExport();
  const active = !!query.data && isActiveExportJob(query.data.status);

  return (
    <SettingsCard>
      <SettingsCardHeader
        title="Export workspace"
        aside={<Icon icon={FolderZipIcon} size={16} aria-hidden />}
        className="px-4.5"
      />
      <div className="flex flex-col gap-3 px-4.5 py-4">
        <p className="text-label leading-4.25 text-muted-foreground">
          Download departments, projects and products as PDF and Excel, the
          audit log as CSV, and all original uploads. Large exports are split
          into separate ZIP files.
        </p>
        {query.isPending ? (
          <Skeleton className="h-9 motion-reduce:animate-none" />
        ) : query.isError ? (
          <>
            <p role="alert" className="text-body-s text-destructive-strong">
              {getErrorMessage(query.error, "Could not load the export status.")}
            </p>
            <Button variant="outline" className={cn(SETTINGS_BUTTON_CLASS, "self-end")} onClick={() => query.refetch()}>
              Try again
            </Button>
          </>
        ) : (
          <WorkspaceExportProgress
            data={query.data}
            refresh={async () => {
              const current = await query.refetch();
              return current.isSuccess ? current.data : null;
            }}
            action={
              <Button
                variant="outline"
                className={SETTINGS_BUTTON_CLASS}
                disabled={start.isPending || active}
                onClick={() =>
                  start.mutate(undefined, {
                    onSuccess: () => toast.success("Workspace export started"),
                    onError: (error) =>
                      toast.error(
                        getErrorMessage(error, "Could not start the export."),
                      ),
                  })
                }
              >
                {active ? "Exporting…" : query.data ? "Export again" : "Export workspace"}
              </Button>
            }
          />
        )}
      </div>
    </SettingsCard>
  );
}
