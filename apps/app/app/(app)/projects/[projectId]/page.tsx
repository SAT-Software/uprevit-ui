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
  HOVER_CARD_FOOTER_LINK_CLASS,
  PRIMARY_CTA_CLASS,
  SECONDARY_ACTION_CLASS,
  WorkspaceAuditChip,
  WorkspaceManagerChip,
  WorkspaceMembersChip,
  WorkspaceSharePopover,
} from "@/features/workspace/common/WorkspaceListPrimitives";
import CreateProductDialog from "@/features/workspace/products/CreateProductDialog";
import ProjectPageProductsTable from "@/features/workspace/projects/ProjectPageProductsTable";
import UpdateProjectDialog from "@/features/workspace/projects/UpdateProjectDialog";
import { useGetDepartmentById } from "@/hooks/department/useGetDepartmentById";
import { useGetProjectById } from "@/hooks/project/useGetProjectById";
import type { AuditLog } from "@/types/audit-log";
import { isAdminProfile } from "@/utils/isAdmin";
import { getNextImageSrc } from "@/utils/isNextImageSrc";
import {
  ArchiveIcon,
  ArrowRight02Icon,
  KanbanIcon,
  Link01Icon,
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
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@uprevit/ui/components/ui/hover-card";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { cn } from "@uprevit/ui/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { useMemo, useState } from "react";
import { useAuth } from "react-oidc-context";
import { toast } from "sonner";

interface ProjectUser extends MemberUser {
  profileAvatar?: string;
}

export default function ProjectDetailPage() {
  const params = useParams<{ projectId: string }>();
  const projectId = params?.projectId;
  const auth = useAuth();
  const isAdmin = isAdminProfile(auth.user?.profile);

  const [membersOpen, setMembersOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [logsOpen, setLogsOpen] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);

  const { data, isPending: isLoading, refetch } = useGetProjectById(projectId);
  const project = data?.project;

  const { data: departmentData } = useGetDepartmentById(
    project?.department_id ?? "",
  );
  const department = departmentData?.department;

  const shareUrl = useMemo(() => {
    if (typeof window === "undefined") {
      return `/projects/${projectId ?? ""}`;
    }
    return `${window.location.origin}/projects/${projectId ?? ""}`;
  }, [projectId]);

  if (!projectId) return notFound();

  const projectImageSrc = project ? getNextImageSrc(project.image) : undefined;
  const auditLogs = project ? ((project.auditLogs as AuditLog[]) ?? []) : [];
  const { createdLog, updatedLog } = getAuditEntries(auditLogs);

  const usersForDialog: ProjectUser[] = (
    (project?.users as ProjectUser[]) ?? []
  ).map((u) => ({
    _id: u._id,
    name: u.name,
    email: u.email,
    profileAvatar: u.profileAvatar,
    userType: u.userType,
    role: u.role,
  }));

  const departmentName =
    department?.department_name ?? project?.department?.department_name;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success("Project link copied");
    } catch {
      toast.error("Failed to copy project link");
    }
  };

  return (
    <div className="flex min-w-0 flex-col">
      {isLoading ? (
        <>
          <ProjectDetailHeaderSkeleton />
          <div className="px-5 pt-4 pb-5">
            <ProjectPageProductsTable projectId={projectId} />
          </div>
        </>
      ) : !project ? (
        <div className="flex flex-1 items-center justify-center p-5">
          <ErrorState
            variant="panel"
            icon={KanbanIcon}
            title="Failed to load project"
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
                <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-card shadow-[0_1px_2px_rgb(0_0_0/0.05)]">
                  {projectImageSrc ? (
                    <Image
                      src={projectImageSrc}
                      alt={`${project.project_name} cover image`}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <Icon
                      icon={KanbanIcon}
                      size={20}
                      strokeWidth={1.75}
                      className="text-foreground"
                    />
                  )}
                </div>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <h1 className="truncate font-sans text-[30px] leading-[36px] font-medium tracking-[-0.03em] text-foreground">
                    {project.project_name}
                  </h1>
                  {project.project_description ? (
                    <p className="line-clamp-2 max-w-2xl text-[15px] leading-[22px] text-muted-foreground">
                      {project.project_description}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {project.project_number ? (
                  <span
                    className={cn(
                      HERO_CHIP_CLASS,
                      "font-mono text-label text-fg-secondary tabular-nums",
                    )}
                  >
                    {project.project_number}
                  </span>
                ) : null}

                {departmentName && project.department_id ? (
                  <HoverCard openDelay={200} closeDelay={100}>
                    <HoverCardTrigger asChild>
                      <Link
                        href={`/departments/${project.department_id}`}
                        className={cn(
                          HERO_CHIP_CLASS,
                          "hover:bg-surface-hover",
                        )}
                      >
                        <Icon
                          icon={NewOfficeIcon}
                          size={13}
                          strokeWidth={1.8}
                          className="text-icon"
                        />
                        <span className="font-medium text-foreground">
                          {departmentName}
                        </span>
                      </Link>
                    </HoverCardTrigger>
                    <HoverCardContent
                      align="start"
                      sideOffset={8}
                      className="w-[260px] overflow-hidden p-0"
                    >
                      <div className="flex items-center justify-between gap-2 border-b border-separator px-3.5 py-2.5">
                        <span className="truncate text-body-s leading-4 font-medium text-foreground">
                          {departmentName}
                        </span>
                        <span className="shrink-0 text-caption leading-4 text-muted-foreground">
                          Department
                        </span>
                      </div>
                      {department?.department_description ? (
                        <div className="px-3.5 py-2.5">
                          <p className="line-clamp-2 text-label leading-4 text-muted-foreground">
                            {department.department_description}
                          </p>
                        </div>
                      ) : null}
                      <div className="border-t border-separator px-3.5 py-2">
                        <Link
                          href={`/departments/${project.department_id}`}
                          className={HOVER_CARD_FOOTER_LINK_CLASS}
                        >
                          <span>Open department</span>
                          <Icon
                            icon={ArrowRight02Icon}
                            size={12}
                            strokeWidth={2}
                            className="transition-transform duration-150 ease-out group-hover/link:translate-x-0.5"
                          />
                        </Link>
                      </div>
                    </HoverCardContent>
                  </HoverCard>
                ) : null}

                <WorkspaceMembersChip
                  users={usersForDialog}
                  entityType="project"
                  onOpenMembers={() => setMembersOpen(true)}
                />

                {project.project_manager ? (
                  <WorkspaceManagerChip
                    manager={project.project_manager}
                    entityName={project.project_name}
                    entityType="project"
                  />
                ) : null}

                <WorkspaceAuditChip
                  entityType="project"
                  createdLog={createdLog}
                  updatedLog={updatedLog}
                  isAdmin={isAdmin}
                  onOpenLogs={() => setLogsOpen(true)}
                />
              </div>
            </div>

            <div className="relative flex shrink-0 items-center gap-2">
              <WorkspaceSharePopover
                entityName={project.project_name}
                entityType="project"
                shareUrl={shareUrl}
                icon="share"
              />

              <DropdownMenu>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <DropdownMenuTrigger asChild>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        aria-label="Project actions"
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
                        Edit project
                      </DropdownMenuItem>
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
                        onClick={handleCopyLink}
                      >
                        <Icon
                          icon={Link01Icon}
                          size={14}
                          strokeWidth={2}
                          className="text-icon"
                        />
                        Copy link
                      </DropdownMenuItem>
                      <DropdownMenuSeparator className="my-1 bg-separator" />
                      <DropdownMenuItem
                        variant="destructive"
                        className="gap-2 rounded-md text-body-s"
                        onClick={() => setArchiveOpen(true)}
                      >
                        <Icon icon={ArchiveIcon} size={14} strokeWidth={2} />
                        Archive project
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
                        onClick={handleCopyLink}
                      >
                        <Icon
                          icon={Link01Icon}
                          size={14}
                          strokeWidth={2}
                          className="text-icon"
                        />
                        Copy link
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>

              <CreateProductDialog
                defaultDepartmentId={project.department_id}
                defaultDepartmentName={departmentName}
                defaultProjectId={projectId}
                defaultProjectName={project.project_name}
                trigger={
                  <Button size="default" className={PRIMARY_CTA_CLASS}>
                    <Icon icon={PlusSignIcon} size={15} strokeWidth={2.25} />
                    New product
                  </Button>
                }
              />
            </div>
          </header>

          <div className="flex flex-1 flex-col px-5 pt-4 pb-5">
            <ProjectPageProductsTable
              projectId={projectId}
              projectName={project.project_name}
              departmentId={project.department_id}
              departmentName={departmentName}
            />
          </div>

          <MembersDialog
            open={membersOpen}
            onOpenChange={setMembersOpen}
            users={usersForDialog}
            titlePrefix={project.project_name}
          />

          {isAdmin && (
            <>
              <UpdateProjectDialog
                project={project}
                open={editOpen}
                onOpenChange={setEditOpen}
                hideTrigger
              />
              <ActivityLogsSheet
                scopeType="project"
                scopeId={projectId}
                title="Project Logs"
                entityName={project.project_name}
                open={logsOpen}
                onOpenChange={setLogsOpen}
              />
              <DialogArchiveEntity
                id={projectId}
                entityName={project.project_name}
                entityType="project"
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

function ProjectDetailHeaderSkeleton() {
  return (
    <header className="relative flex flex-col gap-4 border-b border-separator px-5 pt-5 pb-4 md:flex-row md:items-end md:justify-between md:gap-8">
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3.5">
          <Skeleton className="size-12 shrink-0 rounded-xl" />
          <div className="space-y-2">
            <Skeleton className="h-7 w-56" />
            <Skeleton className="h-4 w-72" />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Skeleton className="h-7 w-20 rounded-sm" />
          <Skeleton className="h-7 w-28 rounded-sm" />
          <Skeleton className="h-7 w-28 rounded-sm" />
          <Skeleton className="h-7 w-36 rounded-sm" />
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
