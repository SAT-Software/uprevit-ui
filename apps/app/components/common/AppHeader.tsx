"use client";

import { HeaderBackNav } from "@/components/common/HeaderBackNav";
import { cn } from "@uprevit/ui/lib/utils";
import { useParams, usePathname } from "next/navigation";
import { SidebarTrigger } from "@uprevit/ui/components/ui/sidebar";
import { NotificationsBell } from "./NotificationsBell";
import { UserNav } from "./UserNav";

const pathData = [
  { title: "Dashboard", url: "/dashboard" },
  { title: "Departments", url: "/departments" },
  { title: "Projects", url: "/projects" },
  { title: "Products", url: "/products" },
  { title: "Workflows", url: "/workflows" },
  { title: "Source files", url: "/source-files" },
  { title: "Bookmarks", url: "/bookmarked-products" },
  { title: "Reports", url: "/reports" },
  { title: "Analytics", url: "/analytics" },
  { title: "Archive", url: "/archive" },
  { title: "Notifications", url: "/notifications" },
  { title: "Settings", url: "/settings" },
  { title: "Platform admin", url: "/platform-admin" },
  { title: "Workspaces", url: "/platform-admin/workspaces" },
];

const NESTED_ROUTE_PATTERN =
  /^\/(departments|projects|source-files|bookmarked-products|workflows)\/.+|^\/products\/import$|^\/platform-admin\/workspaces\/.+|^\/settings\/billing\/invoices\/.+/;

export function AppHeader() {
  const pathname = usePathname();
  const params = useParams();

  const productId =
    typeof params.productId === "string"
      ? params.productId
      : Array.isArray(params.productId)
        ? params.productId[0]
        : undefined;

  if (productId) return null;

  const isNestedRoute = NESTED_ROUTE_PATTERN.test(pathname);
  const pageTitle =
    pathData.find((item) => item.url === pathname)?.title ?? "";

  return (
    <header
      className={cn(
        "fixed top-0 z-50 flex shrink-0 items-center justify-between gap-2 border-b border-separator bg-background px-4 transition-[width,height,left] duration-200 ease-linear",
        "left-0 right-0",
        "md:left-[var(--sidebar-width)] md:w-[calc(100%-var(--sidebar-width))]",
        "md:group-has-[[data-collapsible=icon]]/sidebar-wrapper:left-[var(--sidebar-width-icon)] md:group-has-[[data-collapsible=icon]]/sidebar-wrapper:w-[calc(100%-var(--sidebar-width-icon))]",
        "md:group-has-[[data-collapsible=offcanvas]]/sidebar-wrapper:left-0 md:group-has-[[data-collapsible=offcanvas]]/sidebar-wrapper:w-full",
        "h-[52px] group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-[52px]",
      )}
    >
      <div className="flex w-full items-center justify-between gap-2">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <SidebarTrigger className="flex size-7 shrink-0 items-center justify-center rounded-md text-icon transition-colors duration-150 ease-out hover:bg-surface-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          {(isNestedRoute || pageTitle) && (
            <span aria-hidden className="h-4 w-px shrink-0 bg-separator" />
          )}
          {isNestedRoute ? (
            <HeaderBackNav />
          ) : pageTitle ? (
            <h1 className="truncate text-body-s leading-4 font-medium text-fg-secondary">
              {pageTitle}
            </h1>
          ) : null}
        </div>
        <div className="flex shrink-0 items-center gap-2.5">
          <NotificationsBell />
          <UserNav />
        </div>
      </div>
    </header>
  );
}
