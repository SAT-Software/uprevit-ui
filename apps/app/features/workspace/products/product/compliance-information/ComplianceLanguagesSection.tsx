"use client";

import { CountryFlag } from "@/components/common/CountryFlag";
import { RedlineStatusBadge } from "@/components/common/RedlineBadge";
import { RedlineValue } from "@/components/common/RedlineValue";
import ManageLanguagesDialog from "@/features/workspace/products/product/compliance-information/ManageLanguagesDialog";
import { createSyntheticDiff, type DiffItem } from "@/utils/deepDiff";
import { hasChangedRedlineStatus } from "@/utils/redlineCounts";
import type { WithRedlineMeta } from "@/utils/redlineArray";
import {
  redlineCardAdded,
  redlineCardModified,
  redlineCardRemoved,
} from "@/utils/redlineStyles";
import { GlobeIcon } from "@hugeicons/core-free-icons";
import { WORKSPACE_PANEL_CLASS } from "@/features/workspace/common/WorkspaceListPrimitives";
import {
  PRODUCT_CARD_HEADER_CLASS,
  PRODUCT_CARD_TITLE_CLASS,
  ProductCardEmptyState,
} from "../ProductTabPrimitives";
import { cn } from "@uprevit/ui/lib/utils";

type Language = {
  code: string;
  name: string;
  country?: string;
};

type ComplianceLanguagesSectionProps = {
  productId: string;
  languages: WithRedlineMeta<Language>[];
  currentLanguages: Language[];
  isContentLocked: boolean;
  isRedlineView: boolean;
};

export function ComplianceLanguagesSection({
  productId,
  languages,
  currentLanguages,
  isContentLocked,
  isRedlineView,
}: ComplianceLanguagesSectionProps) {
  const desktopFillerCount = (4 - (languages.length % 4)) % 4;
  const desktopEntries = [
    ...languages.map((item, itemIndex) => ({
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
        <h2 className={cn(PRODUCT_CARD_TITLE_CLASS, "text-[14.5px]")}>Languages</h2>
        <ManageLanguagesDialog
          productId={productId}
          selectedLanguages={currentLanguages}
          isContentLocked={isContentLocked}
        />
      </div>

      {languages.length === 0 ? (
        <ProductCardEmptyState
          icon={GlobeIcon}
          title="No languages selected"
          description="Select individual labeling languages or apply a regional market preset group."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {desktopEntries.map((entry, index) => {
            const isInLastDesktopRow = index >= desktopEntries.length - 4;
            const hasDesktopItemToTheRight = index % 4 !== 3;

            if (entry.type === "placeholder") {
              return (
                <div
                  key={`language-placeholder-${entry.fillerIndex}`}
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
            const isRemoved = itemStatus === "removed";
            const isLastItem = itemIndex === languages.length - 1;
            const showBadge = isRedlineView && hasChangedRedlineStatus(itemStatus);
            const countryValue = item.country?.trim() || "";

            const codeDiff: DiffItem | null = isRedlineView
              ? itemStatus === "added"
                ? createSyntheticDiff("code", "added", item.code)
                : itemStatus === "removed"
                  ? createSyntheticDiff("code", "removed", item.code)
                  : (item._redlineDiffs?.find((diff) => diff.path === "code") ??
                    null)
              : null;

            const nameDiff: DiffItem | null = isRedlineView
              ? itemStatus === "added"
                ? createSyntheticDiff("name", "added", item.name)
                : itemStatus === "removed"
                  ? createSyntheticDiff("name", "removed", item.name)
                  : (item._redlineDiffs?.find((diff) => diff.path === "name") ??
                    null)
              : null;

            const countryDiff: DiffItem | null = isRedlineView
              ? itemStatus === "added"
                ? countryValue
                  ? createSyntheticDiff("country", "added", countryValue)
                  : null
                : itemStatus === "removed"
                  ? countryValue
                    ? createSyntheticDiff("country", "removed", countryValue)
                    : null
                  : (item._redlineDiffs?.find(
                      (diff) => diff.path === "country",
                    ) ?? null)
              : null;

            return (
              <div
                key={item._redlineId ?? item.code}
                className={cn(
                  "relative flex items-center gap-2.5 px-4 py-[13px]",
                  !isLastItem && "border-b border-separator",
                  isInLastDesktopRow && "lg:border-b-0",
                  !isInLastDesktopRow && "lg:border-b lg:border-separator",
                  hasDesktopItemToTheRight && "lg:border-r lg:border-separator",
                  isRedlineView && itemStatus === "removed" && redlineCardRemoved,
                  isRedlineView && itemStatus === "added" && redlineCardAdded,
                  isRedlineView && itemStatus === "modified" && redlineCardModified,
                  (!isRedlineView || !hasAnyDiff) && "hover:bg-surface-hover",
                )}
              >
                {showBadge && <RedlineStatusBadge status={itemStatus} />}
                <CountryFlag country={item.country} />
                <span className="w-[22px] shrink-0 text-caption leading-[14px] text-muted-foreground">
                  <RedlineValue value={item.code} diff={codeDiff} isRedlineView={isRedlineView} />
                </span>
                <div className="flex min-w-0 flex-col gap-px">
                  <p
                    className={cn(
                      "truncate text-body-s leading-4 font-medium text-foreground",
                      isRedlineView && isRemoved && "text-diff-removed line-through",
                    )}
                  >
                    <RedlineValue value={item.name} diff={nameDiff} isRedlineView={isRedlineView} />
                  </p>
                  {(countryValue || countryDiff) && (
                    <p
                      className={cn(
                        "truncate text-caption leading-[14px] text-muted-foreground",
                        isRedlineView && isRemoved && "text-diff-removed line-through",
                      )}
                    >
                      <RedlineValue value={countryValue} diff={countryDiff} isRedlineView={isRedlineView} />
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
