"use client";

import { useEffect, useRef } from "react";
import {
  ExportJobResource,
  useDownloadExportJob,
  useGetExportJobs,
} from "@/hooks/exports/useExportJobs";
import { ExportJobFormat, ExportJobStatus, ExportJobSummary } from "@/types/export-job";
import { toast } from "sonner";
import { useWorkspaceAccess } from "@/hooks/user/useWorkspaceAccess";

const TERMINAL_EXPORT_JOB_STATUSES: ExportJobStatus[] = ["completed", "failed"];

const FORMAT_LABELS: Record<ExportJobFormat, string> = {
  pdf: "PDF",
  excel: "Excel",
  csv: "CSV",
};

const TARGET_LABELS: Record<string, string> = {
  product: "Product",
  product_specifications: "Specifications",
  operational_parameters: "Operational parameters",
  report: "Report",
  audit_log: "Audit log",
};

function formatReadyMessage(job: ExportJobSummary, resource: ExportJobResource): string {
  const format = FORMAT_LABELS[job.format] ?? job.format.toUpperCase();
  const target =
    TARGET_LABELS[job.target] ??
    (resource === "reports"
      ? "Report"
      : resource === "audit-logs"
        ? "Audit log"
        : "Product");
  return `${target} ${format} export is ready.`;
}

export function ExportJobNotifier({
  resource,
  enabled = true,
}: {
  resource: ExportJobResource;
  enabled?: boolean;
}) {
  const { data } = useGetExportJobs(resource, {}, { enabled });
  const { mutate: requestDownload } = useDownloadExportJob(resource);
  const { canDownload } = useWorkspaceAccess();

  const mountedAtRef = useRef<number | null>(null);
  const previousStatusesRef = useRef<Record<string, ExportJobStatus>>({});

  useEffect(() => {
    mountedAtRef.current = Date.now();
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const jobs = data?.result?.jobs;
    if (!jobs?.length) return;

    for (const job of jobs) {
      const previousStatus = previousStatusesRef.current[job.jobId];
      const mountedAt = mountedAtRef.current;
      const finishedAfterMount =
        !previousStatus &&
        mountedAt !== null &&
        TERMINAL_EXPORT_JOB_STATUSES.includes(job.status) &&
        Date.parse(job.updatedAt) >= mountedAt;

      if (
        !finishedAfterMount &&
        (!previousStatus || previousStatus === job.status)
      ) {
        continue;
      }

      if (job.status === "completed") {
        toast.success(formatReadyMessage(job, resource), canDownload ? {
          action: {
            label: "Download",
            onClick: () => {
              requestDownload(
                { jobId: job.jobId },
                {
                  onSuccess: (response) => {
                    const link = document.createElement("a");
                    link.href = response.result.downloadUrl;
                    link.download =
                      response.result.fileName || `export-${response.result.jobId}`;
                    document.body.appendChild(link);
                    link.click();
                    link.remove();
                  },
                  onError: (error) => {
                    toast.error(
                      error instanceof Error
                        ? error.message
                        : "Failed to download export",
                    );
                  },
                },
              );
            },
          },
        } : undefined);
      }

      if (job.status === "failed") {
        toast.error(job.errorMessage || "Export failed.");
      }
    }

    previousStatusesRef.current = {
      ...previousStatusesRef.current,
      ...Object.fromEntries(jobs.map((job) => [job.jobId, job.status])),
    };
  }, [data, enabled, canDownload, requestDownload, resource]);

  return null;
}
