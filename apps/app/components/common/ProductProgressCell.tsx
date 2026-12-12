"use client";

import {
  formatShortDate,
  formatShortName,
  getAuditEntries,
} from "@/features/workspace/common/WorkspaceListPrimitives";
import {
  getCompletedProductTabs,
  PRODUCT_TABS,
  type ProductTabCompletion,
} from "@/lib/product-tabs";
import type { AuditLog } from "@/types/product";
import { ProductProgressHoverCard } from "./ProductProgressHoverCard";

function formatUpdatedFooter(
  dateValue?: string | Date | null,
  by?: string | null,
) {
  if (!dateValue) return undefined;
  const date = dateValue instanceof Date ? dateValue : new Date(dateValue);
  if (Number.isNaN(date.getTime())) return undefined;

  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60_000);
  let when: string;
  if (diffMin < 1) {
    when = "just now";
  } else if (diffMin < 60) {
    when = `${diffMin}m ago`;
  } else if (diffMin < 60 * 24) {
    when = `${Math.floor(diffMin / 60)}h ago`;
  } else {
    when = formatShortDate(date);
  }

  const shortBy = formatShortName(by);
  return shortBy ? `Updated ${when} by ${shortBy}` : `Updated ${when}`;
}

export function ProductProgressCell({
  product,
}: {
  product: ProductTabCompletion & {
    _id?: string;
    status?: string;
    complete_count?: number;
    product_name: string;
    modifiedOn?: string;
    modifiedBy?: string;
    createdOn?: string;
    createdBy?: string;
    auditLogs?: Array<AuditLog>;
  };
}) {
  const progress = product.complete_count || 0;
  const percentage = Math.max(0, Math.min(100, Math.round(progress)));
  const completedSlugs = new Set(getCompletedProductTabs(product));
  const { updatedLog, createdLog } = getAuditEntries(product.auditLogs);
  const updatedAt =
    product.modifiedOn ??
    updatedLog?.actionAt ??
    product.createdOn ??
    createdLog?.actionAt;
  const updatedBy =
    product.modifiedBy ??
    updatedLog?.actionBy ??
    product.createdBy ??
    createdLog?.actionBy;

  const tabs = PRODUCT_TABS.map((tab) => ({
    slug: tab.slug,
    label: tab.label,
    completed: completedSlugs.has(tab.slug),
  }));

  return (
    <ProductProgressHoverCard
      percentage={percentage}
      colorClass="stroke-primary"
      size={18}
      strokeWidth={2}
      progress={progress}
      product_name={product.product_name}
      tabsCompleted={completedSlugs.size}
      totalTabs={PRODUCT_TABS.length}
      tabs={tabs}
      updatedLabel={formatUpdatedFooter(updatedAt, updatedBy)}
      href={
        product._id ? `/products/${product._id}/product-information` : undefined
      }
    />
  );
}
