"use client";

import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import { useRouter, useSearchParams } from "next/navigation";
import { Fragment, useEffect, useMemo, useState, type UIEvent } from "react";
import {
  getCompletedProductTabs,
  getProductProgressBar,
  getProductTab,
  PRODUCT_TABS,
} from "@/lib/product-tabs";

import { Button } from "@uprevit/ui/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@uprevit/ui/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@uprevit/ui/components/ui/popover";
import { SidebarTrigger } from "@uprevit/ui/components/ui/sidebar";
import { Spinner } from "@uprevit/ui/components/ui/spinner";
import { useGetProductVersionsInfinite } from "@/hooks/product/useGetProductVersionsInfinite";
import { useGetProductTabData } from "@/hooks/product/useGetProductTabData";
import { useUpdateProduct } from "@/hooks/product/useUpdateProduct";
import { useUpdateProductTabData } from "@/hooks/product/useUpdateProductTabData";
import { cn } from "@uprevit/ui/lib/utils";
import type { Product, ProductStatus } from "@/types/product";
import { ProductStatusBadge } from "@/components/common/ProductStatusBadge";
import { formatToLocalDate } from "@/utils/formatDateAndTimeLocal";
import {
  PRODUCT_STATUS_LABELS,
  getProductInReviewMessage,
  isProductContentLocked,
} from "@/utils/product/product-lifecycle";
import { useProductAccess } from "@/hooks/product/useProductAccess";
import ProductTeamMenu from "./ProductTeamMenu";
import { GuardedLink } from "@/components/common/GuardedLink";
import { NotificationsBell } from "@/components/common/NotificationsBell";
import { useParams, usePathname } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import ConfirmSubmitProductDialog from "./ConfirmSubmitProductDialog";
import { useWorkspaceAccess } from "@/hooks/user/useWorkspaceAccess";
import DialogExportProductPDF from "../DialogExportProductPDF";
import ToggleTabCompletionDialog from "./ToggleTabCompletionDialog";
import { ProductProgressHoverCard } from "@/components/common/ProductProgressHoverCard";
import CircularProgress from "@/components/common/CircularProgressComponent";
import { UserNav } from "@/components/common/UserNav";
import { useGetProductDiffRedline } from "@/hooks/product/getProductDiffRedline";
import DialogCreateVersion from "../DialogCreateVersion";
import { toast } from "sonner";
import { useProductWorkbookUnsavedGuardOptional } from "@/lib/product-workbook-unsaved-guard";
import { Icon } from "@uprevit/ui/components/common/Icon";
import {
  ArrowDown01Icon,
  ArrowUpRight01Icon,
  Cancel01Icon,
  CancelCircleIcon,
  CheckmarkCircle02Icon,
  GitBranchIcon,
  File01Icon,
  GitCompareIcon,
  PlusSignIcon,
  SentIcon,
  Tick02Icon,
  Undo02Icon,
  WorkflowIcon,
} from "@hugeicons/core-free-icons";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";

export type Item = {
  productId: string;
  createdOn: string;
  createdBy: string;
  modifiedOn: string;
  modifiedBy: string;
  productName: string;
  description: string;
  projectId: string;
  departmentId: string;
  version: number;
  isLatest: boolean;
  parentId: string | null;
  status: ProductStatus;
  targetDate: string | null;
  completionDate: string | null;
  delayReason: string | null;
  tabsCompleted: string[];
  completionPercentage: number;
};

type ProductVersion = Product & { _id: string };

const SEGMENT_CLASS =
  "flex h-7 shrink-0 items-stretch overflow-hidden rounded-sm border border-border bg-card shadow-[0_1px_2px_rgb(0_0_0/0.04)]";

const SEGMENT_ITEM_CLASS =
  "flex h-full cursor-pointer items-center gap-[5px] px-[9px] text-label leading-4 font-medium whitespace-nowrap text-foreground outline-none transition-colors duration-150 ease-out hover:bg-surface-hover focus-visible:bg-surface-hover disabled:pointer-events-none disabled:opacity-50";

