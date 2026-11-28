"use client";

import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { MembersInlineTrigger, type User } from "@/components/common/MembersDialog";
import { getNextImageSrc } from "@/utils/isNextImageSrc";
import { Alert02Icon } from "@hugeicons/core-free-icons";
import { Icon, type IconProps } from "@uprevit/ui/components/common/Icon";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import Image from "next/image";
import Link from "next/link";
import {
  DashboardPanel,
  DashboardPanelHeader,
  DashboardViewAllLink,
} from "./DashboardPanel";

export const DASHBOARD_LIST_LIMIT = 3;

export type DashboardListItem = {
  id: string;
  href: string;
  title: string;
  subtitle?: string;
  image?: string;
  users: User[];
};

const LIST_BODY_CLASS = "min-h-[156px]";

function DashboardListRow({
  item,
  icon,
  location,
}: {
  item: DashboardListItem;
  icon: IconProps["icon"];
  location: string;
}) {
  const imageSrc = getNextImageSrc(item.image);

  return (
    <div className="relative flex h-[52px] items-center gap-3 border-b border-separator px-4 transition-colors duration-150 ease-out last:border-b-0 hover:bg-surface-hover">
      <span className="relative flex size-[30px] shrink-0 items-center justify-center overflow-hidden rounded-md border border-stroke-primary bg-muted text-fg-secondary">
        {imageSrc ? (
          <Image src={imageSrc} alt="" fill sizes="30px" className="object-cover" />
        ) : (
          <Icon icon={icon} size={16} strokeWidth={2} />
        )}
      </span>
      <Link
        href={item.href}
        className="flex min-w-0 flex-1 flex-col gap-0.5 outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-ring"
      >
        <span className="truncate text-body-s leading-4 font-medium text-foreground">
          {item.title}
        </span>
        {item.subtitle && (
          <span className="truncate text-label leading-4 text-icon">
            {item.subtitle}
          </span>
        )}
      </Link>
      <div className="relative shrink-0">
        <MembersInlineTrigger
          users={item.users}
          titlePrefix={item.title}
          location={location}
          max={2}
        />
      </div>
    </div>
  );
}

function DashboardListSkeleton() {
  return (
    <div className="flex h-[52px] items-center gap-3 border-b border-separator px-4 last:border-b-0">
      <Skeleton className="size-[30px] shrink-0 rounded-md" />
      <div className="flex flex-1 flex-col gap-1.5">
        <Skeleton className="h-3 w-2/5" />
        <Skeleton className="h-2.5 w-3/5" />
      </div>
      <div className="flex -space-x-1">
        <Skeleton className="size-6 rounded-full" />
        <Skeleton className="size-6 rounded-full" />
        <Skeleton className="size-6 rounded-full" />
      </div>
    </div>
  );
}

export function DashboardListCard({
  title,
  href,
  icon,
  location,
  items,
  isLoading,
  isError,
  onRetry,
  emptyTitle,
  emptyDescription,
  emptyAction,
}: {
  title: string;
  href: string;
  icon: IconProps["icon"];
  location: string;
  items: DashboardListItem[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  emptyTitle: string;
  emptyDescription: string;
  emptyAction?: React.ReactNode;
}) {
  function renderBody() {
    if (isLoading) {
      return Array.from({ length: DASHBOARD_LIST_LIMIT }, (_, index) => (
        <DashboardListSkeleton key={index} />
      ));
    }

    if (isError) {
      return (
        <ErrorState
          variant="panel"
          embedded
          icon={Alert02Icon}
          title={`Couldn't load ${title.toLowerCase()}`}
          onRetry={onRetry}
          className={`${LIST_BODY_CLASS} bg-transparent`}
        />
      );
    }

    if (items.length === 0) {
      return (
        <EmptyState
          embedded
          icon={icon}
          title={emptyTitle}
          description={emptyDescription}
          action={emptyAction}
          className={`${LIST_BODY_CLASS} py-4 md:p-4`}
        />
      );
    }

    return items.map((item) => (
      <DashboardListRow
        key={item.id}
        item={item}
        icon={icon}
        location={location}
      />
    ));
  }

  return (
    <DashboardPanel className="min-w-0 flex-1">
      <DashboardPanelHeader title={title}>
        <DashboardViewAllLink href={href} label={`View all ${title.toLowerCase()}`} />
      </DashboardPanelHeader>
      <div className={`flex flex-col ${LIST_BODY_CLASS}`}>{renderBody()}</div>
    </DashboardPanel>
  );
}
