import type { WorkflowCompletionMode } from "@/types/workflow";

export type ProductStage = { id?: string; name: string; color: string };

export interface Workspace {
  _id?: string;
  workspaceName: string;
  companyName: string;
  companyId?: string;
  description: string;
  logo?: string;
  logoKey?: string;
  logoSizeBytes?: number;
  plan?: string;
  planName?: string;
  planId?: string;
  planStart?: string | null;
  planEnd?: string | null;
  cost?: number;
  adminIds?: string[];
  userIds?: string[];
  memberListIncludeInactive?: boolean;
  workflowPrefix?: string;
  defaultWorkflowCompletionMode?: WorkflowCompletionMode;
  supportReplayEnabled?: boolean;
  productStages?: ProductStage[];
  productStagesRevision?: number;
}
