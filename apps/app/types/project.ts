import { AuditLog } from "./audit-log";

export interface Project {
  _id?: string;
  project_name: string;
  project_number: string;
  project_description: string;
  image?: string;
  imageKey?: string;
  imageSizeBytes?: number;
  project_manager: string;
  department_id: string;
  admin_id: string;
  workspace_id: string;
  users?: string[];
  isArchived?: boolean | null;
  auditLogs?: AuditLog[];
}

export interface ProjectUser {
  _id: string;
  name: string;
  email: string;
  profileAvatar?: string;
}

export interface ProjectProps {
  _id: string;
  image?: string;
  project_name: string;
  project_description: string;
  date?: string;
  project_manager?: string;
  users?: ProjectUser[];
  members?: { name: string; src: string }[];
  membersCount?: number;
  auditLogs?: { actionAt: string; action: string }[];
}
