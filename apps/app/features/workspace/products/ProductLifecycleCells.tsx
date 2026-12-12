"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@uprevit/ui/components/ui/hover-card";
import { ProductStatusBadge } from "@/components/common/ProductStatusBadge";
import type {
  ProductActiveWorkflow,
  ProductReleasedVersion,
  ProductStatus,
} from "@/types/product";
import { PRODUCT_STATUS_LABELS } from "@/utils/product/product-lifecycle";

const LINK_CLASS_NAME =
  "rounded-sm font-ui tabular-nums text-label leading-4 font-medium text-foreground underline underline-offset-2 hover:text-fg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function LifecycleHoverCard({
  trigger,
  label,
  title,
  description,
  row,
}: {
  trigger: ReactNode;
  label: string;
  title: string;
  description: string;
  row?: { label: string; value: string; href: string };
}) {
  return (
    <div onClick={(event) => event.stopPropagation()}>
      <HoverCard openDelay={200} closeDelay={100}>
        <HoverCardTrigger asChild>
          <button
            type="button"
            aria-label={label}
            className="inline-flex cursor-pointer items-center gap-1 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {trigger}
          </button>
        </HoverCardTrigger>
        <HoverCardContent
          className="w-[288px] overflow-hidden rounded-xl border border-border bg-popover p-0 shadow-lg"
          align="start"
          sideOffset={6}
        >
          <div className="space-y-1 px-4 py-3">
            <p className="text-body-m leading-[18px] font-medium text-foreground">
              {title}
            </p>
            <p className="text-[12.5px] leading-[17px] text-muted-foreground">
              {description}
            </p>
          </div>
          {row ? (
            <div className="flex items-center justify-between gap-4 border-t border-separator px-4 py-2.5">
              <p className="text-label leading-4 text-muted-foreground">
                {row.label}
              </p>
              <Link href={row.href} className={LINK_CLASS_NAME}>
                {row.value}
              </Link>
            </div>
          ) : null}
        </HoverCardContent>
      </HoverCard>
    </div>
  );
}

export function ProductStatusCell({
  status,
  activeWorkflow,
}: {
  status?: ProductStatus;
  activeWorkflow?: ProductActiveWorkflow | null;
}) {
  if (!status) return null;
  const statusLabel = PRODUCT_STATUS_LABELS[status];

  return (
    <LifecycleHoverCard
      trigger={<ProductStatusBadge status={status} className="shrink-0" />}
      label={
        activeWorkflow
          ? `${statusLabel}, in workflow ${activeWorkflow.numberLabel}`
          : `${statusLabel}, not in a workflow`
      }
      title={statusLabel}
      description={
        activeWorkflow
          ? "This product is part of an active approval workflow."
          : "This product is not part of an active approval workflow."
      }
      row={
        activeWorkflow
          ? {
              label: "Workflow",
              value: activeWorkflow.numberLabel,
              href: `/workflows/${activeWorkflow.id}`,
            }
          : undefined
      }
    />
  );
}

export function ProductVersionCell({
  productId,
  version,
  releasedVersion,
}: {
  productId: string;
  version: number;
  releasedVersion?: ProductReleasedVersion | null;
}) {
  const isReleased = releasedVersion?.id === productId;
  const otherReleased =
    releasedVersion && !isReleased ? releasedVersion : null;

  return (
    <LifecycleHoverCard
      trigger={
        <span className="inline-flex h-5 shrink-0 items-center rounded-sm border border-stroke-primary bg-muted px-1.5 font-ui tabular-nums text-caption leading-4 text-fg-secondary dark:border-edge-2 dark:bg-surface-3">
          v{version}
        </span>
      }
      label={
        otherReleased
          ? `Version ${version}, v${otherReleased.version} is released`
          : `Version ${version}`
      }
      title={`Version ${version}`}
      description={
        isReleased
          ? "This is the released version of this product."
          : otherReleased
            ? "A different version of this product is currently released."
            : "No version of this product has been released yet."
      }
      row={
        otherReleased
          ? {
              label: "Released version",
              value: `v${otherReleased.version}`,
              href: `/products/${otherReleased.id}/product-information`,
            }
          : undefined
      }
    />
  );
}
