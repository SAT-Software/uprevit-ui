"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import {
  CreditCardIcon,
  DashboardSquare01Icon,
  Invoice01Icon,
  Logout01Icon,
  NewOfficeIcon,
  TimelineEventIcon,
  Timer01Icon,
  UserShield01Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import {
  Avatar,
  AvatarFallback,
} from "@uprevit/ui/components/ui/avatar";
import { Button } from "@uprevit/ui/components/ui/button";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@uprevit/ui/components/ui/table";
import { Tabs, TabsContent, TabsList } from "@uprevit/ui/components/ui/tabs";
import { cn } from "@uprevit/ui/lib/utils";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { PlatformAdminGuard } from "@/components/common/PlatformAdminGuard";
import {
  PLATFORM_HEADER_TABS_LIST_CLASS,
  PLATFORM_TABLE_CELL_CLASS,
  PLATFORM_TABLE_HEAD_CLASS,
  PLATFORM_TABLE_HEADER_CLASS,
  PLATFORM_TABLE_ROW_CLASS,
  PlatformAdminPageHeader,
  PlatformAdminTab,
  PlatformBillingChip,
  PlatformLogsButton,
  PlatformPanelTitle,
  PlatformStatGridSkeleton,
} from "@/features/platform-admin/PlatformAdminPrimitives";
import {
  PlatformBillingChargebeeTab,
  PlatformBillingOverviewSection,
  PlatformBillingUsageSection,
} from "@/features/platform-admin/PlatformBillingSection";
import { PlatformOffboardingSection } from "@/features/platform-admin/PlatformOffboardingSection";
import { WorkspaceAdminInviteDialog } from "@/features/platform-admin/WorkspaceAdminInviteDialog";
import { WorkspaceStatsRow } from "@/features/platform-admin/WorkspaceStatsRow";
import {
  SECONDARY_ACTION_CLASS,
  WORKSPACE_PANEL_CLASS,
  WorkspaceTableSearchInput,
} from "@/features/workspace/common/WorkspaceListPrimitives";
import {
  SettingsChip,
  SettingsDotChip,
  getInitials,
} from "@/features/workspace/settings/SettingsPrimitives";
import { useGetPlatformWorkspaceDetail } from "@/hooks/platform-admin/useGetPlatformWorkspaceDetail";
import type { PlatformWorkspaceAdmin } from "@/types/platform-admin";

const WORKSPACE_TABS = ["overview", "usage", "chargebee", "admins", "offboarding"] as const;
type WorkspaceTab = (typeof WORKSPACE_TABS)[number];

function isWorkspaceTab(value: string | null): value is WorkspaceTab {
  return value !== null && (WORKSPACE_TABS as readonly string[]).includes(value);
}