const SEGMENT_STATUS_CLASS =
  "flex h-full items-center gap-1.5 px-2.5 text-label leading-4 font-medium whitespace-nowrap";

const INVERT_ACTION_CLASS =
  "flex h-7 cursor-pointer items-center gap-[5px] bg-invert bg-[linear-gradient(180deg,rgb(255_255_255/0.1),transparent)] px-2.5 text-label leading-4 font-medium whitespace-nowrap text-invert-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.12)] outline-none transition-colors duration-150 ease-out hover:bg-invert/90 focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none";

const DIFF_PILL_CLASS =
  "flex h-6 items-center rounded-sm border px-2 text-caption leading-[14px] whitespace-nowrap tabular-nums";

const getVersionLifecycleNote = (version: ProductVersion) =>
  [
    version.is_latest && "Latest",
    version.released_at &&
      `Released ${formatToLocalDate(version.released_at)}${version.released_by_workflow ? ` via ${version.released_by_workflow.numberLabel}` : ""}`,
    version.obsoleted_at &&
      `Obsolete since ${formatToLocalDate(version.obsoleted_at)}`,
  ]
    .filter(Boolean)
    .join(" · ");

const versionSearchValue = (version: ProductVersion) =>
  [
    `version ${version.version} v${version.version}`,
    version.status && PRODUCT_STATUS_LABELS[version.status],
    getVersionLifecycleNote(version),
  ].join(" ");

function VersionRow({
  version,
  selected,
}: {
  version: ProductVersion;
  selected: boolean;
}) {
  const note = getVersionLifecycleNote(version);

  return (
    <div className="flex w-full min-w-0 items-center gap-2">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex items-center gap-2">
          <span className="font-medium">Version {version.version}</span>
          <ProductStatusBadge status={version.status} />
        </div>
        {note ? (
          <span className="truncate text-xs text-muted-foreground">{note}</span>
        ) : null}
      </div>
      {selected ? (
        <Icon
          icon={Tick02Icon}
          size={14}
          className="shrink-0 text-muted-foreground"
        />
      ) : null}
    </div>
  );
}

function VersionCommand({
  heading,
  empty,
  before,
  isPending,
  isError,
  isFetchingNextPage,
  hasNextPage,
  onScroll,
  onLoadMore,
  children,
}: {
  heading: string;
  empty: string;
  before?: React.ReactNode;
  isPending: boolean;
  isError: boolean;
  isFetchingNextPage: boolean;
  hasNextPage: boolean;
  onScroll: (event: UIEvent<HTMLDivElement>) => void;
  onLoadMore: () => void;
  children: React.ReactNode;
}) {
  return (
    <>
      <Command>
        <CommandInput placeholder="Search versions…" className="h-9" />
        <CommandList onScroll={onScroll}>
          <CommandEmpty>
            {isPending
              ? "Loading versions…"
              : isError
                ? "Failed to load versions."
                : hasNextPage
                  ? "No match in the loaded versions."
                  : empty}
          </CommandEmpty>
          {before}
          <CommandGroup heading={heading}>{children}</CommandGroup>
          {isFetchingNextPage ? (
            <div className="flex items-center justify-center py-2">
              <Spinner className="size-4" />
            </div>
          ) : null}
        </CommandList>
      </Command>
      {hasNextPage && !isFetchingNextPage ? (
        // Outside Command so search and the Compare filter can't hide it, and cmdk doesn't swallow Enter.
        <div className="border-t border-border p-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="w-full font-normal text-muted-foreground"
            onClick={onLoadMore}
          >
            Load older versions
          </Button>
        </div>
      ) : null}
    </>
  );
}

interface ProductHeaderProps {
  isExportLocked?: boolean;
}

