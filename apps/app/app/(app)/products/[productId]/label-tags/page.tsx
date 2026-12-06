"use client";

import { ErrorState } from "@/components/common/ErrorState";
import LabelTagsTabs, {
  LABEL_TAGS_HEADER,
} from "@/features/workspace/products/product/label-tags/labelTagsTabs";
import { useParams, useSearchParams } from "next/navigation";
import { useGetProductTabData } from "@/hooks/product/useGetProductTabData";
import { useGetProductDiffRedline } from "@/hooks/product/getProductDiffRedline";
import { LegendItem } from "@/features/workspace/products/product/label-tags/legendTypes";
import type { DiffItem } from "@/utils/deepDiff";
import { countChangedRedlineItems } from "@/utils/redlineCounts";
import type { GetSingleTabResponse } from "@/types/product";
import { buildRedlineArray, type RedlineStatus } from "@/utils/redlineArray";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import {
  ProductPageHeader,
  ProductRedlineBanner,
} from "@/features/workspace/products/product/ProductTabPrimitives";
import { Alert01Icon } from "@hugeicons/core-free-icons";
import { useProductAccess } from "@/hooks/product/useProductAccess";

interface LabelTagItem {
  _id: string;
  name?: string;
  description?: string;
  type?: string;
  image?: string;
  key?: string;
  tagged_image?: string;
  tagged_image_key?: string;
  legend_items?: LegendItem[];
  parent_id?: string | null;
  _redlineStatus?: RedlineStatus;
  _redlineDiffs?: DiffItem[];
  _redlineId?: string;
  _redlineBaseImage?: string;
  _redlineNextImage?: string;
}

type LabelTagsResponse = GetSingleTabResponse<LabelTagItem[]>;

export default function Page() {
  const { productId } = useParams<{ productId: string }>();
  const searchParams = useSearchParams();
  const compareVersionId = searchParams.get("compareVersion");
  const isRedlineView = !!compareVersionId;

  const { data, isPending: isLoading, error, refetch } = useGetProductTabData(
    productId as string,
    "label-tags",
  );

  const { data: diffData, isLoading: isLoadingDiff } = useGetProductDiffRedline(
    productId as string,
    compareVersionId,
  );

  const { canEdit } = useProductAccess();
  const isContentLocked = !canEdit;

  if (isLoading) {
    return (
      <div className="flex flex-1 min-h-0 flex-col overflow-hidden">
        <ProductPageHeader {...LABEL_TAGS_HEADER} className="pt-4 pb-3.5" />
        <div className="flex h-[44px] shrink-0 items-center justify-between gap-4 border-b border-separator bg-background px-5">
          <div className="flex items-center gap-5">
            {[48, 52, 64].map((width) => (
              <Skeleton key={width} className="h-4" style={{ width }} />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-7 w-16 rounded-sm" />
            <Skeleton className="size-7 rounded-sm" />
          </div>
        </div>
        <div className="flex min-h-0 flex-1 overflow-hidden">
          <div className="flex-1 animate-pulse bg-muted/30" />
          <div className="hidden w-[272px] flex-col gap-2 border-l border-separator p-2.5 lg:flex">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-[46px] rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="flex flex-1 min-h-0 flex-col overflow-hidden">
        <ProductPageHeader {...LABEL_TAGS_HEADER} className="pt-4 pb-3.5" />
        <div className="px-5 pt-4 pb-6">
          <ErrorState
            variant="panel"
            icon={Alert01Icon}
            title="Failed to load label tags"
            onRetry={() => refetch()}
            className="min-h-64 w-full"
          />
        </div>
      </div>
    );
  }

  const labelTagsTabData = (data as LabelTagsResponse | undefined)?.result
    ?.data;
  const currentLabelTags = labelTagsTabData?.data ?? [];
  const hasDiffVersions = Boolean(
    diffData?.result?.base_version && diffData?.result?.next_version,
  );
  const baseLabelTags = hasDiffVersions
    ? ((diffData?.result?.base_version?.label_tags?.data ??
        []) as LabelTagItem[])
    : [];
  const nextLabelTags = hasDiffVersions
    ? ((diffData?.result?.next_version?.label_tags?.data ??
        []) as LabelTagItem[])
    : [];
  const labelTagRedlineItems =
    isRedlineView && hasDiffVersions
      ? buildRedlineArray(baseLabelTags, nextLabelTags, {
          getId: (item) => item._id,
          getParentId: (item) => {
            const parentId = (item as { parent_id?: string | null }).parent_id;
            return parentId ? String(parentId) : undefined;
          },
        })
      : [];
  const labelTagsChangeCount = countChangedRedlineItems(labelTagRedlineItems);

  const labelTagsData: LabelTagItem[] = (() => {
    if (!isRedlineView || !hasDiffVersions) return currentLabelTags;

    return labelTagRedlineItems
      .map((item) => {
        const dataItem = item.next ?? item.base;
        if (!dataItem) return null;
        return {
          ...dataItem,
          _redlineStatus: item.status,
          _redlineDiffs: item.diffs,
          _redlineId: item.id,
          _redlineBaseImage: item.base?.image,
          _redlineNextImage: item.next?.image,
        };
      })
      .filter(Boolean) as LabelTagItem[];
  })();

  return (
    <div className="flex flex-1 min-h-0 flex-col overflow-hidden">
      {isRedlineView && (
        <ProductRedlineBanner
          isLoading={isLoadingDiff}
          changeCount={labelTagsChangeCount}
          section="Label Tags"
        />
      )}
      <LabelTagsTabs
        labelTagsData={labelTagsData}
        productId={productId}
        isContentLocked={isContentLocked}
        isRedlineView={isRedlineView}
      />
    </div>
  );
}
