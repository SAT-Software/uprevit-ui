"use client";

import { ErrorState } from "@/components/common/ErrorState";
import { Alert01Icon } from "@hugeicons/core-free-icons";
import ProductComponentDetailsTable from "@/features/workspace/products/product/component-details/ProductComponentDetailsTable";
import { useParams, useSearchParams } from "next/navigation";
import { useGetProductTabData } from "@/hooks/product/useGetProductTabData";
import { useGetProductDiffRedline } from "@/hooks/product/getProductDiffRedline";
import { buildRedlineArray, withRedlineMeta } from "@/utils/redlineArray";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import { WORKSPACE_PANEL_CLASS } from "@/features/workspace/common/WorkspaceListPrimitives";
import AddComponentDialog from "@/features/workspace/products/product/component-details/AddComponentDialog";
import { ProductPageHeader } from "@/features/workspace/products/product/ProductTabPrimitives";
import { useProductAccess } from "@/hooks/product/useProductAccess";

interface ComponentItem {
  _id: string;
  component_number: string;
  component_description: string;
  image: string;
  key?: string;
  label_type: string[];
  dimensions: string;
  component_type: string;
  print_direction?: string;
}

interface LabelComponentItem {
  _id: string;
  component_number: string;
  component_description: string;
  image: string;
  key?: string;
  label_type: string[];
  dimensions: string;
  component_type: string;
  print_direction?: string;
}

const mapComponentItem = (item: LabelComponentItem): ComponentItem => ({
  _id: item._id,
  component_number: item.component_number || "",
  image: item.image || "",
  key: item.key,
  component_description: item.component_description || "",
  label_type: item.label_type || [],
  dimensions: item.dimensions || "",
  component_type: item.component_type || "",
  print_direction: item.print_direction || "",
});

export default function Page() {
  const { productId } = useParams<{ productId: string }>();
  const searchParams = useSearchParams();
  const compareVersionId = searchParams.get("compareVersion");
  const isRedlineView = !!compareVersionId;

  const {
    data: componentsData,
    isPending: isLoading,
    error: componentsError,
    refetch,
  } = useGetProductTabData(productId as string, "label-components");

  const { data: diffData } = useGetProductDiffRedline(
    productId as string,
    compareVersionId,
  );
  const redline = isRedlineView ? diffData?.result : undefined;

  const { canEdit } = useProductAccess();
  const isContentLocked = !canEdit;

  const header = (
    <ProductPageHeader
      title="Label Components"
      description="Physical label substrates, component numbers, dimensions, and print specifications."
      actions={
        <AddComponentDialog
          productId={productId as string}
          isContentLocked={isContentLocked}
        />
      }
    />
  );

  if (isLoading) {
    return (
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        {header}
        <div className="px-5 pt-4 pb-6">
          <div className={WORKSPACE_PANEL_CLASS}>
            <div className="flex h-12 items-center gap-2 px-3">
              <Skeleton className="h-7 w-[220px] rounded-sm" />
              <Skeleton className="size-7 rounded-sm" />
            </div>
            <div className="h-9 border-y border-separator bg-muted/60" />
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex h-[58px] items-center gap-4 border-b border-separator px-4 last:border-b-0">
                <Skeleton className="size-[38px] rounded-md" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 flex-1" />
                <Skeleton className="h-4 w-20" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (componentsError && !componentsData) {
    return (
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        {header}
        <div className="px-5 pt-4 pb-6">
          <ErrorState
            variant="panel"
            icon={Alert01Icon}
            title="Failed to load label components"
            onRetry={() => refetch()}
            className="min-h-64 w-full"
          />
        </div>
      </div>
    );
  }

  const currentComponentsRaw = (componentsData?.result?.data?.data ??
    []) as LabelComponentItem[];
  const components = redline
    ? withRedlineMeta(
        buildRedlineArray(
          redline.base_version.label_components.data as LabelComponentItem[],
          redline.next_version.label_components.data as LabelComponentItem[],
        ),
      ).map(({ _redlineBase, ...row }) => ({
        ...row,
        ...mapComponentItem(row),
        _redlineBaseImage: _redlineBase?.image,
      }))
    : currentComponentsRaw.map(mapComponentItem);

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      {header}
      <div className="px-5 pt-4 pb-6">
        <ProductComponentDetailsTable
          data={components}
          isContentLocked={isContentLocked}
          isRedlineView={isRedlineView}
        />
      </div>
    </div>
  );
}
