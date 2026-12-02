"use client";

import * as React from "react";

import { GuardedLink } from "@/components/common/GuardedLink";
import { useGetDashboardStats } from "@/hooks/dashboard/useGetDashboardStats";
import { useGetProductTabData } from "@/hooks/product/useGetProductTabData";
import { useGetWorkspace } from "@/hooks/workspace/useGetWorkspace";
import { PRODUCT_TABS, type ProductTabSlug } from "@/lib/product-tabs";
import type { IconSvgElement } from "@hugeicons/react";
import {
  AiSheetsIcon,
  Album02Icon,
  Archive01Icon,
  ArchiveIcon,
  Blockchain03Icon,
  Bookmark01Icon,
  BookOpen02Icon,
  Chart02Icon,
  ContractsIcon,
  Copy01Icon,
  FileDatabaseIcon,
  Home04Icon,
  KanbanIcon,
  LabelImportantIcon,
  LayerIcon,
  Layout01Icon,
  NewOfficeIcon,
  UnfoldMoreIcon,
  WorkflowIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import {
  Collapsible,
  CollapsibleContent,
} from "@uprevit/ui/components/ui/collapsible";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
} from "@uprevit/ui/components/ui/sidebar";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { cn } from "@uprevit/ui/lib/utils";
import { usePathname, useSearchParams } from "next/navigation";
import { SidebarSearchButton } from "./AppSidebarSearchButton";
import { SidebarSupportButton } from "./AppSidebarSupportButton";
import { SidebarSystemStatusButton } from "./AppSidebarSystemStatusButton";
import { SidebarNavWorkspace } from "./SidebarNavWorkspace";

const NAV_GROUPS = [
  {
    title: "Workspace",
    items: [
      { title: "Dashboard", url: "/dashboard", icon: Home04Icon },
      { title: "Departments", url: "/departments", icon: NewOfficeIcon },
      { title: "Projects", url: "/projects", icon: KanbanIcon },
      { title: "Products", url: "/products", icon: Blockchain03Icon },
      { title: "Workflows", url: "/workflows", icon: WorkflowIcon },
    ],
  },
  {
    title: "Library",
    items: [
      { title: "Source files", url: "/source-files", icon: Copy01Icon },
      { title: "Bookmarks", url: "/bookmarked-products", icon: Bookmark01Icon },
      { title: "Archive", url: "/archive", icon: ArchiveIcon },
    ],
  },
  {
    title: "Insights",
    items: [
      { title: "Reports", url: "/reports", icon: Archive01Icon },
      { title: "Analytics", url: "/analytics", icon: Chart02Icon },
    ],
  },
] as const;

const PRODUCT_TAB_ICONS: Record<ProductTabSlug, IconSvgElement> = {
  "product-information": Layout01Icon,
  "compliance-information": ContractsIcon,
  "label-components": LayerIcon,
  "symbols-graphics": Album02Icon,
  "product-specifications": AiSheetsIcon,
  "operational-parameters": FileDatabaseIcon,
  "label-tags": LabelImportantIcon,
};

const productSubItems = PRODUCT_TABS.map((tab) => ({
  title: tab.label,
  url: `/${tab.slug}`,
  completionKey: tab.field,
  icon: PRODUCT_TAB_ICONS[tab.slug],
}));

