import { AuditLog } from "./audit-log";

export interface Department {
  _id?: string;
  department_name: string;
  department_description: string;
  image?: string;
  imageKey?: string;
  imageSizeBytes?: number;
  manager?: string;
  admin_id: string;
  workspace_id: string;
  users?: string[];
  isArchived?: boolean | null;
  auditLogs?: AuditLog[];
}

export interface DepartmentUser {
  _id: string;
  name: string;
  email: string;
  profileAvatar?: string;
}

export interface DepartmentsProps {
  _id: string;
  image?: string;
  department_name: string;
  department_description: string;
  date?: string;
  manager?: string;
  users?: DepartmentUser[];
  members?: { name: string; src: string }[];
  membersCount?: number;
  auditLogs?: { actionAt: string; action: string }[];
}
