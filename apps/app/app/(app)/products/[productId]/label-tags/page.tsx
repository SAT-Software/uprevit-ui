"use client";

import { ErrorState } from "@/components/common/ErrorState";
import LabelTagsTabs, {
  LABEL_TAGS_HEADER,
} from "@/features/workspace/products/product/label-tags/labelTagsTabs";
import { useParams, useSearchParams } from "next/navigation";
import { useGetProductTabData } from "@/hooks/product/useGetProductTabData";
import { useGetProductDiffRedline } from "@/hooks/product/getProductDiffRedline";
import { LegendItem } from "@/features/workspace/products/product/label-tags/legendTypes";
import type { GetSingleTabResponse } from "@/types/product";
import {
  buildRedlineArray,
  withRedlineMeta,
  type WithRedlineMeta,
} from "@/utils/redlineArray";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import { ProductPageHeader } from "@/features/workspace/products/product/ProductTabPrimitives";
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

  const { data: diffData } = useGetProductDiffRedline(
    productId as string,
    compareVersionId,
  );
  const redline = isRedlineView ? diffData?.result : undefined;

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
  const labelTagsData: WithRedlineMeta<LabelTagItem>[] = redline
    ? withRedlineMeta(
        buildRedlineArray(
          redline.base_version.label_tags.data as LabelTagItem[],
          redline.next_version.label_tags.data as LabelTagItem[],
        ),
      )
    : (labelTagsTabData?.data ?? []);

  return (
    <div className="flex flex-1 min-h-0 flex-col overflow-hidden">
      <LabelTagsTabs
        labelTagsData={labelTagsData}
        productId={productId}
        isContentLocked={isContentLocked}
        isRedlineView={isRedlineView}
      />
    </div>
  );
}