function ProductTabCompletionDot({ isCompleted }: { isCompleted: boolean }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          role="img"
          aria-label={isCompleted ? "Marked complete" : "Not marked complete"}
          className={cn(
            "ml-auto size-1.5 shrink-0 rounded-full",
            isCompleted
              ? "bg-stage-released"
              : "bg-transparent ring-1 ring-sidebar-foreground/30",
          )}
        />
      </TooltipTrigger>
      <TooltipContent
        side="right"
        sideOffset={6}
        className="pointer-events-none"
      >
        {isCompleted ? "Marked complete" : "Not marked complete"}
      </TooltipContent>
    </Tooltip>
  );
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();
  const { data: workspaceData, isLoading: isWorkspaceLoading } =
    useGetWorkspace();
  const { data: statsData, isPending: isStatsPending } = useGetDashboardStats();
  const workspace = workspaceData?.workspace;
  const stats = statsData?.data;
  const totalProducts = stats?.total_products;
  const pendingReviews = stats?.my_todos?.pending_reviews;

  const searchParams = useSearchParams();
  const compareVersionId = searchParams.get("compareVersion");
  const pathSegments = pathname.split("/").filter(Boolean);
  const productId =
    pathSegments[0] === "products" &&
    !["exports", "import"].includes(pathSegments[1])
      ? pathSegments[1]
      : undefined;
  const showProductSubNavigation = Boolean(productId);
  const { data: productTabData } = useGetProductTabData(
    productId ?? "",
    "all-tabs",
  );

  const tabCompletionByUrl = React.useMemo(() => {
    const allTabsData = productTabData?.result?.data;
    if (!allTabsData) return null;

    return Object.fromEntries(
      productSubItems.map((subItem) => [
        subItem.url,
        Boolean(allTabsData[subItem.completionKey]?.tab_completed),
      ]),
    ) as Record<string, boolean>;
  }, [productTabData]);

  return (
    <Sidebar {...props}>
      <SidebarHeader className="gap-2 px-2.5 pt-2.5 pb-1">
        {isWorkspaceLoading ? (
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                size="lg"
                className="h-11 cursor-default px-2 hover:bg-transparent"
              >
                <Skeleton className="size-[30px] shrink-0 rounded-lg" />
                <div className="grid flex-1 gap-1.5 text-left">
                  <Skeleton className="h-3.5 w-24" />
                  <Skeleton className="h-2.5 w-32" />
                </div>
                <Icon
                  icon={UnfoldMoreIcon}
                  size={14}
                  strokeWidth={2}
                  className="text-faint-foreground"
                />
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        ) : (
          <SidebarNavWorkspace workspace={workspace} />
        )}
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarSearchButton />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="gap-1 px-2.5 pt-2 pb-2.5">
        {NAV_GROUPS.map((group) => (
          <SidebarGroup key={group.title} className="p-0 pb-2">
            <SidebarGroupLabel className="h-[26px] px-2 text-caption font-medium text-muted-foreground">
              {group.title}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-0.5">
                {group.items.map((item) => {
                  const isActive = pathname.startsWith(item.url);

                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        className={cn(
                          "group/nav h-[30px] rounded-md px-2 transition-colors duration-150 ease-out",
                          isActive
                            ? "bg-surface-selected text-foreground hover:bg-surface-selected hover:text-foreground"
                            : "text-icon hover:bg-surface-hover hover:text-foreground",
                        )}
                      >
                        <GuardedLink
                          href={item.url}
                          aria-current={
                            pathname === item.url
                              ? "page"
                              : isActive
                                ? "true"
                                : undefined
                          }
                          className="flex items-center gap-2"
                        >
                          <Icon icon={item.icon} size={16} strokeWidth={2} />
                          <span
                            className={cn(
                              "truncate text-body-s leading-4 transition-colors duration-150 ease-out",
                              isActive
                                ? "font-medium text-foreground"
                                : "font-normal text-fg-secondary group-hover/nav:text-foreground",
                            )}
                          >
                            {item.title}
                          </span>
                          {item.url === "/products" &&
                            (isStatsPending ? (
                              <Skeleton className="ml-auto h-3 w-6 rounded-sm group-data-[collapsible=icon]:hidden" />
                            ) : totalProducts ? (
                              <span className="ml-auto text-label leading-4 font-normal tabular-nums text-muted-foreground transition-colors duration-150 ease-out group-hover/nav:text-fg-secondary group-data-[collapsible=icon]:hidden">
                                {totalProducts}
                              </span>
                            ) : null)}
                          {item.url === "/workflows" &&
                            (isStatsPending ? (
                              <Skeleton className="ml-auto h-3 w-4 rounded-sm group-data-[collapsible=icon]:hidden" />
                            ) : pendingReviews ? (
                              <span
                                title={`${pendingReviews} waiting for your review`}
                                className="ml-auto text-label leading-4 font-normal tabular-nums text-muted-foreground transition-colors duration-150 ease-out group-hover/nav:text-fg-secondary group-data-[collapsible=icon]:hidden"
                              >
                                {pendingReviews}
                              </span>
                            ) : null)}
                        </GuardedLink>
                      </SidebarMenuButton>
                      {item.title === "Products" &&
                        showProductSubNavigation && (
                          <Collapsible
                            asChild
                            defaultOpen={showProductSubNavigation}
                            className="group/collapsible"
                          >
                            <CollapsibleContent>
                              <SidebarMenuSub className="gap-1 py-1">
                                {productSubItems.map((subItem) => {
                                  const isSubActive = pathname.includes(
                                    subItem.url,
                                  );
                                  return (
                                    <SidebarMenuSubItem key={subItem.title}>
                                      <SidebarMenuSubButton
                                        className={cn(
                                          "group/sub h-7 rounded-md transition-colors duration-150 ease-out",
                                          isSubActive
                                            ? "bg-surface-selected text-foreground hover:bg-surface-selected hover:text-foreground"
                                            : "text-icon hover:bg-surface-hover hover:text-foreground",
                                        )}
                                        asChild
                                      >
                                        <GuardedLink
                                          href={`/products/${productId}${subItem.url}${
                                            compareVersionId
                                              ? `?compareVersion=${compareVersionId}`
                                              : ""
                                          }`}
                                          aria-current={
                                            isSubActive ? "page" : undefined
                                          }
                                          className="flex w-full min-w-0 items-center gap-2"
                                        >
                                          <Icon
                                            icon={subItem.icon}
                                            size={15}
                                            strokeWidth={2}
                                          />
                                          <span
                                            className={cn(
                                              "truncate text-body-s transition-colors duration-150 ease-out",
                                              isSubActive
                                                ? "font-medium text-foreground"
                                                : "text-fg-secondary group-hover/sub:text-foreground",
                                            )}
                                          >
                                            {subItem.title}
                                          </span>
                                          {tabCompletionByUrl ? (
                                            <ProductTabCompletionDot
                                              isCompleted={
                                                tabCompletionByUrl[subItem.url]
                                              }
                                            />
                                          ) : null}
                                        </GuardedLink>
                                      </SidebarMenuSubButton>
                                    </SidebarMenuSubItem>
                                  );
                                })}
                              </SidebarMenuSub>
                            </CollapsibleContent>
                          </Collapsible>
                        )}
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}

        <SidebarGroup className="mt-auto p-0 pt-2">
          <SidebarGroupLabel className="h-[26px] px-2 text-caption font-medium text-muted-foreground">
            Help
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  className={cn(
                    "group/nav h-[30px] rounded-md px-2 transition-colors duration-150 ease-out",
                    pathname.startsWith("/docs")
                      ? "bg-surface-selected text-foreground hover:bg-surface-selected hover:text-foreground"
                      : "text-icon hover:bg-surface-hover hover:text-foreground",
                  )}
                >
                  <GuardedLink
                    href="/docs"
                    aria-current={
                      pathname.startsWith("/docs") ? "page" : undefined
                    }
                    className="flex items-center gap-2"
                  >
                    <Icon icon={BookOpen02Icon} size={16} strokeWidth={2} />
                    <span
                      className={cn(
                        "truncate text-body-s leading-4 transition-colors duration-150 ease-out",
                        pathname.startsWith("/docs")
                          ? "font-medium text-foreground"
                          : "font-normal text-fg-secondary group-hover/nav:text-foreground",
                      )}
                    >
                      Documentation
                    </span>
                  </GuardedLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarSupportButton />
              </SidebarMenuItem>
              <SidebarSystemStatusButton />
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}
