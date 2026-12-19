export type ExportJobFormat = "pdf" | "excel" | "csv";

export type ExportJobStatus = "queued" | "processing" | "completed" | "failed";

export type WorkspaceExportStage =
  | "departments"
  | "projects"
  | "products"
  | "audit_log"
  | "uploads"
  | "archive";

export interface WorkspaceExport {
  jobId: string;
  status: ExportJobStatus;
  stage: WorkspaceExportStage;
  processed: number;
  total: number;
  productsTotal: number;
  requestedBy: "workspace_admin" | "platform_admin";
  createdAt: string;
  completedAt?: string;
  expiresAt: string;
  fileName?: string;
  warnings: number;
  downloadUrl?: string;
  downloads?: Array<{ fileName: string; downloadUrl: string }>;
  errorMessage?: string;
}

export type ExportJobTarget =
  | "product"
  | "product_specifications"
  | "operational_parameters"
  | "report"
  | "audit_log";

export interface ExportJobSummary {
  jobId: string;
  target: ExportJobTarget;
  targetId?: string;
  workspaceId: string;
  format: ExportJobFormat;
  status: ExportJobStatus;
  attempts: number;
  fileName?: string;
  contentType?: string;
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
  startedAt?: string;
  completedAt?: string;
  failedAt?: string;
  expiresAt: string;
  downloadUrl?: string;
}

export interface ExportJobPagination {
  page: number;
  limit: number;
  totalCount: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ExportEnqueueResponse {
  message: string;
  result: {
    jobId: string;
    status: ExportJobStatus;
  };
}

export interface GetExportJobsResponse {
  message: string;
  result: {
    jobs: ExportJobSummary[];
    hasActiveJobs?: boolean;
    activeJobsCount?: number;
    pagination: ExportJobPagination;
  };
}

export interface GetExportJobResponse {
  message: string;
  result: ExportJobSummary;
}

export interface DownloadExportJobResponse {
  message: string;
  result: {
    jobId: string;
    downloadUrl: string;
    fileName?: string;
    contentType?: string;
    expiresAt: string;
  };
}
