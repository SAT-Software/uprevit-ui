"use client";

import { ErrorState } from "@/components/common/ErrorState";
import { useParams, useSearchParams } from "next/navigation";

import { ComplianceLanguagesSection } from "@/features/workspace/products/product/compliance-information/ComplianceLanguagesSection";
import { ComplianceStandardsSection } from "@/features/workspace/products/product/compliance-information/ComplianceStandardsSection";
import { useGetProductDiffRedline } from "@/hooks/product/getProductDiffRedline";
import { useGetProductTabData } from "@/hooks/product/useGetProductTabData";
import { cn } from "@uprevit/ui/lib/utils";
import { withRedlineMeta, type WithRedlineMeta } from "@/utils/redlineArray";
import {
  buildLanguagesRedline,
  buildStandardsRedline,
} from "@/utils/product/product-redline";
import { Alert01Icon } from "@hugeicons/core-free-icons";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import { WORKSPACE_PANEL_CLASS } from "@/features/workspace/common/WorkspaceListPrimitives";
import { ProductPageHeader } from "@/features/workspace/products/product/ProductTabPrimitives";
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
  const { data: diffRedlineData } = useGetProductDiffRedline(
    productId,
    compareVersionId,
  );
  const redline = isRedlineView ? diffRedlineData?.result : undefined;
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
  const currentLanguages = allTabsData?.languages_information?.data ?? [];
  const standards = (
    redline
      ? withRedlineMeta(
          buildStandardsRedline(redline.base_version, redline.next_version),
        )
      : (allTabsData?.compliance_information?.data ?? [])
  ) as WithRedlineMeta<ComplianceItem>[];
  const languages: WithRedlineMeta<LanguageItem>[] = redline
    ? withRedlineMeta(
        buildLanguagesRedline(redline.base_version, redline.next_version),
      )
    : currentLanguages;

  const isContentLocked = !canEdit;

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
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
