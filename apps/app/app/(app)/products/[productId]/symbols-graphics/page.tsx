"use client";

import { ErrorState } from "@/components/common/ErrorState";
import { Alert01Icon } from "@hugeicons/core-free-icons";
import SchematicsSymbolsTabs, {
  SYMBOLS_GRAPHICS_HEADER,
} from "@/features/workspace/products/product/graphics-other-components/SchematicsSymbolsTabs";
import {
  PRODUCT_TABS_LIST_CLASS,
  ProductPageHeader,
  ProductRedlineBanner,
} from "@/features/workspace/products/product/ProductTabPrimitives";
import { WORKSPACE_PANEL_CLASS } from "@/features/workspace/common/WorkspaceListPrimitives";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import { cn } from "@uprevit/ui/lib/utils";
import { useParams, useSearchParams } from "next/navigation";
import { useGetProductTabData } from "@/hooks/product/useGetProductTabData";
import { useGetProductDiffRedline } from "@/hooks/product/getProductDiffRedline";
import type { DiffItem } from "@/utils/deepDiff";
import { countChangedRedlineItems } from "@/utils/redlineCounts";
import { buildRedlineArray, type RedlineStatus } from "@/utils/redlineArray";
import { useProductAccess } from "@/hooks/product/useProductAccess";

interface SymbolGraphicItem {
  _id: string;
  image: string;
  key?: string;
  text: string;
  description: string;
  text_present: boolean;
  label_presence: string[];
  entity: string;
  count?: number;
  standard_symbol_id?: string;
  standard_ref_number?: string;
  _redlineStatus?: RedlineStatus;
  _redlineDiffs?: DiffItem[];
  _redlineId?: string;
  _redlineBaseImage?: string;
}

