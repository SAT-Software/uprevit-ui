import type { ProductStatus } from "./product";
import type { WorkspaceListPagination } from "./user";

export interface SourceFilesLinkedProduct {
  _id: string;
  product_name?: string;
  product_plan_number?: string;
  version?: number | string;
  status?: ProductStatus;
  completion_percentage?: number;
  project_name?: string;
  department_name?: string;
  project?: { _id?: string; project_name?: string } | { _id?: string; project_name?: string }[];
  department?: { _id?: string; department_name?: string } | { _id?: string; department_name?: string }[];
}

export interface SourceFilesFolder {
  _id: string;
  name: string;
  type: "file" | "folder";
  workspace_id: string;
  parent_id: string | null;
  parentId?: string | null;
  product_id?: string | null;
  linked_product?: SourceFilesLinkedProduct | null;
  product_plan_number?: string | null;
  description?: string | null;
  url?: string;
  key?: string;
  fileCount?: number;
  folderCount?: number;
  subfolderCount?: number;
  sizeBytes?: number;
  size?: number;
  created_at?: string;
  createdAt?: string;
  updated_at?: string;
  updatedAt?: string;
}

export type SourceFilesFoldersListResult = {
  folders: SourceFilesFolder[];
  pagination: WorkspaceListPagination;
};

export type SourceFilesFoldersApiResponse = {
  message?: string;
  result: SourceFilesFoldersListResult;
};

export type DeletedSourceFile = Pick<SourceFilesFolder, "_id" | "name" | "type"> & {
  deletedAt: string;
  expiresAt: string;
  deletedBy: string;
  folderName?: string | null;
  folderDeleted: boolean;
};

export type DeletedSourceFilesApiResponse = {
  result: {
    items: DeletedSourceFile[];
    pagination: WorkspaceListPagination;
  };
};
