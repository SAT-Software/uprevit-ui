"use client";

import { ErrorState } from "@/components/common/ErrorState";
import { useParams, useSearchParams } from "next/navigation";

import { ComplianceLanguagesSection } from "@/features/workspace/products/product/compliance-information/ComplianceLanguagesSection";
import { ComplianceStandardsSection } from "@/features/workspace/products/product/compliance-information/ComplianceStandardsSection";
import { useGetProductDiffRedline } from "@/hooks/product/getProductDiffRedline";
import { useGetProductTabData } from "@/hooks/product/useGetProductTabData";
import { cn } from "@uprevit/ui/lib/utils";
import { countChangedRedlineItems } from "@/utils/redlineCounts";
import { buildRedlineArray, type WithRedlineMeta } from "@/utils/redlineArray";
import { Alert01Icon } from "@hugeicons/core-free-icons";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import { WORKSPACE_PANEL_CLASS } from "@/features/workspace/common/WorkspaceListPrimitives";
import {
  ProductPageHeader,
  ProductRedlineBanner,
} from "@/features/workspace/products/product/ProductTabPrimitives";
import type { ProductStatus } from "@/types/product";
import { useProductAccess } from "@/hooks/product/useProductAccess";

type ComplianceItem = {
  _id: string;
  standard: string;
  standard_description: string;
};

type LanguageItem = {
  code: string;
  name: string;
  country?: string;
};

type ComplianceTabsData = {
  compliance_information?: { data?: ComplianceItem[] };
  languages_information?: { data?: LanguageItem[] };
  product_information?: {
    product_data?: { data?: { status?: ProductStatus } };
  };
};

export default function Page() {
  const params = useParams<{ productId: string }>();
  const productId = params?.productId;
  const searchParams = useSearchParams();
  const compareVersionId = searchParams.get("compareVersion");
  const isRedlineView = !!compareVersionId;

  const { data, isPending: isLoading, error, refetch } = useGetProductTabData(
    productId,
    "all-tabs",
  );
  const { data: diffRedlineData, isLoading: diffRedlineLoading } =
    useGetProductDiffRedline(productId, compareVersionId);
  const { canEdit } = useProductAccess();

  const header = (
    <ProductPageHeader
      title="Compliance Information"
      description="Applicable regulatory standards and target labeling languages for this product version."
    />
  );

  if (isLoading) {
    return (
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        {header}
        <div className="flex flex-col gap-4 px-5 pt-4 pb-6">
          {[3, 4].map((cols) => (
            <div key={cols} className={WORKSPACE_PANEL_CLASS}>
              <div className="flex h-[50px] items-center justify-between border-b border-separator px-4">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-[30px] w-32 rounded-[7px]" />
              </div>
              <div className={cn("grid grid-cols-1", cols === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4")}>
                {Array.from({ length: cols }).map((_, item) => (
                  <div key={item} className="flex gap-3 p-4">
                    <Skeleton className="size-[30px] rounded-md" />
                    <div className="flex flex-1 flex-col gap-2">
                      <Skeleton className="h-4 w-28" />
                      <Skeleton className="h-3 w-full" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        {header}
        <div className="px-5 pt-4 pb-6">
          <ErrorState
            variant="panel"
            icon={Alert01Icon}
            title="Failed to load compliance details"
            onRetry={() => refetch()}
            className="min-h-64 w-full"
          />
        </div>
      </div>
    );
  }

  const allTabsData = (data as { result?: { data?: ComplianceTabsData } })
    ?.result?.data;
  const currentStandards = (allTabsData?.compliance_information?.data ??
    []) as unknown as ComplianceItem[];
  const currentLanguages = (allTabsData?.languages_information?.data ??
    []) as unknown as LanguageItem[];
  const hasDiffVersions = Boolean(
    diffRedlineData?.result?.base_version &&
    diffRedlineData?.result?.next_version,
  );

  const baseStandards = hasDiffVersions
    ? ((diffRedlineData?.result?.base_version?.compliance_information?.data ??
        []) as unknown as ComplianceItem[])
    : [];
  const nextStandards = hasDiffVersions
    ? ((diffRedlineData?.result?.next_version?.compliance_information?.data ??
        []) as unknown as ComplianceItem[])
    : [];
  const baseLanguages = hasDiffVersions
    ? ((diffRedlineData?.result?.base_version?.languages_information?.data ??
        []) as unknown as LanguageItem[])
    : [];
  const nextLanguages = hasDiffVersions
    ? ((diffRedlineData?.result?.next_version?.languages_information?.data ??
        []) as unknown as LanguageItem[])
    : [];
  const standardRedlineItems =
    isRedlineView && hasDiffVersions
      ? buildRedlineArray(baseStandards, nextStandards, {
          getId: (item) => item._id,
          getFallbackKey: (item) =>
            `${item.standard}-${item.standard_description}`,
        })
      : [];
  const languageRedlineItems =
    isRedlineView && hasDiffVersions
      ? buildRedlineArray(baseLanguages, nextLanguages, {
          getId: (item) => item.code,
          getFallbackKey: (item) =>
            `${item.code}-${item.name}-${item.country || ""}`,
        })
      : [];
  const complianceChangeCount =
    countChangedRedlineItems(standardRedlineItems) +
    countChangedRedlineItems(languageRedlineItems);

  const standards = (() => {
    if (!isRedlineView || !hasDiffVersions) {
      return currentStandards as WithRedlineMeta<ComplianceItem>[];
    }

    return standardRedlineItems
      .map((item) => {
        const itemData = item.next ?? item.base;
        if (!itemData) return null;

        return {
          ...(itemData as ComplianceItem),
          _redlineStatus: item.status,
          _redlineDiffs: item.diffs,
          _redlineId: item.id,
        };
      })
      .filter(Boolean) as WithRedlineMeta<ComplianceItem>[];
  })();

  const languages = (() => {
    if (!isRedlineView || !hasDiffVersions) {
      return currentLanguages as WithRedlineMeta<LanguageItem>[];
    }

    return languageRedlineItems
      .map((item) => {
        const itemData = item.next ?? item.base;
        if (!itemData) return null;

        return {
          ...(itemData as LanguageItem),
          _redlineStatus: item.status,
          _redlineDiffs: item.diffs,
          _redlineId: item.id,
        };
      })
      .filter(Boolean) as WithRedlineMeta<LanguageItem>[];
  })();

  const isContentLocked = !canEdit;

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      {isRedlineView && (
        <ProductRedlineBanner
          isLoading={diffRedlineLoading}
          changeCount={complianceChangeCount}
          section="Compliance Information"
        />
      )}
      {header}
      <div className="flex flex-col gap-4 px-5 pt-4 pb-6">
        <ComplianceStandardsSection
          productId={productId}
          standards={standards}
          isContentLocked={isContentLocked}
          isRedlineView={isRedlineView}
        />
        <ComplianceLanguagesSection
          productId={productId}
          languages={languages}
          currentLanguages={currentLanguages}
          isContentLocked={isContentLocked}
          isRedlineView={isRedlineView}
        />
      </div>
    </div>
  );
}