export default function Page() {
  const { productId } = useParams<{ productId: string }>();
  const searchParams = useSearchParams();
  const compareVersionId = searchParams.get("compareVersion");
  const isRedlineView = !!compareVersionId;

  const { data, isPending: isLoading, error, refetch } = useGetProductTabData(
    productId as string,
    "all-tabs",
  );

  const { data: diffData, isLoading: isLoadingDiff } = useGetProductDiffRedline(
    productId as string,
    compareVersionId,
  );

  const { canEdit } = useProductAccess();
  const isContentLocked = !canEdit;

  if (isLoading) {
    return (
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <ProductPageHeader {...SYMBOLS_GRAPHICS_HEADER} className="border-b-0" />
        <div className={cn(PRODUCT_TABS_LIST_CLASS, "pb-2.5")}>
          {[56, 72, 60, 112].map((width) => (
            <Skeleton key={width} className="h-4" style={{ width }} />
          ))}
        </div>
        <div className="px-5 pt-4 pb-6">
          <div className={WORKSPACE_PANEL_CLASS}>
            <div className="flex h-12 items-center gap-2 px-3">
              <Skeleton className="h-7 w-[220px] rounded-sm" />
              <Skeleton className="size-7 rounded-sm" />
            </div>
            <div className="h-9 border-y border-separator bg-muted/60" />
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex h-[60px] items-center gap-4 border-b border-separator px-4 last:border-b-0">
                <Skeleton className="size-10 rounded-lg" />
                <Skeleton className="h-4 flex-1" />
                <Skeleton className="h-[22px] w-12 rounded-sm" />
                <Skeleton className="h-4 w-40" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <ProductPageHeader {...SYMBOLS_GRAPHICS_HEADER} />
        <div className="px-5 pt-4 pb-6">
          <ErrorState
            variant="panel"
            icon={Alert01Icon}
            title="Failed to load symbols & graphics"
            onRetry={() => refetch()}
            className="min-h-64 w-full"
          />
        </div>
      </div>
    );
  }

  const currentSymbolsGraphics =
    (data?.result?.data?.symbols_graphics?.data as SymbolGraphicItem[]) || [];
  const hasDiffVersions = Boolean(
    diffData?.result?.base_version && diffData?.result?.next_version,
  );
  const baseSymbolsGraphics = (
    hasDiffVersions
      ? (diffData?.result?.base_version?.symbols_graphics?.data ?? [])
      : []
  ) as SymbolGraphicItem[];
  const nextSymbolsGraphics = (
    hasDiffVersions
      ? (diffData?.result?.next_version?.symbols_graphics?.data ??
        currentSymbolsGraphics)
      : currentSymbolsGraphics
  ) as SymbolGraphicItem[];
  const symbolsGraphicsRedlineItems =
    isRedlineView && hasDiffVersions
      ? buildRedlineArray(baseSymbolsGraphics, nextSymbolsGraphics, {
          getId: (item) => item._id,
          getParentId: (item) => {
            const parentId = (item as { parent_id?: string | null }).parent_id;
            return parentId ? String(parentId) : undefined;
          },
        })
      : [];
  const symbolsGraphicsChangeCount = countChangedRedlineItems(
    symbolsGraphicsRedlineItems,
  );

  const symbolsGraphics = (() => {
    if (!isRedlineView || !hasDiffVersions) return currentSymbolsGraphics;

    return symbolsGraphicsRedlineItems
      .map((item) => {
        const dataItem = item.next ?? item.base;
        if (!dataItem) return null;
        return {
          ...dataItem,
          _redlineStatus: item.status,
          _redlineDiffs: item.diffs,
          _redlineId: item.id,
          _redlineBaseImage: item.base?.image,
        };
      })
      .filter(Boolean) as SymbolGraphicItem[];
  })();

  const entityGroups: Record<string, SymbolGraphicItem[]> = {};
  symbolsGraphics.forEach((item) => {
    const key = item.entity.toLowerCase();
    if (!entityGroups[key]) {
      entityGroups[key] = [];
    }
    entityGroups[key].push(item);
  });

  const schematicsData = (entityGroups["schematics"] || []).map((item) => ({
    id: item._id,
    componentName: item.text,
    componentDescription: item.description,
    componentImage: item.image,
    key: item.key,
    presentOnLabels: item.label_presence,
    _redlineStatus: item._redlineStatus,
    _redlineDiffs: item._redlineDiffs,
    _redlineId: item._redlineId,
    _redlineBaseImage: item._redlineBaseImage,
  }));

  const barcodesData = (entityGroups["barcodes"] || []).map((item) => ({
    id: item._id,
    componentName: item.text,
    componentDescription: item.description,
    componentImage: item.image,
    key: item.key,
    presentOnLabels: item.label_presence,
    count: item.count,
    _redlineStatus: item._redlineStatus,
    _redlineDiffs: item._redlineDiffs,
    _redlineId: item._redlineId,
    _redlineBaseImage: item._redlineBaseImage,
  }));

  const otherComponentsData = (entityGroups["other components"] || []).map(
    (item) => ({
      id: item._id,
      componentName: item.text,
      componentDescription: item.description,
      componentImage: item.image,
      key: item.key,
      presentOnLabels: item.label_presence,
      _redlineStatus: item._redlineStatus,
      _redlineDiffs: item._redlineDiffs,
      _redlineId: item._redlineId,
      _redlineBaseImage: item._redlineBaseImage,
    }),
  );

  const symbolsData = [...(entityGroups["symbols"] || [])].map((item) => ({
    id: item._id,
    componentName: item.text,
    componentImage: item.image,
    key: item.key,
    symbolsTextPresent: item.label_presence,
    textPresent: item.text_present,
    standard_symbol_id: item.standard_symbol_id,
    standard_ref_number: item.standard_ref_number,
    _redlineStatus: item._redlineStatus,
    _redlineDiffs: item._redlineDiffs,
    _redlineId: item._redlineId,
    _redlineBaseImage: item._redlineBaseImage,
  }));

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      {isRedlineView && (
        <ProductRedlineBanner
          isLoading={isLoadingDiff}
          changeCount={symbolsGraphicsChangeCount}
          section="Symbols & Graphics"
        />
      )}
      <SchematicsSymbolsTabs
        schematicsData={schematicsData}
        barcodesData={barcodesData}
        otherComponentsData={otherComponentsData}
        symbolsData={symbolsData}
        productId={productId as string}
        isContentLocked={isContentLocked}
        isRedlineView={isRedlineView}
      />
    </div>
  );
}
