"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import {
  DashboardSquare01Icon,
  NewOfficeIcon,
  ProfileIcon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Avatar, AvatarFallback, AvatarImage } from "@uprevit/ui/components/ui/avatar";
import { Button } from "@uprevit/ui/components/ui/button";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import { TableCell, TableRow } from "@uprevit/ui/components/ui/table";
import { TabsTrigger } from "@uprevit/ui/components/ui/tabs";
import { cn } from "@uprevit/ui/lib/utils";
import { PlatformAuditLogsSheet } from "@/features/platform-admin/PlatformAuditLogsSheet";
import {
  PRODUCT_TAB_COUNT_CLASS,
  PRODUCT_TABS_TRIGGER_CLASS,
  ProductTabLabel,
} from "@/features/workspace/products/product/ProductTabPrimitives";
import {
  SECONDARY_ACTION_CLASS,
  WORKSPACE_PANEL_CLASS,
} from "@/features/workspace/common/WorkspaceListPrimitives";
import {
  SettingsDotChip,
  getInitials,
} from "@/features/workspace/settings/SettingsPrimitives";
import { useGetPlatformSummary } from "@/hooks/platform-admin/useGetPlatformSummary";
import type { BillingAccountStatus } from "@/types/billing";
import { getBillingStatusLabel, getBillingStatusTone } from "@/utils/billingStatusDisplay";
import { resolveAssetUrl } from "@/utils/resolveAssetUrl";

const HEADER_TAB_TRIGGER_CLASS = cn(
  PRODUCT_TABS_TRIGGER_CLASS,
  "h-[42px] gap-1.5 border-0 group-data-[orientation=horizontal]/tabs:after:bottom-0 group-data-[variant=line]/tabs-list:h-[42px] group-data-[variant=line]/tabs-list:px-[2px] group-data-[variant=line]/tabs-list:pb-0 group-data-[variant=line]/tabs-list:after:bottom-0",
);

const TAB_COUNT_CLASS = cn(PRODUCT_TAB_COUNT_CLASS, "font-sans");

export const PLATFORM_HEADER_TABS_LIST_CLASS =
  "h-[42px] shrink-0 justify-start gap-5 bg-transparent p-0 group-data-[orientation=horizontal]/tabs:h-[42px]";

export function PlatformAdminPageHeader({
  title,
  badge,
  description,
  actions,
  children,
}: {
  title: ReactNode;
  badge?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header
      className={cn(
        "relative flex shrink-0 flex-col overflow-hidden",
        children
          ? "shadow-[inset_0_-1px_0_var(--color-separator)]"
          : "border-b border-separator",
      )}
    >
      <div
        aria-hidden
        className="tile-dots pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_55%)]"
      />
      <div
        className={cn(
          "relative flex flex-col gap-2 px-5 pt-5",
          children ? "pb-3.5" : "pb-5",
        )}
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-8">
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex min-w-0 items-center gap-2.5">
              {typeof title === "string" ? (
                <h1
                  title={title}
                  className="truncate font-sans text-h3 leading-[34px] font-medium tracking-[-0.03em] text-foreground"
                >
                  {title}
                </h1>
              ) : (
                title
              )}
              {badge}
            </div>
            {description ? (
              <div className="text-body-m leading-[19px] text-muted-foreground">
                {description}
              </div>
            ) : null}
          </div>
          {actions ? (
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {actions}
            </div>
          ) : null}
        </div>
      </div>
      {children ? (
        <div className="relative flex items-center overflow-x-auto px-5">
          {children}
        </div>
      ) : null}
    </header>
  );
}

export function PlatformAdminTab({
  value,
  label,
  icon,
  count,
}: {
  value: string;
  label: string;
  icon?: IconSvgElement;
  count?: number;
}) {
  return (
    <TabsTrigger value={value} className={HEADER_TAB_TRIGGER_CLASS}>
      {icon ? <Icon icon={icon} size={14} strokeWidth={1.7} /> : null}
      <ProductTabLabel>{label}</ProductTabLabel>
      {typeof count === "number" ? (
        <span className={TAB_COUNT_CLASS}>{count}</span>
      ) : null}
    </TabsTrigger>
  );
}

const NAV_LINKS = [
  { href: "/platform-admin", label: "Overview", icon: DashboardSquare01Icon },
  { href: "/platform-admin/workspaces", label: "Workspaces", icon: NewOfficeIcon },
];