function WorkspaceAdminsTab({ admins }: { admins: PlatformWorkspaceAdmin[] }) {
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const filtered = useMemo(
    () =>
      admins.filter((admin) =>
        `${admin.name} ${admin.email}`.toLowerCase().includes(query),
      ),
    [admins, query],
  );

  return (
    <section className={cn(WORKSPACE_PANEL_CLASS, "flex flex-col")}>
      <div className="flex min-h-12 flex-wrap items-center justify-between gap-2 py-2 pr-3 pl-4">
        <PlatformPanelTitle title="Organization admins" count={admins.length} />
        <WorkspaceTableSearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search organization admins…"
          matchCount={query ? filtered.length : undefined}
        />
      </div>
      <div className="w-full overflow-x-auto">
        <Table className="w-full min-w-[720px] table-fixed">
          <TableHeader className={PLATFORM_TABLE_HEADER_CLASS}>
            <TableRow className="border-b-0 hover:bg-transparent">
              <TableHead className={PLATFORM_TABLE_HEAD_CLASS}>Name</TableHead>
              <TableHead className={PLATFORM_TABLE_HEAD_CLASS}>Email</TableHead>
              <TableHead className={cn(PLATFORM_TABLE_HEAD_CLASS, "w-[180px]")}>Access role</TableHead>
              <TableHead className={cn(PLATFORM_TABLE_HEAD_CLASS, "w-[140px]")}>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length ? (
              filtered.map((admin) => (
                <TableRow key={admin.id} className={PLATFORM_TABLE_ROW_CLASS}>
                  <TableCell className={PLATFORM_TABLE_CELL_CLASS}>
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Avatar className="size-[30px] shrink-0 border border-stroke-primary dark:border-edge-2">
                        <AvatarFallback className="bg-muted text-caption font-medium text-foreground dark:bg-surface-3">
                          {getInitials(admin.name || admin.email)}
                        </AvatarFallback>
                      </Avatar>
                      <span title={admin.name || undefined} className="truncate text-body-s leading-4 font-medium text-foreground">
                        {admin.name || "—"}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className={PLATFORM_TABLE_CELL_CLASS}>
                    <span title={admin.email} className="block truncate text-body-s leading-4 text-fg-secondary">
                      {admin.email}
                    </span>
                  </TableCell>
                  <TableCell className={PLATFORM_TABLE_CELL_CLASS}>
                    <SettingsChip className="capitalize">{admin.userType ?? "admin"}</SettingsChip>
                  </TableCell>
                  <TableCell className={PLATFORM_TABLE_CELL_CLASS}>
                    <SettingsDotChip tone={admin.status === "active" ? "success" : admin.status === "invited" ? "warning" : "neutral"}>
                      {admin.status}
                    </SettingsDotChip>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={4} className="p-0">
                  <EmptyState
                    embedded
                    icon={UserShield01Icon}
                    title={query ? "No matching admins" : "No organization admins yet"}
                    description={query ? "Try a different search" : "Use Invite admin to add one"}
                  />
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}

export default function PlatformAdminWorkspaceDetailPage() {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const { data, isPending, refetch } = useGetPlatformWorkspaceDetail(workspaceId);

  const tabParam = searchParams.get("tab");
  const activeTab: WorkspaceTab = isWorkspaceTab(tabParam) ? tabParam : "overview";
  const [pendingTab, setPendingTab] = useState<string | null>(null);
  const [syncedActiveTab, setSyncedActiveTab] = useState(activeTab);

  if (activeTab !== syncedActiveTab) {
    setSyncedActiveTab(activeTab);
    setPendingTab(null);
  }

  const handleTabChange = (value: string) => {
    const nextTab = isWorkspaceTab(value) ? value : "overview";
    const nextParams = new URLSearchParams(searchParams.toString());
    setPendingTab(nextTab);
    nextParams.set("tab", nextTab);
    router.replace(`${pathname}?${nextParams.toString()}`);
  };

  const base = `/platform-admin/workspaces/${workspaceId}`;
  const workspace = data?.workspace;

  return (
    <PlatformAdminGuard>
      <Tabs
        value={pendingTab ?? activeTab}
        onValueChange={handleTabChange}
        className="flex min-h-0 flex-1 flex-col gap-0 overflow-hidden"
      >
        <PlatformAdminPageHeader
          title={isPending ? <Skeleton className="h-[34px] w-56 rounded-md" /> : (workspace?.workspaceName ?? "Workspace")}
          badge={
            data ? <PlatformBillingChip status={data.billing.status} pastDue={data.billing.pastDue} /> : null
          }
          description={
            isPending ? (
              <Skeleton className="h-[19px] w-72 max-w-full rounded" />
            ) : workspace ? (
              <>
                {workspace.companyName} · Workspace ID{" "}
                <span className="text-label tabular-nums">{workspace.id}</span>
              </>
            ) : null
          }
          actions={
            isPending ? (
              <>
                <Skeleton className="h-9 w-20 rounded-md" />
                <Skeleton className="h-9 w-28 rounded-md" />
                <Skeleton className="h-9 w-24 rounded-md" />
                <Skeleton className="h-9 w-32 rounded-md" />
              </>
            ) : data ? (
              <>
                <PlatformLogsButton workspaceId={workspaceId} />
                <Button asChild variant="outline" className={cn(SECONDARY_ACTION_CLASS, "gap-1.5")}>
                  <Link href={`${base}/usage-events`}>
                    <Icon icon={TimelineEventIcon} size={14} strokeWidth={1.8} className="text-icon" />
                    Usage events
                  </Link>
                </Button>
                <Button asChild variant="outline" className={cn(SECONDARY_ACTION_CLASS, "gap-1.5")}>
                  <Link href={`${base}/invoices`}>
                    <Icon icon={Invoice01Icon} size={14} strokeWidth={1.8} className="text-icon" />
                    Invoices
                  </Link>
                </Button>
                <WorkspaceAdminInviteDialog workspaceId={workspaceId} />
              </>
            ) : null
          }
        >
          {isPending ? (
            <div className="flex h-[42px] items-center gap-5">
              <Skeleton className="h-4 w-20 rounded" />
              <Skeleton className="h-4 w-16 rounded" />
              <Skeleton className="h-4 w-24 rounded" />
              <Skeleton className="h-4 w-20 rounded" />
            </div>
          ) : data ? (
            <TabsList variant="line" className={PLATFORM_HEADER_TABS_LIST_CLASS}>
              <PlatformAdminTab value="overview" label="Overview" icon={DashboardSquare01Icon} />
              <PlatformAdminTab value="usage" label="Usage" icon={Timer01Icon} />
              <PlatformAdminTab value="chargebee" label="Chargebee" icon={CreditCardIcon} />
              <PlatformAdminTab value="admins" label="Admins" icon={UserShield01Icon} count={data.admins.length} />
              <PlatformAdminTab value="offboarding" label="Offboarding" icon={Logout01Icon} />
            </TabsList>
          ) : null}
        </PlatformAdminPageHeader>

        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          {isPending ? (
            <div className="flex flex-col gap-5">
              <PlatformStatGridSkeleton count={4} />
              <div className="flex flex-col gap-5 lg:flex-row">
                <Skeleton className="h-[372px] flex-1 rounded-xl" />
                <Skeleton className="h-[372px] rounded-xl lg:w-[420px]" />
              </div>
            </div>
          ) : !data && activeTab === "offboarding" ? (
            <PlatformOffboardingSection key={workspaceId} workspaceId={workspaceId} />
          ) : !data ? (
            <ErrorState
              variant="panel"
              icon={NewOfficeIcon}
              title="Failed to load workspace details"
              onRetry={() => refetch()}
              className="min-h-48"
            />
          ) : (
            <>
              <TabsContent value="overview" className="mt-0">
                <div className="flex flex-col gap-5">
                  <WorkspaceStatsRow detail={data} />
                  <PlatformBillingOverviewSection workspaceId={workspaceId} billingStatus={data.billing.status} />
                </div>
              </TabsContent>
              <TabsContent value="offboarding" className="mt-0">
                <PlatformOffboardingSection key={workspaceId} workspaceId={workspaceId} />
              </TabsContent>
              <TabsContent value="usage" className="mt-0">
                <PlatformBillingUsageSection workspaceId={workspaceId} billingStatus={data.billing.status} />
              </TabsContent>
              <TabsContent value="chargebee" className="mt-0">
                <PlatformBillingChargebeeTab workspaceId={workspaceId} billingStatus={data.billing.status} />
              </TabsContent>
              <TabsContent value="admins" className="mt-0">
                <WorkspaceAdminsTab admins={data.admins} />
              </TabsContent>
            </>
          )}
        </div>
      </Tabs>
    </PlatformAdminGuard>
  );
}
