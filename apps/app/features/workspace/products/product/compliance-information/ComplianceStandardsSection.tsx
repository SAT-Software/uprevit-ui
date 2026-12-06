"use client";

import { RedlineStatusBadge } from "@/components/common/RedlineBadge";
import { RedlineValue } from "@/components/common/RedlineValue";
import AddStandardDialog from "@/features/workspace/products/product/compliance-information/AddStandardDialog";
import { ComplianceStandardActions } from "./ComplianceStandardActions";
import { createSyntheticDiff, type DiffItem } from "@/utils/deepDiff";
import { hasChangedRedlineStatus } from "@/utils/redlineCounts";
import type { WithRedlineMeta } from "@/utils/redlineArray";
import {
  redlineCardAdded,
  redlineCardModified,
  redlineCardRemoved,
  redlineFieldHighlightAdded,
  redlineFieldHighlightModified,
  redlineFieldHighlightRemoved,
} from "@/utils/redlineStyles";
import { SecurityCheckIcon, TaskDone01Icon } from "@hugeicons/core-free-icons";
import { WORKSPACE_PANEL_CLASS } from "@/features/workspace/common/WorkspaceListPrimitives";
import {
  PRODUCT_CARD_HEADER_CLASS,
  PRODUCT_CARD_TITLE_CLASS,
  ProductCardEmptyState,
} from "../ProductTabPrimitives";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { cn } from "@uprevit/ui/lib/utils";

type ComplianceStandard = {
  _id: string;
  standard: string;
  standard_description: string;
};

type ComplianceStandardsSectionProps = {
  productId: string;
  standards: WithRedlineMeta<ComplianceStandard>[];
  isContentLocked: boolean;
  isRedlineView: boolean;
};

export function ComplianceStandardsSection({
  productId,
  standards,
  isContentLocked,
  isRedlineView,
}: ComplianceStandardsSectionProps) {
  const desktopFillerCount = (3 - (standards.length % 3)) % 3;
  const desktopEntries = [
    ...standards.map((item, itemIndex) => ({
      type: "item" as const,
      item,
      itemIndex,
    })),
    ...Array.from({ length: desktopFillerCount }, (_, fillerIndex) => ({
      type: "placeholder" as const,
      fillerIndex,
    })),
  ];

  return (
    <section className={WORKSPACE_PANEL_CLASS}>
      <div className={cn(PRODUCT_CARD_HEADER_CLASS, "h-[50px] px-4")}>
        <h2 className={cn(PRODUCT_CARD_TITLE_CLASS, "text-[14.5px]")}>
          Compliance Standards
        </h2>
        <AddStandardDialog productId={productId} isContentLocked={isContentLocked} />
      </div>

      {standards.length === 0 ? (
        <ProductCardEmptyState
          icon={SecurityCheckIcon}
          title="No compliance standards added"
          description="Add ISO, IEC, or regional regulatory standards applicable to this product."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {desktopEntries.map((entry, index) => {
            const isInLastDesktopRow = index >= desktopEntries.length - 3;
            const hasDesktopItemToTheRight = index % 3 !== 2;

            if (entry.type === "placeholder") {
              return (
                <div
                  key={`standard-placeholder-${entry.fillerIndex}`}
                  aria-hidden="true"
                  className={cn(
                    "hidden lg:block",
                    !isInLastDesktopRow && "lg:border-b lg:border-separator",
                    hasDesktopItemToTheRight && "lg:border-r lg:border-separator",
                  )}
                />
              );
            }

            const { item, itemIndex } = entry;
            const itemStatus = item._redlineStatus;
            const hasAnyDiff = Boolean(itemStatus) && itemStatus !== "unchanged";
            const isAdded = itemStatus === "added";
            const isRemoved = itemStatus === "removed";
            const isModified = itemStatus === "modified";
            const isLastItem = itemIndex === standards.length - 1;

            const standardDiff: DiffItem | null = isRedlineView
              ? itemStatus === "added"
                ? createSyntheticDiff("standard", "added", item.standard)
                : itemStatus === "removed"
                  ? createSyntheticDiff("standard", "removed", item.standard)
                  : (item._redlineDiffs?.find(
                      (diff) => diff.path === "standard",
                    ) ?? null)
              : null;

            const descriptionDiff: DiffItem | null = isRedlineView
              ? itemStatus === "added"
                ? createSyntheticDiff(
                    "standard_description",
                    "added",
                    item.standard_description,
                  )
                : itemStatus === "removed"
                  ? createSyntheticDiff(
                      "standard_description",
                      "removed",
                      item.standard_description,
                    )
                  : (item._redlineDiffs?.find(
                      (diff) => diff.path === "standard_description",
                    ) ?? null)
              : null;

            const showBadge = isRedlineView && hasChangedRedlineStatus(itemStatus);

            return (
              <div
                key={item._redlineId ?? item._id}
                className={cn(
                  "relative flex gap-3 p-4",
                  !isLastItem && "border-b border-separator",
                  isInLastDesktopRow && "lg:border-b-0",
                  !isInLastDesktopRow && "lg:border-b lg:border-separator",
                  hasDesktopItemToTheRight && "lg:border-r lg:border-separator",
                  isRedlineView && isRemoved && redlineCardRemoved,
                  isRedlineView && isAdded && redlineCardAdded,
                  isRedlineView && isModified && redlineCardModified,
                  (!isRedlineView || !hasAnyDiff) && "hover:bg-surface-hover",
                )}
              >
                {showBadge && <RedlineStatusBadge status={itemStatus} />}

                <div className="flex size-[30px] shrink-0 items-center justify-center rounded-md border border-stroke-primary bg-muted">
                  <Icon
                    icon={TaskDone01Icon}
                    size={14}
                    strokeWidth={1.8}
                    className={cn(
                      "text-muted-foreground",
                      isRedlineView && isRemoved && redlineFieldHighlightRemoved,
                      isRedlineView && isAdded && redlineFieldHighlightAdded,
                      isRedlineView && isModified && redlineFieldHighlightModified,
                    )}
                  />
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <p
                      className={cn(
                        "min-w-0 text-[13.5px] leading-[18px] font-semibold break-words text-foreground",
                        isRedlineView && isRemoved && "text-diff-removed line-through",
                      )}
                    >
                      <RedlineValue
                        value={item.standard}
                        diff={standardDiff}
                        isRedlineView={isRedlineView}
                      />
                    </p>
                    {!isRemoved && (
                      <ComplianceStandardActions
                        productId={productId}
                        standard={item}
                        isContentLocked={isContentLocked}
                      />
                    )}
                  </div>
                  <p
                    className={cn(
                      "line-clamp-3 text-[12.5px] leading-[18px] break-words text-muted-foreground",
                      isRedlineView && isRemoved && "text-diff-removed line-through",
                    )}
                  >
                    <RedlineValue
                      value={item.standard_description || "No description provided."}
                      diff={descriptionDiff}
                      isRedlineView={isRedlineView}
                    />
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