const NAV_LINK_CLASS =
  "relative flex h-[42px] shrink-0 items-center gap-1.5 px-[2px] text-body-s leading-4 text-muted-foreground outline-none transition-colors duration-150 ease-out after:absolute after:inset-x-0 after:bottom-0 after:z-10 after:h-0.5 after:bg-foreground after:opacity-0 hover:text-foreground focus-visible:text-foreground aria-[current=page]:font-medium aria-[current=page]:text-foreground aria-[current=page]:after:opacity-100";

export function PlatformAdminNavTabs() {
  const pathname = usePathname();
  const { data } = useGetPlatformSummary();

  return (
    <nav aria-label="Platform admin" className="flex h-[42px] items-center gap-5">
      {NAV_LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          aria-current={pathname === link.href ? "page" : undefined}
          className={NAV_LINK_CLASS}
        >
          <Icon icon={link.icon} size={14} strokeWidth={1.7} />
          <ProductTabLabel>{link.label}</ProductTabLabel>
          {link.href === "/platform-admin/workspaces" && typeof data?.totalWorkspaces === "number" ? (
            <span className={TAB_COUNT_CLASS}>{data.totalWorkspaces}</span>
          ) : null}
        </Link>
      ))}
    </nav>
  );
}

export function PlatformLogsButton({ workspaceId }: { workspaceId?: string }) {
  return (
    <PlatformAuditLogsSheet
      workspaceId={workspaceId}
      title={workspaceId ? "Workspace audit logs" : "Platform audit logs"}
      tooltip={
        workspaceId
          ? "Admin and system activity for this workspace."
          : "Track admin actions, access checks, and changes across the platform."
      }
      trigger={
        <Button type="button" variant="outline" className={cn(SECONDARY_ACTION_CLASS, "gap-1.5")}>
          <Icon icon={ProfileIcon} size={14} strokeWidth={1.8} className="text-icon" />
          Logs
        </Button>
      }
    />
  );
}

export function PlatformBillingChip({
  status,
  pastDue,
}: {
  status: BillingAccountStatus | "not_set";
  pastDue?: boolean | null;
}) {
  return (
    <SettingsDotChip tone={getBillingStatusTone(status, pastDue)}>
      {getBillingStatusLabel(status, pastDue)}
    </SettingsDotChip>
  );
}

export type PlatformStat = {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  hintTone?: "warning" | "destructive";
};

export function PlatformStatGrid({
  stats,
  isLoading,
}: {
  stats: PlatformStat[];
  isLoading?: boolean;
}) {
  return (
    <div
      className={cn(
        WORKSPACE_PANEL_CLASS,
        "grid shrink-0 grid-cols-2",
        stats.length === 5 ? "lg:grid-cols-5" : "lg:grid-cols-4",
      )}
    >
      {stats.map((stat) => (
        <div
          key={stat.label}
          className={cn(
            "flex min-w-0 flex-col gap-1.5 border-separator px-5 py-[18px] max-lg:not-last:odd:border-r lg:not-last:border-r",
            stats.length % 2 === 0
              ? "max-lg:[&:not(:nth-last-child(-n+2))]:border-b"
              : "max-lg:not-last:border-b max-lg:last:col-span-2",
          )}
        >
          <span className="text-label leading-4 text-muted-foreground">{stat.label}</span>
          {isLoading ? (
            <>
              <Skeleton className="h-[30px] w-14 rounded" />
              {stat.hint ? <Skeleton className="h-4 w-28 rounded" /> : null}
            </>
          ) : (
            <>
              <div className="font-sans text-[26px] leading-[30px] font-semibold text-foreground tabular-nums">
                {stat.value}
              </div>
              {stat.hint ? (
                <span
                  className={cn(
                    "truncate text-label leading-4 text-muted-foreground",
                    stat.hintTone === "warning" && "font-medium text-warning-strong",
                    stat.hintTone === "destructive" && "font-medium text-destructive",
                  )}
                >
                  {stat.hint}
                </span>
              ) : null}
            </>
          )}
        </div>
      ))}
    </div>
  );
}

