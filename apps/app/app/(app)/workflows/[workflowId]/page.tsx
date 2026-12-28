"use client";

import { useState } from "react";
import { useAuth } from "react-oidc-context";
import {
  notFound,
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import {
  Blockchain03Icon,
  BubbleChatIcon,
  CancelCircleIcon,
  CheckmarkBadge01Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  DashboardSquare01Icon,
  Delete02Icon,
  SentIcon,
  WorkflowIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@uprevit/ui/components/ui/tabs";
import { cn } from "@uprevit/ui/lib/utils";
import { ErrorState } from "@/components/common/ErrorState";
import { WORKSPACE_PANEL_CLASS } from "@/features/workspace/common/WorkspaceListPrimitives";
import {
  PRODUCT_TABS_TRIGGER_CLASS,
  ProductTabLabel,
} from "@/features/workspace/products/product/ProductTabPrimitives";
import { CancelWorkflowDialog } from "@/features/workspace/workflows/CancelWorkflowDialog";
import { CompleteWorkflowDialog } from "@/features/workspace/workflows/CompleteWorkflowDialog";
import { DeleteWorkflowDialog } from "@/features/workspace/workflows/DeleteWorkflowDialog";
import { SendReminderDialog } from "@/features/workspace/workflows/SendReminderDialog";
import { WorkflowApprovalsTab } from "@/features/workspace/workflows/WorkflowApprovalsTab";
import { WorkflowDiscussionTab } from "@/features/workspace/workflows/WorkflowDiscussionTab";
import { WorkflowHistoryTab } from "@/features/workspace/workflows/WorkflowHistoryTab";
import { WorkflowProductsTab } from "@/features/workspace/workflows/WorkflowProductsTab";
import { WorkflowStatusBadge } from "@/features/workspace/workflows/WorkflowStatusBadge";
import { WorkflowSummaryTab } from "@/features/workspace/workflows/WorkflowSummaryTab";
import { useWorkflow } from "@/hooks/workflow/useWorkflows";
import { ApiError } from "@/lib/api-error";

const WORKFLOW_TABS = [
  "summary",
  "products",
  "approvals",
  "discussion",
  "history",
] as const;
export type WorkflowTab = (typeof WORKFLOW_TABS)[number];

const WORKFLOW_TAB_TRIGGER_CLASS = cn(
  PRODUCT_TABS_TRIGGER_CLASS,
  "h-full gap-1.5 group-data-[variant=line]/tabs-list:h-full group-data-[variant=line]/tabs-list:pb-0",
);

const TAB_COUNT_PILL_CLASS =
  "inline-flex h-[17px] min-w-[17px] items-center justify-center rounded-sm bg-muted px-1 font-ui text-[10.5px] leading-none font-medium text-muted-foreground tabular-nums";

function WorkflowDetailSkeleton() {
  return (
    <div className="flex min-w-0 flex-col">
      <div className="flex flex-col">
        <div className="relative flex flex-col gap-3 overflow-hidden border-b border-separator px-5 pt-[18px] pb-4">
          <div
            aria-hidden
            className="tile-dots pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_55%)]"
          />
          <div className="relative flex items-start justify-between gap-6">
            <div className="space-y-2">
              <Skeleton className="h-8 w-72" />
              <Skeleton className="h-4 w-96 max-w-full" />
            </div>
            <div className="flex items-center gap-2">
              <Skeleton className="h-8 w-32 rounded-md" />
              <Skeleton className="h-8 w-32 rounded-md" />
            </div>
          </div>
          <div className="relative flex items-center gap-2">
            <Skeleton className="h-[22px] w-28 rounded-sm" />
            <Skeleton className="h-[22px] w-20 rounded-sm" />
          </div>
        </div>
        <div className="flex h-[44px] shrink-0 items-center gap-[22px] border-b border-separator bg-background px-5">
          {Array.from({ length: 5 }).map((_, idx) => (
            <Skeleton key={idx} className="h-4 w-20" />
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-4 p-5">
        <Skeleton className="h-20 w-full rounded-xl" />
        <Skeleton className="h-56 w-full rounded-xl" />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Skeleton className="h-60 w-full rounded-xl" />
          <Skeleton className="h-60 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}

function WorkflowDetail() {
  const params = useParams<{ workflowId: string }>();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [completeOpen, setCompleteOpen] = useState(false);
  const [reminderOpen, setReminderOpen] = useState(false);
  const [reminderKey, setReminderKey] = useState(0);
  const auth = useAuth();
  const { data, isPending, error, refetch } = useWorkflow(params.workflowId);
  const workflow = data?.workflow;
  const openRequests =
    workflow?.assignments.reduce(
      (count, assignment) => count + (assignment.openChangeRequestCount ?? 0),
      0,
    ) ?? 0;

  const tabParam = searchParams.get("tab");
  const activeTab: WorkflowTab = WORKFLOW_TABS.includes(tabParam as WorkflowTab)
    ? (tabParam as WorkflowTab)
    : "summary";

  const handleTabChange = (value: string) => {
    router.replace(
      value === "summary" ? pathname : `${pathname}?tab=${value}`,
    );
  };

  if (isPending) {
    return <WorkflowDetailSkeleton />;
  }

  if (!workflow) {
    if (error instanceof ApiError && error.status === 404) notFound();
    return (
      <div className="p-5">
        <div className={WORKSPACE_PANEL_CLASS}>
          <ErrorState
            variant="panel"
            embedded
            icon={WorkflowIcon}
            title="Failed to load workflow"
            description={error?.message}
            onRetry={() => refetch()}
            className="min-h-72"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-w-0 flex-col">
      <Tabs
        value={activeTab}
        onValueChange={handleTabChange}
        className="flex min-w-0 flex-col gap-0"
      >
        <header className="relative flex shrink-0 flex-col overflow-hidden border-b border-separator px-5 pt-[18px] pb-4">
          <div
            aria-hidden
            className="tile-dots pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_55%)]"
          />

          <div className="relative flex flex-col gap-3">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between md:gap-6">
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <h1 className="font-sans text-[26px] leading-8 font-medium tracking-heading text-foreground">
                  {workflow.name}
                </h1>
                {workflow.description ? (
                  <p className="line-clamp-2 text-[13.5px] leading-5 text-muted-foreground">
                    {workflow.description}
                  </p>
                ) : null}
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2 pt-0.5">
                {workflow.canEdit ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setDeleteOpen(true)}
                    className="h-8 gap-1.5 rounded-md border-stroke-strong bg-card px-3 text-body-s font-medium text-destructive shadow-[0_1px_2px_rgb(0_0_0/0.05)] hover:border-destructive/30 hover:bg-destructive-soft hover:text-destructive dark:border-edge-3 dark:bg-surface-2"
                  >
                    <Icon icon={Delete02Icon} size={14} strokeWidth={1.75} />
                    Delete draft
                  </Button>
                ) : (
                  <>
                    {workflow.canSendReminder ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setReminderKey((key) => key + 1);
                          setReminderOpen(true);
                        }}
                        className="h-8 gap-1.5 rounded-md border-stroke-strong bg-card px-3 text-body-s font-medium text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.05)] hover:bg-surface-hover dark:border-edge-3 dark:bg-surface-2 dark:hover:bg-surface-4"
                      >
                        <Icon
                          icon={SentIcon}
                          size={14}
                          strokeWidth={1.75}
                          className="text-fg-secondary"
                        />
                        Send reminder
                      </Button>
                    ) : null}
                    {workflow.canCancel ? (
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => setCancelOpen(true)}
                        className="h-8 gap-1.5 rounded-md border border-destructive-strong/80 px-3 text-body-s font-medium shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_1px_2px_rgb(0_0_0/0.1)]"
                      >
                        <Icon
                          icon={CancelCircleIcon}
                          size={14}
                          strokeWidth={1.75}
                        />
                        Cancel workflow
                      </Button>
                    ) : null}
                    {workflow.canComplete ? (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => setCompleteOpen(true)}
                        className="h-8 gap-1.5 rounded-md border border-primary-700 px-3 text-body-s font-medium shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_1px_2px_rgb(106_18_220/0.25)] hover:bg-primary-hover"
                      >
                        <Icon
                          icon={CheckmarkBadge01Icon}
                          size={14}
                          strokeWidth={1.75}
                        />
                        Complete workflow
                      </Button>
                    ) : null}
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex h-[22px] items-center rounded-sm border border-stroke-primary bg-muted px-[7px] font-ui tabular-nums text-[11.5px] leading-[14px] text-fg-secondary dark:border-edge-2 dark:bg-surface-3">
                {workflow.numberLabel}
              </span>
              <WorkflowStatusBadge status={workflow.status} />
            </div>
          </div>
        </header>

        <div className="flex h-[44px] shrink-0 items-center justify-between gap-4 border-b border-separator bg-background px-5">
          <TabsList
            variant="line"
            className="flex h-full min-w-0 justify-start gap-[22px] overflow-x-auto bg-transparent p-0 group-data-[orientation=horizontal]/tabs:h-full"
          >
            <TabsTrigger value="summary" className={WORKFLOW_TAB_TRIGGER_CLASS}>
              <Icon icon={DashboardSquare01Icon} size={14} strokeWidth={1.6} />
              <ProductTabLabel>Summary</ProductTabLabel>
            </TabsTrigger>
            <TabsTrigger
              value="products"
              className={WORKFLOW_TAB_TRIGGER_CLASS}
            >
              <Icon icon={Blockchain03Icon} size={14} strokeWidth={1.6} />
              <ProductTabLabel>Products</ProductTabLabel>
              <span className={TAB_COUNT_PILL_CLASS}>
                {workflow.products.length}
              </span>
            </TabsTrigger>
            <TabsTrigger
              value="approvals"
              className={WORKFLOW_TAB_TRIGGER_CLASS}
            >
              <Icon icon={CheckmarkCircle02Icon} size={14} strokeWidth={1.6} />
              <ProductTabLabel>Approvals</ProductTabLabel>
              <span className={TAB_COUNT_PILL_CLASS}>
                {workflow.assignments.length}
              </span>
            </TabsTrigger>
            <TabsTrigger
              value="discussion"
              className={WORKFLOW_TAB_TRIGGER_CLASS}
            >
              <Icon icon={BubbleChatIcon} size={14} strokeWidth={1.6} />
              <ProductTabLabel>Discussion</ProductTabLabel>
              {openRequests > 0 ? (
                <span
                  className={TAB_COUNT_PILL_CLASS}
                  title={`${openRequests} open change ${openRequests === 1 ? "request" : "requests"}`}
                >
                  {openRequests}
                </span>
              ) : null}
            </TabsTrigger>
            <TabsTrigger value="history" className={WORKFLOW_TAB_TRIGGER_CLASS}>
              <Icon icon={Clock01Icon} size={14} strokeWidth={1.6} />
              <ProductTabLabel>History</ProductTabLabel>
            </TabsTrigger>
          </TabsList>
        </div>

        <div className="flex flex-1 flex-col p-5">
          <TabsContent value="summary" className="mt-0">
            <WorkflowSummaryTab
              workflow={workflow}
              onNavigateTab={handleTabChange}
            />
          </TabsContent>
          <TabsContent value="products" className="mt-0">
            <WorkflowProductsTab workflow={workflow} />
          </TabsContent>
          <TabsContent value="approvals" className="mt-0">
            <WorkflowApprovalsTab workflow={workflow} />
          </TabsContent>
          <TabsContent value="discussion" className="mt-0">
            <WorkflowDiscussionTab workflow={workflow} />
          </TabsContent>
          <TabsContent value="history" className="mt-0">
            <WorkflowHistoryTab workflow={workflow} />
          </TabsContent>
        </div>
      </Tabs>

      {workflow.canEdit ? (
        <DeleteWorkflowDialog
          workflow={workflow}
          open={deleteOpen}
          onOpenChange={setDeleteOpen}
        />
      ) : null}
      {workflow.canCancel ? (
        <CancelWorkflowDialog
          workflow={workflow}
          open={cancelOpen}
          onOpenChange={setCancelOpen}
        />
      ) : null}
      {workflow.canSendReminder ? (
        <SendReminderDialog
          key={reminderKey}
          workflow={workflow}
          currentUserId={auth.user?.profile?.userId as string | undefined}
          open={reminderOpen}
          onOpenChange={setReminderOpen}
        />
      ) : null}
      {workflow.canComplete ? (
        <CompleteWorkflowDialog
          workflow={workflow}
          open={completeOpen}
          onOpenChange={setCompleteOpen}
        />
      ) : null}
    </div>
  );
}

export default function WorkflowPage() {
  return <WorkflowDetail />;
}
