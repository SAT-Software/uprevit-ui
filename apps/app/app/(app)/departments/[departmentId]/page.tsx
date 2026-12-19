"use client";

import { ErrorState } from "@/components/common/ErrorState";
import {
  MembersDialog,
  type User as MemberUser,
} from "@/components/common/MembersDialog";
import DialogArchiveEntity from "@/features/workspace/archive/DialogArchiveEntity";
import ActivityLogsSheet from "@/features/workspace/common/ActivityLogsSheet";
import {
  getAuditEntries,
  HERO_CHIP_CLASS,
  PRIMARY_CTA_CLASS,
  SECONDARY_ACTION_CLASS,
  WorkspaceAuditChip,
  WorkspaceManagerChip,
  WorkspaceMembersChip,
  WorkspaceSharePopover,
} from "@/features/workspace/common/WorkspaceListPrimitives";
import DepartmentPageProjectsTable from "@/features/workspace/departments/DepartmentPageProjectsTable";
import UpdateDepartmentDialog from "@/features/workspace/departments/UpdateDepartmentDialog";
import ProjectCreateDialog from "@/features/workspace/projects/ProjectCreateDialog";
import { useGetDepartmentById } from "@/hooks/department/useGetDepartmentById";
import type { AuditLog } from "@/types/audit-log";
import { isAdminProfile } from "@/utils/isAdmin";
import { getNextImageSrc } from "@/utils/isNextImageSrc";
import { pluralize } from "@/utils/pluralize";
import {
  ArchiveIcon,
  Blockchain03Icon,
  Copy01Icon,
  MoreHorizontalIcon,
  NewOfficeIcon,
  PlusSignIcon,
  ProfileIcon,
  PropertyEditIcon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@uprevit/ui/components/ui/dropdown-menu";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { cn } from "@uprevit/ui/lib/utils";
import Image from "next/image";
import { notFound, useParams } from "next/navigation";
import { useMemo, useState } from "react";
import { useAuth } from "react-oidc-context";
import { toast } from "sonner";

interface DepartmentUser extends MemberUser {
  profileAvatar?: string;
}

export default function DepartmentDetailPage() {
  const params = useParams<{ departmentId: string }>();
  const departmentId = params?.departmentId;
  const auth = useAuth();
  const isAdmin = isAdminProfile(auth.user?.profile);

  const [membersOpen, setMembersOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [logsOpen, setLogsOpen] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);

  const {
    data,
    isPending: isLoading,
    refetch,
  } = useGetDepartmentById(departmentId);

  const department = data?.department;

  const shareUrl = useMemo(() => {
    if (typeof window === "undefined") {
      return `/departments/${departmentId ?? ""}`;
    }
    return `${window.location.origin}/departments/${departmentId ?? ""}`;
  }, [departmentId]);

  if (!departmentId) return notFound();

  const departmentImageSrc = department
    ? getNextImageSrc(department.image)
    : undefined;
  const auditLogs = department
    ? ((department.auditLogs as AuditLog[]) ?? [])
    : [];
  const { createdLog, updatedLog } = getAuditEntries(auditLogs);

  const usersForDialog: DepartmentUser[] = (
    (department?.users as DepartmentUser[]) ?? []
  ).map((u) => ({
    _id: u._id,
    name: u.name,
    email: u.email,
    profileAvatar: u.profileAvatar,
    userType: u.userType,
    role: u.role,
  }));

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(departmentId);
      toast.success("Department ID copied");
    } catch {
      toast.error("Failed to copy department ID");
    }
  };

  const productCount =
    typeof department?.productCount === "number"
      ? department.productCount
      : undefined;

  return (
    <div className="flex min-w-0 flex-col">
      {isLoading ? (
        <>
          <DepartmentDetailHeaderSkeleton />
          <div className="px-5 pt-4 pb-5">
            <DepartmentPageProjectsTable departmentId={departmentId} />
          </div>
        </>
      ) : !department ? (
        <div className="flex flex-1 items-center justify-center p-5">
          <ErrorState
            variant="panel"
            icon={NewOfficeIcon}
            title="Failed to load department"
            onRetry={() => refetch()}
            className="min-h-64 w-full"
          />
        </div>
      ) : (
        <>
          <header className="relative flex shrink-0 flex-col gap-4 overflow-hidden border-b border-separator px-5 pt-5 pb-4 md:flex-row md:items-end md:justify-between md:gap-8">
            <div
              aria-hidden
              className="tile-dots pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_55%)]"
            />
            <div className="relative flex min-w-0 flex-1 flex-col gap-3">
              <div className="flex items-center gap-3.5">
                <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-[11px] border border-border bg-card shadow-[0_1px_2px_rgb(0_0_0/0.05)]">
                  {departmentImageSrc ? (
                    <Image
                      src={departmentImageSrc}
                      alt={`${department.department_name} cover image`}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <Icon
                      icon={NewOfficeIcon}
                      size={20}
                      strokeWidth={1.8}
                      className="text-fg-secondary"
                    />
                  )}
                </div>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <h1 className="truncate font-sans text-[30px] leading-[36px] font-medium tracking-[-0.03em] text-foreground">
                    {department.department_name}
                  </h1>
                  {department.department_description ? (
                    <p className="line-clamp-2 max-w-2xl text-[15px] leading-[22px] text-muted-foreground">
                      {department.department_description}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <WorkspaceMembersChip
                  users={usersForDialog}
                  entityType="department"
                  onOpenMembers={() => setMembersOpen(true)}
                />

                {department.manager ? (
                  <WorkspaceManagerChip
                    manager={department.manager}
                    entityName={department.department_name}
                    entityType="department"
                  />
                ) : null}

                {typeof productCount === "number" ? (
                  <span className={HERO_CHIP_CLASS}>
                    <Icon
                      icon={Blockchain03Icon}
                      size={13}
                      strokeWidth={2}
                      className="text-icon"
                    />
                    <span className="font-medium tabular-nums">
                      {pluralize(productCount, "product")}
                    </span>
                  </span>
                ) : null}

                <WorkspaceAuditChip
                  entityType="department"
                  createdLog={createdLog}
                  updatedLog={updatedLog}
                  isAdmin={isAdmin}
                  onOpenLogs={() => setLogsOpen(true)}
                />
              </div>
            </div>

            <div className="relative flex shrink-0 items-center gap-2">
              <WorkspaceSharePopover
                entityName={department.department_name}
                entityType="department"
                shareUrl={shareUrl}
                icon="link"
              />

              <DropdownMenu>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <DropdownMenuTrigger asChild>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        aria-label="Department actions"
                        className={cn(SECONDARY_ACTION_CLASS, "size-9 px-0")}
                      >
                        <Icon
                          icon={MoreHorizontalIcon}
                          size={16}
                          strokeWidth={2}
                          className="text-icon"
                        />
                      </Button>
                    </DropdownMenuTrigger>
                  </TooltipTrigger>
                  <TooltipContent>More actions</TooltipContent>
                </Tooltip>
                <DropdownMenuContent
                  align="end"
                  className="w-52 rounded-xl border border-border bg-popover p-1 shadow-lg"
                >
                  {isAdmin ? (
                    <>
                      <DropdownMenuItem
                        className="gap-2 rounded-md text-body-s"
                        onClick={() => setEditOpen(true)}
                      >
                        <Icon
                          icon={PropertyEditIcon}
                          size={14}
                          strokeWidth={2}
                          className="text-icon"
                        />
                        Edit department
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="gap-2 rounded-md text-body-s"
                        onClick={() => setLogsOpen(true)}
                      >
                        <Icon
                          icon={ProfileIcon}
                          size={14}
                          strokeWidth={2}
                          className="text-icon"
                        />
                        Activity logs
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="gap-2 rounded-md text-body-s"
                        onClick={handleCopyId}
                      >
                        <Icon
                          icon={Copy01Icon}
                          size={14}
                          strokeWidth={2}
                          className="text-icon"
                        />
                        Copy department ID
                      </DropdownMenuItem>
                      <DropdownMenuSeparator className="my-1 bg-separator" />
                      <DropdownMenuItem
                        variant="destructive"
                        className="gap-2 rounded-md text-body-s"
                        onClick={() => setArchiveOpen(true)}
                      >
                        <Icon icon={ArchiveIcon} size={14} strokeWidth={2} />
                        Archive department
                      </DropdownMenuItem>
                    </>
                  ) : (
                    <>
                      <DropdownMenuItem
                        className="gap-2 rounded-md text-body-s"
                        onClick={() => setMembersOpen(true)}
                      >
                        <Icon
                          icon={UserGroupIcon}
                          size={14}
                          strokeWidth={2}
                          className="text-icon"
                        />
                        View members
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="gap-2 rounded-md text-body-s"
                        onClick={handleCopyId}
                      >
                        <Icon
                          icon={Copy01Icon}
                          size={14}
                          strokeWidth={2}
                          className="text-icon"
                        />
                        Copy department ID
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>

              <ProjectCreateDialog
                defaultDepartmentId={departmentId}
                defaultDepartmentName={department.department_name}
                trigger={
                  <Button size="default" className={PRIMARY_CTA_CLASS}>
                    <Icon icon={PlusSignIcon} size={15} strokeWidth={2.25} />
                    New project
                  </Button>
                }
              />
            </div>
          </header>

          <div className="flex flex-1 flex-col px-5 pt-4 pb-5">
            <DepartmentPageProjectsTable
              departmentId={departmentId}
              departmentName={department.department_name}
            />
          </div>

          <MembersDialog
            open={membersOpen}
            onOpenChange={setMembersOpen}
            users={usersForDialog}
            titlePrefix={department.department_name}
          />

          {isAdmin && (
            <>
              <UpdateDepartmentDialog
                department={department}
                open={editOpen}
                onOpenChange={setEditOpen}
                hideTrigger
              />
              <ActivityLogsSheet
                scopeType="department"
                scopeId={departmentId}
                title="Department Logs"
                entityName={department.department_name}
                open={logsOpen}
                onOpenChange={setLogsOpen}
              />
              <DialogArchiveEntity
                id={departmentId}
                entityName={department.department_name}
                entityType="department"
                open={archiveOpen}
                onOpenChange={setArchiveOpen}
                hideTrigger
              />
            </>
          )}
        </>
      )}
    </div>
  );
}

function DepartmentDetailHeaderSkeleton() {
  return (
    <header className="relative flex flex-col gap-4 border-b border-separator px-5 pt-5 pb-4 md:flex-row md:items-end md:justify-between md:gap-8">
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3.5">
          <Skeleton className="size-12 shrink-0 rounded-[11px]" />
          <div className="space-y-2">
            <Skeleton className="h-7 w-44" />
            <Skeleton className="h-4 w-72" />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Skeleton className="h-7 w-28 rounded-sm" />
          <Skeleton className="h-7 w-36 rounded-sm" />
          <Skeleton className="h-7 w-28 rounded-sm" />
          <Skeleton className="h-7 w-32 rounded-sm" />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Skeleton className="h-9 w-20 rounded-md" />
        <Skeleton className="size-9 rounded-md" />
        <Skeleton className="h-9 w-32 rounded-md" />
      </div>
    </header>
  );
}