export function PlatformStatGridSkeleton({ count }: { count: 4 | 5 }) {
  return (
    <div
      className={cn(
        WORKSPACE_PANEL_CLASS,
        "grid shrink-0 grid-cols-2",
        count === 5 ? "lg:grid-cols-5" : "lg:grid-cols-4",
      )}
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className={cn(
            "flex min-w-0 flex-col gap-1.5 border-separator px-5 py-[18px] max-lg:not-last:odd:border-r lg:not-last:border-r",
            count % 2 === 0
              ? "max-lg:[&:not(:nth-last-child(-n+2))]:border-b"
              : "max-lg:not-last:border-b max-lg:last:col-span-2",
          )}
        >
          <Skeleton className="h-4 w-24 rounded" />
          <Skeleton className="h-[30px] w-14 rounded" />
          <Skeleton className="h-4 w-28 rounded" />
        </div>
      ))}
    </div>
  );
}

export function PlatformWorkspaceTile({
  name,
  logo,
}: {
  name: string;
  logo?: string | null;
}) {
  const logoSrc = logo ? resolveAssetUrl(logo) : "";

  return (
    <Avatar className="size-7 shrink-0 rounded-[7px] border border-stroke-primary bg-card dark:border-edge-2">
      {logoSrc ? (
        <AvatarImage src={logoSrc} alt={name} className="object-contain p-0.5" />
      ) : null}
      <AvatarFallback className="rounded-[7px] bg-muted font-sans text-caption leading-[14px] font-semibold text-foreground dark:bg-surface-3">
        {getInitials(name)}
      </AvatarFallback>
    </Avatar>
  );
}

export const PLATFORM_TABLE_HEADER_CLASS = "border-y border-separator bg-muted/60";
export const PLATFORM_TABLE_HEAD_CLASS =
  "h-9 px-3 py-0 text-label leading-4 font-medium text-muted-foreground first:pl-4 last:pr-4";
export const PLATFORM_TABLE_ROW_CLASS =
  "h-14 border-b border-separator transition-colors duration-150 ease-out last:border-b-0 hover:bg-subtle dark:hover:bg-surface-2";
export const PLATFORM_TABLE_CELL_CLASS = "px-3 py-2 first:pl-4 last:pr-4";

export function PlatformWorkspacesTableBodySkeleton({
  showCadence = false,
  rowCount = 5,
}: {
  showCadence?: boolean;
  rowCount?: number;
}) {
  return (
    <>
      {Array.from({ length: rowCount }).map((_, index) => (
        <TableRow
          key={index}
          className="h-14 border-b border-separator last:border-b-0 hover:bg-transparent"
        >
          <TableCell className={PLATFORM_TABLE_CELL_CLASS}>
            {index === 0 ? (
              <span role="status" className="sr-only">
                Loading…
              </span>
            ) : null}
            <div aria-hidden="true" className="flex items-center gap-2.5">
              <Skeleton className="size-7 shrink-0 rounded-[7px]" />
              <Skeleton className="h-3.5 w-32 rounded" />
            </div>
          </TableCell>
          <TableCell className={PLATFORM_TABLE_CELL_CLASS}>
            <Skeleton aria-hidden="true" className="h-3.5 w-28 rounded" />
          </TableCell>
          <TableCell className={PLATFORM_TABLE_CELL_CLASS}>
            <Skeleton aria-hidden="true" className="h-3.5 w-7 rounded" />
          </TableCell>
          <TableCell className={PLATFORM_TABLE_CELL_CLASS}>
            <Skeleton aria-hidden="true" className="h-6 w-20 rounded-sm" />
          </TableCell>
          <TableCell className={PLATFORM_TABLE_CELL_CLASS}>
            <Skeleton aria-hidden="true" className="h-6 w-20 rounded-sm" />
          </TableCell>
          {showCadence ? (
            <TableCell className={PLATFORM_TABLE_CELL_CLASS}>
              <Skeleton aria-hidden="true" className="h-3.5 w-16 rounded" />
            </TableCell>
          ) : null}
          <TableCell className={PLATFORM_TABLE_CELL_CLASS}>
            <div aria-hidden="true" className="flex justify-end">
              <Skeleton className="size-7 rounded-sm" />
            </div>
          </TableCell>
        </TableRow>
      ))}
    </>
  );
}

export function PlatformPanelTitle({
  title,
  count,
}: {
  title: string;
  count?: number;
}) {
  return (
    <div className="flex items-center gap-2.5">
      <h2 className="text-body-m leading-[18px] font-semibold text-foreground">{title}</h2>
      {typeof count === "number" ? (
        <span className="rounded-sm bg-muted px-[7px] text-label leading-5 font-medium text-muted-foreground tabular-nums dark:bg-surface-3">
          {count}
        </span>
      ) : null}
    </div>
  );
}