export function ProductHeader({ isExportLocked = false }: ProductHeaderProps) {
  const queryClient = useQueryClient();
  const params = useParams();
  const pathname = usePathname();
  const router = useRouter();
  const productId = params.productId as string;
  const [versionPopoverOpen, setVersionPopoverOpen] = useState(false);
  const [comparePopoverOpen, setComparePopoverOpen] = useState(false);
  const [showExportPDFDialog, setShowExportPDFDialog] = useState(false);
  const [createVersionOpen, setCreateVersionOpen] = useState(false);
  const { canEdit: canExport } = useWorkspaceAccess();

  const { data: productData } = useGetProductTabData(productId, "all-tabs");
  const {
    data: versionsData,
    fetchNextPage: fetchNextVersionsPage,
    hasNextPage: hasNextVersionsPage,
    isFetching: isVersionsFetching,
    isFetchingNextPage: isFetchingNextVersionsPage,
    isPending: isVersionsPending,
    isError: isVersionsError,
  } = useGetProductVersionsInfinite(productId);
  const { mutateAsync: updateProductTabData, isPending: isUpdatingTab } =
    useUpdateProductTabData();
  const { mutateAsync: updateProduct, isPending: isUpdatingProduct } =
    useUpdateProduct();
  const searchParams = useSearchParams();
  const compareVersionId = searchParams.get("compareVersion");
  const isRedlineView = !!compareVersionId;
  const { data: diffData } = useGetProductDiffRedline(productId, compareVersionId);
  const workbookGuard = useProductWorkbookUnsavedGuardOptional();
  const { canEdit, canManageTeam, capabilities, lockedMessage } =
    useProductAccess();

  const getCurrentTab = () => {
    const pathSegments = pathname.split("/");
    return pathSegments[pathSegments.length - 1];
  };

  const currentTab = getCurrentTab();

  const currentTabConfig = getProductTab(currentTab);
  const isTabCompletionEnabled = Boolean(currentTabConfig);

  const allTabsData = productData?.result?.data;
  const productCoreData = allTabsData?.product_information?.product_data?.data;

  const isStatusLoading = !productCoreData?.status;
  const status: ProductStatus = productCoreData?.status ?? "draft";
  const statusLabel = PRODUCT_STATUS_LABELS[status];
  const isProductComplete = productCoreData?.complete_count === 100;
  const isReadOnly = isProductContentLocked(status);
  const activeWorkflow =
    status === "in_review" ? productCoreData?.active_workflow : null;
  const isEditLocked = isStatusLoading || isExportLocked || !canEdit;
  const isSubmittable = !isStatusLoading && status === "draft";
  const canSubmit = !!capabilities?.canSubmit && !isExportLocked;
  const submitLabel = "Submit for approval";

  const canReturnToDraft =
    !!capabilities?.canReturnToDraft && !isExportLocked && !isUpdatingProduct;

  const handleReturnToDraft = async () => {
    if (!productId || !canReturnToDraft) return;
    await updateProduct({ _id: productId, action: "return-to-draft" });
  };

  const handleSubmit = async () => {
    if (!productId || !canSubmit) return;
    if (workbookGuard?.isNavigationBlocked()) {
      toast.warning("Save your changes before submitting");
      return;
    }
    await updateProduct({ _id: productId, action: "submit" });
  };

  const tabsCompleted: string[] = useMemo(
    () => getCompletedProductTabs(allTabsData),
    [allTabsData],
  );

  const product: Item | null = productCoreData
    ? {
        productId: productId || "",
        createdOn: "",
        createdBy: "",
        modifiedOn: "",
        modifiedBy: "",
        productName: productCoreData.product_name || "",
        description: productCoreData.product_description || "",
        projectId: productCoreData.project_id || "",
        departmentId: productCoreData.department_id || "",
        version: productCoreData.version || 1,
        isLatest: productCoreData.is_latest ?? true,
        parentId: productCoreData.parent_id || null,
        status,
        targetDate: productCoreData.target_date || null,
        completionDate: productCoreData.actual_completion_date || null,
        delayReason: null,
        tabsCompleted: tabsCompleted,
        completionPercentage: productCoreData.complete_count ?? 0,
      }
    : null;

  const completionPercentage = productCoreData?.complete_count ?? 0;
  const clampedPercentage = Math.max(
    0,
    Math.min(100, Math.round(completionPercentage || 0)),
  );
  const progressBar = getProductProgressBar(status, clampedPercentage);

  const isCurrentTabCompleted = currentTab
    ? tabsCompleted.includes(currentTab)
    : false;
  const isCompletionLocked =
    canEdit && isCurrentTabCompleted && !capabilities?.canMarkTabIncomplete;

  const completedTabsCount = tabsCompleted.length;
  const isSyncingStatus = isUpdatingTab || isUpdatingProduct;

  const navigateTo = (href: string) => {
    setVersionPopoverOpen(false);
    setComparePopoverOpen(false);
    if (workbookGuard) {
      workbookGuard.tryNavigate(href);
      return;
    }
    router.push(href);
  };

  const handleVersionChange = (versionId: string) => {
    if (versionId === productId) {
      setVersionPopoverOpen(false);
      return;
    }
    navigateTo(`/products/${versionId}/${currentTab}`);
  };

  const toggleButtonTitle = isSyncingStatus
    ? isCurrentTabCompleted
      ? "Unmarking…"
      : "Marking complete…"
    : isExportLocked
      ? "Export in progress"
      : isReadOnly
        ? statusLabel
        : isCurrentTabCompleted
          ? "Mark Incomplete"
          : "Mark Complete";

  const isToggleDisabled =
    !product || isSyncingStatus || isEditLocked || isCompletionLocked;
  const toggleDisabledReason = isExportLocked
    ? "Editing is disabled while export is in progress"
    : !canEdit
      ? lockedMessage
      : isCompletionLocked
        ? status === "in_review"
          ? "Tabs can't be marked incomplete while in review"
          : "Return to draft to mark a tab incomplete"
        : undefined;

  const handleToggleTab = async () => {
    if (
      !currentTab ||
      !product ||
      !currentTabConfig ||
      !isTabCompletionEnabled ||
      isSyncingStatus ||
      isEditLocked ||
      isCompletionLocked
    ) {
      return;
    }

    try {
      await updateProductTabData({
        id: productId,
        action: currentTabConfig.completionAction,
        tab: currentTabConfig.slug,
        data: {
          tab_completed: !isCurrentTabCompleted,
        },
      });
    } finally {
      await queryClient.invalidateQueries({ queryKey: ["all-products"] });
    }
  };

  const versions: ProductVersion[] = useMemo(
    () =>
      versionsData?.pages.flatMap((page) => page.result?.versions ?? []) ?? [],
    [versionsData],
  );

  const loadOlderVersions = () => {
    if (hasNextVersionsPage && !isVersionsFetching) {
      fetchNextVersionsPage();
    }
  };

  const handleVersionListScroll = (event: UIEvent<HTMLDivElement>) => {
    const target = event.currentTarget;
    const nearBottom =
      target.scrollTop + target.clientHeight >= target.scrollHeight - 40;

    if (nearBottom) loadOlderVersions();
  };

  const currentVersion = product?.version ?? 1;
  const previousVersions = useMemo(() => {
    return versions.filter(
      (v) => v.version !== undefined && v.version < currentVersion,
    );
  }, [versions, currentVersion]);

  const handleRedlineVersionChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "clear") {
      params.delete("compareVersion");
    } else {
      params.set("compareVersion", value);
    }
    navigateTo(`${pathname}?${params.toString()}`);
  };

  const selectedCompareVersion = useMemo(() => {
    if (!compareVersionId) return null;
    return versions.find((v) => v._id === compareVersionId);
  }, [compareVersionId, versions]);

  useEffect(() => {
    if (
      !compareVersionId ||
      selectedCompareVersion ||
      !hasNextVersionsPage ||
      isVersionsFetching
    ) {
      return;
    }

    fetchNextVersionsPage();
  }, [
    compareVersionId,
    selectedCompareVersion,
    hasNextVersionsPage,
    isVersionsFetching,
    fetchNextVersionsPage,
  ]);

  const canCompare =
    isRedlineView || previousVersions.length > 0 || !!hasNextVersionsPage;
  const versionListState = {
    isPending: isVersionsPending,
    isError: isVersionsError,
    isFetchingNextPage: isFetchingNextVersionsPage,
    hasNextPage: !!hasNextVersionsPage,
    onScroll: handleVersionListScroll,
    onLoadMore: loadOlderVersions,
  };

  const diffCounts = useMemo(() => {
    const counts = { added: 0, modified: 0, removed: 0 };
    for (const diff of diffData?.result.diffs ?? []) counts[diff.status] += 1;
    return counts;
  }, [diffData]);

  const submitTooltip = !isSubmittable
    ? `This version is ${statusLabel.toLowerCase()}`
    : !canEdit
      ? lockedMessage
      : isExportLocked
        ? "Cannot submit while an export is in progress"
        : !isProductComplete
          ? "Complete all tabs to enable submission"
          : "An approval workflow will release this version";

  const progressTrigger = (
    <button
      type="button"
      className={cn(SEGMENT_ITEM_CLASS, "gap-1.5 border-r border-stroke-primary")}
    >
      {clampedPercentage === 100 ? (
        <Icon
          icon={CheckmarkCircle02Icon}
          size={15}
          strokeWidth={2}
          className="text-success"
        />
      ) : (
        <CircularProgress
          percentage={clampedPercentage}
          colorClass={progressBar}
          size={15}
          strokeWidth={2}
        />
      )}
      <span className="tabular-nums">{clampedPercentage}%</span>
    </button>
  );

  const renderStatusControls = () => {
    if (isRedlineView) {
      return (
        <div className="flex items-center gap-1.5">
          <span className={cn(DIFF_PILL_CLASS, "border-diff-added/15 bg-diff-added-soft text-diff-added")}>
            +{diffCounts.added} added
          </span>
          <span className={cn(DIFF_PILL_CLASS, "border-diff-updated/15 bg-diff-updated-soft text-diff-updated")}>
            ~{diffCounts.modified} updated
          </span>
          <span className={cn(DIFF_PILL_CLASS, "border-diff-removed/15 bg-diff-removed-soft text-diff-removed")}>
            -{diffCounts.removed} removed
          </span>
        </div>
      );
    }

    if (activeWorkflow) {
      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <GuardedLink
              href={`/workflows/${activeWorkflow.id}`}
              className={cn(INVERT_ACTION_CLASS, "rounded-sm border border-invert")}
            >
              <span
                aria-hidden
                className="size-1.5 shrink-0 rounded-full bg-stage-review ring-2 ring-stage-review/25"
              />
              {statusLabel}
              <span className="text-caption text-invert-foreground/30">·</span>
              <span className="text-caption text-invert-foreground/80 tabular-nums">
                {activeWorkflow.numberLabel}
              </span>
              <Icon
                icon={ArrowUpRight01Icon}
                size={12}
                strokeWidth={2}
                className="text-invert-foreground/60"
              />
            </GuardedLink>
          </TooltipTrigger>
          <TooltipContent side="bottom" align="end">
            {getProductInReviewMessage(productCoreData)}
          </TooltipContent>
        </Tooltip>
      );
    }

    if (status === "submitted") {
      return (
        <div className={SEGMENT_CLASS}>
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="inline-flex" tabIndex={canReturnToDraft ? undefined : 0}>
                <button
                  type="button"
                  disabled={!canReturnToDraft}
                  onClick={handleReturnToDraft}
                  className={cn(SEGMENT_ITEM_CLASS, "border-r border-stroke-primary")}
                >
                  <Icon icon={Undo02Icon} size={12.5} strokeWidth={2} className="text-muted-foreground" />
                  Return to draft
                </button>
              </span>
            </TooltipTrigger>
            <TooltipContent side="bottom" align="end">
              {!canEdit
                ? lockedMessage
                : isExportLocked
                  ? "Cannot change status while an export is in progress"
                  : "Move this version back to Draft"}
            </TooltipContent>
          </Tooltip>
          <span className={cn(SEGMENT_STATUS_CLASS, "bg-info-soft text-info-strong")}>
            <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-stage-submitted" />
            {statusLabel}
          </span>
        </div>
      );
    }

    if (status === "released") {
      return (
        <div className={SEGMENT_CLASS}>
          <span className={cn(SEGMENT_STATUS_CLASS, "border-r border-success/15 bg-success-soft text-success-strong")}>
            <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-stage-released" />
            {statusLabel}
          </span>
          {capabilities?.canCreateVersion ? (
            <button
              type="button"
              onClick={() => setCreateVersionOpen(true)}
              disabled={isExportLocked}
              className={INVERT_ACTION_CLASS}
            >
              <Icon icon={PlusSignIcon} size={12.5} strokeWidth={2.2} />
              New version
            </button>
          ) : null}
        </div>
      );
    }

    if (status === "obsolete") {
      return <ProductStatusBadge status={status} className="h-7" />;
    }

    return (
      <div className={SEGMENT_CLASS}>
        {product ? (
          <ProductProgressHoverCard
            percentage={clampedPercentage}
            colorClass={progressBar}
            progress={clampedPercentage}
            product_name={product.productName}
            tabsCompleted={completedTabsCount}
            totalTabs={PRODUCT_TABS.length}
            tabs={PRODUCT_TABS.map((tab) => ({
              slug: tab.slug,
              label: tab.label,
              completed: tabsCompleted.includes(tab.slug),
            }))}
            align="end"
            trigger={progressTrigger}
            showActions={isTabCompletionEnabled}
            actions={
              isTabCompletionEnabled ? (
                <ToggleTabCompletionDialog
                  tabName={currentTab}
                  isCompleted={isCurrentTabCompleted}
                  onConfirm={handleToggleTab}
                  disabled={isToggleDisabled}
                >
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 w-full gap-1.5 rounded-sm text-label font-medium"
                    disabled={isToggleDisabled}
                    title={toggleDisabledReason}
                  >
                    <Icon
                      icon={isCurrentTabCompleted ? CancelCircleIcon : CheckmarkCircle02Icon}
                      size={13}
                      strokeWidth={2}
                      className="text-icon"
                    />
                    {toggleButtonTitle}
                  </Button>
                </ToggleTabCompletionDialog>
              ) : undefined
            }
          />
        ) : (
          <Skeleton className="h-full w-14 rounded-none" />
        )}
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="inline-flex" tabIndex={canSubmit ? undefined : 0}>
              <ConfirmSubmitProductDialog
                productName={product?.productName}
                title={submitLabel}
                onConfirm={handleSubmit}
                disabled={!canSubmit}
              >
                <button
                  type="button"
                  disabled={!canSubmit}
                  className={cn(
                    INVERT_ACTION_CLASS,
                    "disabled:bg-none disabled:bg-muted disabled:text-faint-foreground disabled:shadow-none dark:disabled:bg-surface-3 dark:disabled:text-faint-foreground",
                  )}
                >
                  <Icon icon={SentIcon} size={12.5} strokeWidth={2} />
                  Submit
                </button>
              </ConfirmSubmitProductDialog>
            </span>
          </TooltipTrigger>
          <TooltipContent side="bottom" align="end">
            {submitTooltip}
          </TooltipContent>
        </Tooltip>
      </div>
    );
  };

  return (
    <header
      className={cn(
        "relative z-50 flex w-full shrink-0 flex-wrap items-center justify-between gap-3 border-b border-separator bg-background px-5 py-2 transition-[width,height,left] duration-200 ease-linear md:fixed md:top-0 md:h-[52px] md:flex-nowrap md:py-0",
        "left-0 right-0",
        "md:left-[var(--sidebar-width)] md:w-[calc(100%-var(--sidebar-width))]",
        "md:group-has-[[data-collapsible=icon]]/sidebar-wrapper:left-[var(--sidebar-width-icon)] md:group-has-[[data-collapsible=icon]]/sidebar-wrapper:w-[calc(100%-var(--sidebar-width-icon))]",
        "md:group-has-[[data-collapsible=offcanvas]]/sidebar-wrapper:left-0 md:group-has-[[data-collapsible=offcanvas]]/sidebar-wrapper:w-full",
      )}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <SidebarTrigger />
        <span aria-hidden className="h-4 w-px shrink-0 bg-border" />
        {product ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <h1 className="max-w-56 truncate text-[13.5px] leading-[18px] font-semibold text-foreground">
                {product.productName}
              </h1>
            </TooltipTrigger>
            <TooltipContent side="bottom" align="start">
              {product.productName}
            </TooltipContent>
          </Tooltip>
        ) : (
          <Skeleton className="h-4 w-28" />
        )}

        <div className={SEGMENT_CLASS}>
          <Popover open={versionPopoverOpen} onOpenChange={setVersionPopoverOpen}>
            <Tooltip>
              <TooltipTrigger asChild>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    aria-label="Switch version"
                    disabled={!product}
                    className={cn(SEGMENT_ITEM_CLASS, "border-r border-stroke-primary font-normal")}
                  >
                    <Icon icon={GitBranchIcon} size={13} strokeWidth={2} className="text-icon" />
                    <span className="tabular-nums">v{currentVersion}</span>
                    <Icon icon={ArrowDown01Icon} size={11} strokeWidth={2} className="text-placeholder" />
                  </button>
                </PopoverTrigger>
              </TooltipTrigger>
              <TooltipContent side="bottom">Switch version</TooltipContent>
            </Tooltip>
            <PopoverContent
              className="w-80 p-0"
              align="start"
              onWheel={(event) => event.stopPropagation()}
            >
              <VersionCommand
                {...versionListState}
                heading="Open version"
                empty="No version found."
              >
                {versions.map((v) => {
                  const releasedBy = v.released_by_workflow;
                  return (
                    <Fragment key={v._id}>
                      <CommandItem
                        value={versionSearchValue(v)}
                        onSelect={() => handleVersionChange(v._id)}
                      >
                        <VersionRow version={v} selected={v._id === productId} />
                      </CommandItem>
                      {releasedBy ? (
                        <CommandItem
                          value={`${versionSearchValue(v)} released by ${releasedBy.numberLabel}`}
                          onSelect={() => navigateTo(`/workflows/${releasedBy.id}`)}
                          className="gap-2 pl-6 text-xs text-muted-foreground"
                        >
                          <Icon icon={WorkflowIcon} size={14} />
                          <span className="truncate">
                            Open release workflow{" "}
                            <span className="tabular-nums">{releasedBy.numberLabel}</span>
                          </span>
                        </CommandItem>
                      ) : null}
                    </Fragment>
                  );
                })}
              </VersionCommand>
            </PopoverContent>
          </Popover>

          {isRedlineView ? (
            <button
              type="button"
              onClick={() => handleRedlineVersionChange("clear")}
              aria-label="Clear comparison"
              className={cn(
                SEGMENT_ITEM_CLASS,
                "gap-1.5 bg-warning-soft text-warning-strong hover:bg-warning-soft/70",
              )}
            >
              <Icon icon={GitCompareIcon} size={13} strokeWidth={1.9} />
              vs v{selectedCompareVersion?.version ?? "…"}
              <Icon icon={Cancel01Icon} size={11} strokeWidth={2.1} />
            </button>
          ) : (
            <Popover open={comparePopoverOpen} onOpenChange={setComparePopoverOpen}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="inline-flex">
                    <PopoverTrigger asChild>
                      <button
                        type="button"
                        disabled={!product || !canCompare}
                        className={cn(SEGMENT_ITEM_CLASS, "text-fg-secondary")}
                      >
                        <Icon icon={GitCompareIcon} size={13} strokeWidth={1.9} className="text-icon" />
                        Compare
                        <Icon icon={ArrowDown01Icon} size={11} strokeWidth={2} className="text-placeholder" />
                      </button>
                    </PopoverTrigger>
                  </span>
                </TooltipTrigger>
                <TooltipContent side="bottom">
                  {canCompare
                    ? `Highlight changes in v${currentVersion} against an earlier version`
                    : "There are no earlier versions to compare with"}
                </TooltipContent>
              </Tooltip>
              <PopoverContent
                className="w-80 p-0"
                align="start"
                onWheel={(event) => event.stopPropagation()}
              >
                <VersionCommand
                  {...versionListState}
                  heading={`Compare v${currentVersion} with`}
                  empty="No earlier version found."
                >
                  {previousVersions.map((v) => (
                    <CommandItem
                      key={v._id}
                      value={versionSearchValue(v)}
                      onSelect={() => handleRedlineVersionChange(v._id)}
                    >
                      <VersionRow version={v} selected={compareVersionId === v._id} />
                    </CommandItem>
                  ))}
                </VersionCommand>
              </PopoverContent>
            </Popover>
          )}
        </div>

      </div>

      <div className="flex flex-wrap items-center gap-2 md:flex-nowrap">
        {productCoreData ? (
          <ProductTeamMenu
            productId={productId}
            team={productCoreData}
            canManageTeam={canManageTeam}
          />
        ) : null}

        {canExport ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="inline-flex">
                <button
                  type="button"
                  aria-label="Export product as PDF"
                  onClick={() => setShowExportPDFDialog(true)}
                  disabled={isExportLocked}
                  className="relative flex h-7 w-[30px] shrink-0 cursor-pointer items-center justify-center rounded-sm border border-border bg-card shadow-[0_1px_2px_rgb(0_0_0/0.04)] outline-none transition-colors duration-150 ease-out hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
                >
                  <Icon icon={File01Icon} size={18} strokeWidth={1} className="text-faint-foreground" />
                  <span className="absolute top-[13px] left-[6px] rounded-[2px] bg-[#EA580C] px-0.5 text-[5px] leading-[7px] font-bold text-white">
                    PDF
                  </span>
                </button>
              </span>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              {isExportLocked ? "An export is already in progress" : "Export product as PDF"}
            </TooltipContent>
          </Tooltip>
        ) : null}

        {renderStatusControls()}

        <span aria-hidden className="h-4 w-px shrink-0 bg-border" />
        <div className="flex items-center gap-1.5">
          <NotificationsBell />
          <UserNav />
        </div>
      </div>
      <DialogExportProductPDF
        open={showExportPDFDialog}
        onOpenChange={setShowExportPDFDialog}
        product={{
          _id: productId,
          product_name: product?.productName,
          product_plan_number: productCoreData?.product_plan_number,
          version: product?.version,
        }}
      />
      {capabilities?.canCreateVersion ? (
        <DialogCreateVersion
          open={createVersionOpen}
          onOpenChange={setCreateVersionOpen}
          product={{
            _id: productId,
            product_name: product?.productName,
            version: product?.version,
            capabilities,
          }}
        />
      ) : null}
    </header>
  );
}
