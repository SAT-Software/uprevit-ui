"use client";

import { ErrorState } from "@/components/common/ErrorState";
import { InfoTooltip } from "@/components/common/InfoTooltip";
import { RedlineStatusBadge } from "@/components/common/RedlineBadge";
import { RedlineValue } from "@/components/common/RedlineValue";
import ActivityLogsSheet from "@/features/workspace/common/ActivityLogsSheet";
import ProductInformationCustomFieldEditDialog from "@/features/workspace/products/product/product-information/ProductInfoCustomFieldEditDialog";
import ProductInfoEditMetadataDialog from "@/features/workspace/products/product/product-information/ProductInfoEditMetadataDialog";
import EditProductDialog from "@/features/workspace/products/product/product-information/ProductInfoEditProductDialog";
import { useGetProductDiffRedline } from "@/hooks/product/getProductDiffRedline";
import { useGetProductTabData } from "@/hooks/product/useGetProductTabData";
import { ProductWorkflowsSheet } from "@/features/workspace/products/product/ProductWorkflowsSheet";
import { useGetProductLinkedSourceFileFolders } from "@/hooks/source-files/useGetProductLinkedSourceFileFolders";
import { AuditLog } from "@/types/audit-log";
import type { ProductMetadata, ProductStatus } from "@/types/product";
import { ProductStatusBadge } from "@/components/common/ProductStatusBadge";
import {
  formatToLocalDate,
  formatToLocalDateTime,
} from "@/utils/formatDateAndTimeLocal";
import type { DiffItem } from "@/utils/deepDiff";
import { isAdminProfile } from "@/utils/isAdmin";
import { hasChangedRedlineStatus } from "@/utils/redlineCounts";
import { buildRedlineArray, type RedlineStatus } from "@/utils/redlineArray";
import {
  redlineBannerText,
  redlineCardAdded,
  redlineCardModified,
  redlineCardRemoved,
  redlineFieldHighlightAdded,
  redlineFieldHighlightModified,
  redlineFieldHighlightRemoved,
} from "@/utils/redlineStyles";
import {
  Alert01Icon,
  ArrowRight02Icon,
  BarcodeScanIcon,
  Blockchain03Icon,
  Building03Icon,
  Calendar03Icon,
  Copy01Icon,
  Factory01Icon,
  Folder01Icon,
  FolderOpenIcon,
  GlobalIcon,
  KanbanIcon,
  MapPinHouseIcon,
  MedicalFileIcon,
  PlusSignSquareIcon,
  ProfileIcon,
  ShieldBlockchainIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { Icon, type IconProps } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import { File, Folder, Tree } from "@uprevit/ui/components/ui/file-tree";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@uprevit/ui/components/ui/hover-card";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import { cn } from "@uprevit/ui/lib/utils";
import Link from "next/link";
import {
  HERO_CHIP_CLASS,
  HOVER_CARD_FOOTER_LINK_CLASS,
  SECONDARY_ACTION_CLASS,
  WORKSPACE_PANEL_CLASS,
} from "@/features/workspace/common/WorkspaceListPrimitives";
import {
  PRODUCT_CARD_HEADER_CLASS,
  PRODUCT_CARD_TITLE_CLASS,
} from "@/features/workspace/products/product/ProductTabPrimitives";
import { useGetProjectById } from "@/hooks/project/useGetProjectById";
import {
  notFound,
  useParams,
  useRouter,
  useSearchParams,
} from "next/navigation";
import { useMemo, useState } from "react";
import { useAuth } from "react-oidc-context";

type ProductEditData = {
  id?: string;
  product_name?: string;
  product_description?: string;
  target_date?: string;
  completion_date?: string;
  market_geography?: string;
  country_of_origin?: string;
  oem_contract_manufacturer?: string;
  commercial_clinical?: string;
  manufacturing_location?: string;
  class_of_device?: string;
  basic_udi_di?: string;
};

type ProductCustomField = {
  _id?: string;
  label?: string;
  value?: string;
  field_name?: string;
  field_value?: string;
  parent_id?: string | null;
};

type ProductCustomFieldView = {
  _id?: string;
  label: string;
  value: string;
  parent_id?: string | null;
  _redlineStatus?: RedlineStatus;
  _redlineDiffs?: DiffItem[];
  _redlineId?: string;
};

type ProductMetadataView = Omit<ProductMetadata, "status"> & {
  status?: ProductStatus;
};

type ProductInformationTabPayload = {
  data?: ProductEditData;
  custom_fields?: ProductCustomField[];
  product_data?: { data?: ProductMetadataView };
  auditLogs?: AuditLog[];
  createdBy?: string;
  createdAt?: string;
  modifiedBy?: string;
  modifiedAt?: string;
};

type ProductInformationTabResponse = {
  result?: { data?: ProductInformationTabPayload };
};

type ProductInfoField = {
  label: string;
  value: string;
  icon: IconProps["icon"];
  diffKey?: ProductInfoDiffKey;
  isCustomField?: boolean;
  redlineStatus?: RedlineStatus;
  redlineDiffs?: DiffItem[];
  tooltip?: string;
  isNumeric?: boolean;
};

const PRODUCT_INFO_DIFF_PATHS = {
  productName: ["product_information.product_data.data.product_name"],
  productDescription: [
    "product_information.product_data.data.product_description",
  ],
  targetDate: ["product_information.product_data.data.target_date"],
  actualCompletionDate: [
    "product_information.product_data.data.actual_completion_date",
  ],
  marketGeography: ["product_information.data.market_geography"],
  countryOfOrigin: ["product_information.data.country_of_origin"],
  oemContractManufacturer: [
    "product_information.data.oem_contract_manufacturer",
  ],
  commercialClinical: ["product_information.data.commercial_clinical"],
  manufacturingLocation: ["product_information.data.manufacturing_location"],
  classOfDevice: ["product_information.data.class_of_device"],
  basicUdiDi: ["product_information.data.basic_udi_di"],
} as const;

type ProductInfoDiffKey = keyof typeof PRODUCT_INFO_DIFF_PATHS;

const PRODUCT_INFO_COUNTED_DIFF_KEYS: ProductInfoDiffKey[] = [
  "productName",
  "productDescription",
  "targetDate",
  "actualCompletionDate",
  "marketGeography",
  "countryOfOrigin",
  "oemContractManufacturer",
  "commercialClinical",
  "manufacturingLocation",
  "classOfDevice",
  "basicUdiDi",
];

const normalizeCustomField = (
  field?: ProductCustomField | null,
): ProductCustomFieldView | null => {
  if (!field) return null;
  return {
    _id: field._id,
    parent_id: field.parent_id ?? null,
    label: field.label ?? field.field_name ?? "Custom Field",
    value: field.value ?? field.field_value ?? "",
  };
};

const STATUS_EDITABILITY_TOOLTIPS: Record<ProductStatus, string> = {
  draft: "All sections are editable in draft.",
  submitted: "Submitted for review. This version remains editable.",
  in_review: "In review. This version remains editable.",
  released: "Approved and read-only. Create a new version to edit.",
  obsolete: "Superseded by a newer released version.",
};

export default function Page() {
  const params = useParams<{ productId: string }>();
  const productId = params?.productId;
  const auth = useAuth();
  const router = useRouter();
  const isAdmin = isAdminProfile(auth.user?.profile);
  const searchParams = useSearchParams();
  const compareVersionId = searchParams.get("compareVersion");
  const isRedlineView = !!compareVersionId;
  const [ppnCopied, setPpnCopied] = useState(false);

  const {
    data,
    isPending: isLoading,
    isError,
    refetch,
  } = useGetProductTabData(productId, "product-information");
  const { data: projectData } = useGetProjectById(
    (data as ProductInformationTabResponse | undefined)?.result?.data
      ?.product_data?.data?.project_id ?? "",
  );

  const { data: diffRedlineData, isLoading: diffRedlineLoading } =
    useGetProductDiffRedline(productId, compareVersionId);

  const { folders: linkedFolders, isLoading: linkedFoldersLoading } =
    useGetProductLinkedSourceFileFolders(productId);

  const redlineDiffs = diffRedlineData?.result?.diffs;
  const productInfoDiffLookup = useMemo(() => {
    const lookup = new Map<ProductInfoDiffKey, DiffItem>();
    const diffs: DiffItem[] = redlineDiffs ?? [];

    for (const key of Object.keys(
      PRODUCT_INFO_DIFF_PATHS,
    ) as ProductInfoDiffKey[]) {
      const paths = PRODUCT_INFO_DIFF_PATHS[key] as readonly string[];
      const diff = diffs.find((item) => paths.includes(item.path));

      if (diff) {
        lookup.set(key, diff);
      }
    }

    return lookup;
  }, [redlineDiffs]);

  const getProductInfoDiff = (key: ProductInfoDiffKey) => {
    return productInfoDiffLookup.get(key) ?? null;
  };

  const getCustomFieldDiff = (
    field: ProductInfoField,
    key: "label" | "value",
  ) => {
    if (!isRedlineView || !field.isCustomField) return null;
    const status = field.redlineStatus;
    const rawValue = key === "label" ? field.label : field.value;
    if (status === "added") {
      return {
        path: key,
        status: "added",
        old_value: null,
        new_value: rawValue,
      } as DiffItem;
    }
    if (status === "removed") {
      return {
        path: key,
        status: "removed",
        old_value: rawValue,
        new_value: null,
      } as DiffItem;
    }
    return field.redlineDiffs?.find((d) => d.path === key) ?? null;
  };

  const productTabData = (data as ProductInformationTabResponse | undefined)
    ?.result?.data;
  const productData = useMemo(() => {
    const baseData = productTabData?.data;
    return baseData ? { ...baseData, id: productId } : undefined;
  }, [productTabData?.data, productId]);
  const customFieldsData = productTabData?.custom_fields;
  const productMetadata = productTabData?.product_data?.data;
  const productAuditLog = productTabData?.auditLogs;
  const productMetadataForDialog = productMetadata as
    | ProductMetadata
    | undefined;
  const customFieldsView = useMemo(() => {
    const normalizedCurrent = (customFieldsData ?? [])
      .map(normalizeCustomField)
      .filter((field): field is ProductCustomFieldView => field !== null);

    if (!isRedlineView) {
      return normalizedCurrent;
    }

    const baseCustomFields =
      diffRedlineData?.result?.base_version?.product_information
        ?.custom_fields ?? [];
    const nextCustomFields =
      diffRedlineData?.result?.next_version?.product_information
        ?.custom_fields ??
      customFieldsData ??
      [];

    const normalizedBase = (baseCustomFields ?? [])
      .map(normalizeCustomField)
      .filter((field): field is ProductCustomFieldView => field !== null);
    const normalizedNext = (nextCustomFields ?? [])
      .map(normalizeCustomField)
      .filter((field): field is ProductCustomFieldView => field !== null);

    const redlineItems = buildRedlineArray(normalizedBase, normalizedNext, {
      getId: (item) => item._id,
      getParentId: (item) => item.parent_id ?? undefined,
      getFallbackKey: (item) => item.label,
    });

    return redlineItems
      .map((item) => {
        const data = item.next ?? item.base;
        if (!data) return null;
        return {
          ...data,
          _redlineStatus: item.status,
          _redlineDiffs: item.diffs,
          _redlineId: item.id,
        };
      })
      .filter(Boolean) as ProductCustomFieldView[];
  }, [
    customFieldsData,
    diffRedlineData?.result?.base_version?.product_information?.custom_fields,
    diffRedlineData?.result?.next_version?.product_information?.custom_fields,
    isRedlineView,
  ]);
  const customFieldsForDialog = (customFieldsData ?? []).map(
    (field, index) => ({
      _id: field._id ?? `custom-${index}`,
      parent_id: field.parent_id ?? null,
      label: field.label ?? field.field_name ?? "",
      value: field.value ?? field.field_value ?? "",
    }),
  );

  const auditLogs = (productAuditLog as AuditLog[]) || [];
  const legacyCreationLog = auditLogs.find((log) => log.action === "create");
  const legacyUpdateLog = auditLogs
    .filter((log) => log.action === "update")
    .sort(
      (a, b) => new Date(b.actionAt).getTime() - new Date(a.actionAt).getTime(),
    )[0];
  const creationLog =
    productTabData?.createdBy && productTabData?.createdAt
      ? {
          actionAt: productTabData.createdAt,
          actionBy: productTabData.createdBy,
        }
      : legacyCreationLog;
  const latestUpdateLog =
    productTabData?.modifiedBy && productTabData?.modifiedAt
      ? {
          actionAt: productTabData.modifiedAt,
          actionBy: productTabData.modifiedBy,
        }
      : legacyUpdateLog;
  const productInfoChangeCount =
    PRODUCT_INFO_COUNTED_DIFF_KEYS.filter((key) =>
      productInfoDiffLookup.has(key),
    ).length +
    customFieldsView.filter((field) =>
      hasChangedRedlineStatus(field._redlineStatus),
    ).length;

  const fields = useMemo<ProductInfoField[]>(() => {
    if (!productData) return [];
    return [
      {
        label: "Market / Geography",
        value: productData.market_geography || "N/A",
        icon: GlobalIcon,
        diffKey: "marketGeography",
      },
      {
        label: "Country of Origin",
        value: productData.country_of_origin || "N/A",
        icon: MapPinHouseIcon,
        diffKey: "countryOfOrigin",
      },
      {
        label: "OEM / Contract manufacturer",
        value: productData.oem_contract_manufacturer || "N/A",
        icon: Building03Icon,
        diffKey: "oemContractManufacturer",
      },
      {
        label: "Commercial / Clinical",
        value: productData.commercial_clinical || "N/A",
        icon: MedicalFileIcon,
        diffKey: "commercialClinical",
      },
      {
        label: "Manufacturing Location",
        value: productData.manufacturing_location || "N/A",
        icon: Factory01Icon,
        diffKey: "manufacturingLocation",
      },
      {
        label: "Class of Device",
        value: productData.class_of_device || "N/A",
        icon: ShieldBlockchainIcon,
        diffKey: "classOfDevice",
      },
      {
        label: "Basic UDI-DI",
        value: productData.basic_udi_di || "N/A",
        icon: BarcodeScanIcon,
        diffKey: "basicUdiDi",
        tooltip: "Primary identifier for the device model in UDI databases",
        isNumeric: true,
      },
    ];
  }, [productData]);

  const customFields = useMemo<ProductInfoField[]>(
    () =>
      customFieldsView.map((field) => ({
        label: field.label || "Custom Field",
        value: field.value || "N/A",
        icon: PlusSignSquareIcon,
        isCustomField: true,
        redlineStatus: field._redlineStatus,
        redlineDiffs: field._redlineDiffs,
      })),
    [customFieldsView],
  );

  const renderProductInfoField = (
    field: ProductInfoField,
    fieldKey: string,
  ) => {
    const isCustomField = Boolean(field.isCustomField);

    const fieldStatus = isCustomField
      ? field.redlineStatus && field.redlineStatus !== "unchanged"
        ? field.redlineStatus
        : null
      : field.diffKey
        ? getProductInfoDiff(field.diffKey)?.status || null
        : null;

    const valueDiff = isCustomField
      ? getCustomFieldDiff(field, "value")
      : field.diffKey
        ? getProductInfoDiff(field.diffKey)
        : null;

    const labelDiff = isCustomField ? getCustomFieldDiff(field, "label") : null;

    const isRemoved = fieldStatus === "removed";
    const isAdded = fieldStatus === "added";
    const isModified = fieldStatus === "modified";
    const showBadge = isRedlineView && hasChangedRedlineStatus(fieldStatus);

    return (
      <div
        key={fieldKey}
        className={cn(
          "relative flex min-w-0 flex-1 basis-0 gap-3 px-5 py-[18px]",
          isRedlineView && isRemoved && redlineCardRemoved,
          isRedlineView && isAdded && redlineCardAdded,
          isRedlineView && isModified && redlineCardModified,
        )}
      >
        {showBadge && <RedlineStatusBadge status={fieldStatus} />}

        <div className="flex size-8 shrink-0 items-center justify-center rounded-md border border-stroke-primary bg-muted">
          <Icon
            icon={field.icon}
            size={15}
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
          <div className="flex items-center gap-[5px]">
            <p
              className={cn(
                "text-label leading-4 text-muted-foreground",
                isRedlineView && isRemoved && "line-through text-diff-removed",
              )}
            >
              {labelDiff ? (
                <RedlineValue
                  value={field.label}
                  diff={labelDiff}
                  isRedlineView={isRedlineView}
                />
              ) : (
                field.label
              )}
            </p>
            {field.tooltip ? <InfoTooltip content={field.tooltip} /> : null}
          </div>
          <p
            className={cn(
              "text-body-m leading-5 font-medium wrap-break-word text-foreground",
              field.isNumeric && "font-normal tabular-nums",
              isRedlineView && isRemoved && "line-through text-diff-removed",
            )}
            title={field.value}
          >
            <RedlineValue
              value={field.value}
              diff={valueDiff}
              isRedlineView={isRedlineView}
            />
          </p>
        </div>
      </div>
    );
  };

  const renderFieldRows = (rowFields: ProductInfoField[], keyPrefix: string) => {
    const rows: ProductInfoField[][] = [];
    for (let i = 0; i < rowFields.length; i += 2) {
      rows.push(rowFields.slice(i, i + 2));
    }
    return rows.map((row, rowIdx) => (
      <div
        key={`${keyPrefix}-${rowIdx}`}
        className="flex flex-col border-b border-separator last:border-b-0 md:flex-row md:divide-x md:divide-separator"
      >
        {row.map((field, colIdx) =>
          renderProductInfoField(field, `${keyPrefix}-${field.label}-${rowIdx}-${colIdx}`),
        )}
        {row.length === 1 ? (
          <div aria-hidden className="hidden flex-1 basis-0 px-5 md:block" />
        ) : null}
      </div>
    ));
  };

  if (isLoading) {
    return (
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <div className="flex flex-col gap-3.5 border-b border-separator px-5 pt-5 pb-[18px]">
          <div className="flex items-center gap-3.5">
            <Skeleton className="size-12 rounded-xl" />
            <div className="flex flex-col gap-2">
              <Skeleton className="h-7 w-64" />
              <Skeleton className="h-4 w-96 max-w-full" />
            </div>
          </div>
          <div className="flex gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-[26px] w-24 rounded-sm" />
            ))}
          </div>
        </div>
        <div className="px-5 pt-4 pb-6">
          <div className={WORKSPACE_PANEL_CLASS}>
            <div className={PRODUCT_CARD_HEADER_CLASS}>
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-[30px] w-64 rounded-[7px]" />
            </div>
            {Array.from({ length: 4 }).map((_, row) => (
              <div
                key={row}
                className="flex border-b border-separator last:border-b-0 md:divide-x md:divide-separator"
              >
                {Array.from({ length: 2 }).map((_, col) => (
                  <div key={col} className="flex flex-1 gap-3 px-5 py-[18px]">
                    <Skeleton className="size-8 rounded-md" />
                    <div className="flex flex-col gap-2">
                      <Skeleton className="h-3 w-28" />
                      <Skeleton className="h-4 w-40" />
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (isError && !productData) {
    return (
      <div className="flex flex-1 p-5">
        <ErrorState
          variant="panel"
          icon={Alert01Icon}
          title="Failed to load product information"
          onRetry={() => refetch()}
          className="min-h-64 w-full"
        />
      </div>
    );
  }

  if (!productData) return notFound();

  const productStatus = productMetadata?.status;
  const targetDateLabel = productMetadata?.target_date
    ? formatToLocalDate(productMetadata.target_date)
    : "N/A";
  const actualDateLabel =
    formatToLocalDate(productMetadata?.actual_completion_date) || "N/A";
  const projectId = productMetadata?.project_id;
  const projectName = projectData?.project?.project_name;

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      {isRedlineView && (
        <div className="flex items-center gap-2 border-b border-separator bg-warning-soft px-5 py-2 text-body-s">
          <span className={cn("font-medium", redlineBannerText)}>
            {diffRedlineLoading
              ? "Loading changes…"
              : `Redline View: ${productInfoChangeCount} changes in Product Information`}
          </span>
          <span className="text-label text-muted-foreground">
            (comparing with previous version)
          </span>
        </div>
      )}

      <header className="relative shrink-0 overflow-hidden border-b border-separator px-5 pt-5 pb-[18px]">
        <div
          aria-hidden
          className="tile-dots pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_55%)]"
        />
        <div className="relative flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-6">
          <div className="flex min-w-0 flex-col gap-3.5">
            <div className="flex items-center gap-3.5">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-border bg-card shadow-[0_1px_2px_rgb(0_0_0/0.04)]">
                <Icon
                  icon={Blockchain03Icon}
                  size={20}
                  strokeWidth={1.85}
                  className="text-foreground"
                />
              </div>
              <div className="flex min-w-0 flex-col gap-1">
                <h1 className="font-sans text-[30px] leading-9 font-medium tracking-[-0.03em] text-foreground">
                  <RedlineValue
                    value={productMetadata?.product_name || "N/A"}
                    diff={getProductInfoDiff("productName")}
                    isRedlineView={isRedlineView}
                  />
                </h1>
                <p className="line-clamp-2 max-w-3xl text-[14.5px] leading-5 text-muted-foreground">
                  <RedlineValue
                    value={
                      productMetadata?.product_description ||
                      "No description available."
                    }
                    diff={getProductInfoDiff("productDescription")}
                    isRedlineView={isRedlineView}
                  />
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {productMetadata?.product_plan_number ? (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(
                            productMetadata.product_plan_number ?? "",
                          );
                          setPpnCopied(true);
                          window.setTimeout(() => setPpnCopied(false), 1800);
                        } catch {
                          return;
                        }
                      }}
                      className={cn(
                        HERO_CHIP_CLASS,
                        "group h-[26px] cursor-pointer px-2.5 text-[11.5px] leading-[14px] text-secondary-foreground tabular-nums shadow-none hover:bg-surface-hover",
                      )}
                    >
                      <span>{productMetadata.product_plan_number}</span>
                      <Icon
                        icon={ppnCopied ? Tick02Icon : Copy01Icon}
                        size={11}
                        strokeWidth={2}
                        className={cn(
                          "transition-opacity",
                          ppnCopied
                            ? "text-success opacity-100"
                            : "text-icon opacity-45 group-hover:opacity-100",
                        )}
                      />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">
                    {ppnCopied
                      ? "Copied"
                      : "Product Plan Number. Click to copy."}
                  </TooltipContent>
                </Tooltip>
              ) : null}
              {productStatus ? (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="inline-flex">
                      <ProductStatusBadge
                        status={productStatus}
                        className="h-[26px] px-2.5"
                      />
                    </span>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">
                    {STATUS_EDITABILITY_TOOLTIPS[productStatus]}
                  </TooltipContent>
                </Tooltip>
              ) : (
                <ProductStatusBadge status={productStatus} className="h-[26px] px-2.5" />
              )}
              {projectId ? (
                <HoverCard openDelay={200} closeDelay={100}>
                  <HoverCardTrigger asChild>
                    <Link
                      href={`/projects/${projectId}`}
                      className={cn(
                        HERO_CHIP_CLASS,
                        "h-[26px] px-2.5 text-label font-medium shadow-none hover:bg-surface-hover",
                      )}
                    >
                      <Icon icon={KanbanIcon} size={12} strokeWidth={1.9} className="text-icon" />
                      {projectName ?? <Skeleton className="h-3 w-20" />}
                    </Link>
                  </HoverCardTrigger>
                  {projectData?.project ? (
                    <HoverCardContent
                      align="start"
                      sideOffset={8}
                      className="w-[290px] overflow-hidden p-0"
                    >
                      <div className="space-y-1.5 px-3.5 py-3">
                        <div className="flex items-start justify-between gap-2">
                          <p className="truncate text-body-s leading-4 font-semibold text-foreground">
                            {projectData.project.project_name}
                          </p>
                          {projectData.project.project_number ? (
                            <span className="shrink-0 font-ui tabular-nums text-caption text-faint-foreground">
                              {projectData.project.project_number}
                            </span>
                          ) : null}
                        </div>
                        {projectData.project.project_description ? (
                          <p className="line-clamp-2 text-label leading-[17px] text-muted-foreground">
                            {projectData.project.project_description}
                          </p>
                        ) : null}
                      </div>
                      <dl className="flex flex-col gap-1.5 border-t border-separator px-3.5 py-2.5 text-label leading-4">
                        {projectData.project.project_manager ? (
                          <div className="flex items-center justify-between gap-2">
                            <dt className="text-muted-foreground">Manager</dt>
                            <dd className="truncate font-medium text-foreground">
                              {projectData.project.project_manager}
                            </dd>
                          </div>
                        ) : null}
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-muted-foreground">Members</dt>
                          <dd className="font-medium text-foreground tabular-nums">
                            {projectData.project.users?.length ?? 0}
                          </dd>
                        </div>
                      </dl>
                      <div className="border-t border-separator px-3.5 py-2">
                        <Link
                          href={`/projects/${projectId}`}
                          className={HOVER_CARD_FOOTER_LINK_CLASS}
                        >
                          <span>Open project</span>
                          <Icon
                            icon={ArrowRight02Icon}
                            size={12}
                            strokeWidth={2}
                            className="transition-transform duration-150 ease-out group-hover/link:translate-x-0.5"
                          />
                        </Link>
                      </div>
                    </HoverCardContent>
                  ) : null}
                </HoverCard>
              ) : null}
              <HoverCard openDelay={200} closeDelay={100}>
                <HoverCardTrigger asChild>
                  <button
                    type="button"
                    className={cn(
                      HERO_CHIP_CLASS,
                      "h-[26px] cursor-default px-2.5 text-label shadow-none hover:bg-surface-hover",
                    )}
                  >
                    <Icon icon={Calendar03Icon} size={12} strokeWidth={1.9} className="text-icon" />
                    <span className="text-icon">Target</span>
                    <span className="font-medium text-foreground">
                      <RedlineValue
                        value={targetDateLabel}
                        diff={getProductInfoDiff("targetDate")}
                        formatFn={(v) =>
                          typeof v === "string" && v ? formatToLocalDate(v) : "N/A"
                        }
                        isRedlineView={isRedlineView}
                      />
                    </span>
                  </button>
                </HoverCardTrigger>
                <HoverCardContent
                  align="start"
                  sideOffset={8}
                  className="w-[300px] overflow-hidden p-0"
                >
                  <dl className="flex flex-col gap-2 px-3.5 py-3 text-label leading-4">
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-muted-foreground">Target date</dt>
                      <dd className="font-medium text-foreground">{targetDateLabel}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-muted-foreground">Actual date</dt>
                      <dd className="font-medium text-foreground">
                        <RedlineValue
                          value={actualDateLabel}
                          diff={getProductInfoDiff("actualCompletionDate")}
                          formatFn={(v) =>
                            typeof v === "string" && v ? formatToLocalDate(v) : "N/A"
                          }
                          isRedlineView={isRedlineView}
                        />
                      </dd>
                    </div>
                  </dl>
                  <div className="flex flex-col gap-2 border-t border-separator px-3.5 py-3 text-label leading-4">
                    {creationLog ? (
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-muted-foreground">Created</span>
                        <span className="min-w-0 text-right">
                          <span className="block truncate font-medium text-foreground">
                            {creationLog.actionBy}
                          </span>
                          <span className="text-caption text-muted-foreground">
                            {formatToLocalDateTime(creationLog.actionAt)}
                          </span>
                        </span>
                      </div>
                    ) : null}
                    {latestUpdateLog ? (
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-muted-foreground">Updated</span>
                        <span className="min-w-0 text-right">
                          <span className="block truncate font-medium text-foreground">
                            {latestUpdateLog.actionBy}
                          </span>
                          <span className="text-caption text-muted-foreground">
                            {formatToLocalDateTime(latestUpdateLog.actionAt)}
                          </span>
                        </span>
                      </div>
                    ) : null}
                    {!creationLog && !latestUpdateLog ? (
                      <p className="text-muted-foreground">No audit information available</p>
                    ) : null}
                  </div>
                  <div className="border-t border-separator px-2 py-2">
                    {linkedFoldersLoading ? (
                      <p className="px-1.5 text-label text-muted-foreground">Loading…</p>
                    ) : linkedFolders.length === 0 ? (
                      <p className="px-1.5 text-label text-muted-foreground">
                        No source files linked
                      </p>
                    ) : (
                      <Tree
                        className="group h-auto max-h-36"
                        initialExpandedItems={["source-files"]}
                        openIcon={
                          <Icon icon={FolderOpenIcon} size={12} strokeWidth={2} className="shrink-0 text-icon" />
                        }
                        closeIcon={
                          <Icon icon={Folder01Icon} size={12} strokeWidth={2} className="shrink-0 text-icon" />
                        }
                      >
                        <Folder
                          element="Source files"
                          value="source-files"
                          className="text-label font-medium text-muted-foreground"
                        >
                          {linkedFolders.map((folder) => (
                            <File
                              key={folder._id}
                              value={folder._id}
                              className="w-full max-w-full text-label text-foreground"
                              fileIcon={
                                <Icon icon={Folder01Icon} size={12} strokeWidth={2} className="shrink-0 text-icon" />
                              }
                              onClick={() => router.push(`/source-files/view/${folder._id}`)}
                            >
                              <span className="truncate">{folder.name}</span>
                            </File>
                          ))}
                        </Folder>
                      </Tree>
                    )}
                  </div>
                </HoverCardContent>
              </HoverCard>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {isAdmin && productId ? (
              <ActivityLogsSheet
                scopeType="product"
                scopeId={productId}
                title="Product Logs"
                entityName={productMetadata?.product_name}
                tooltip="Show activity logs for this product"
                trigger={
                  <Button
                    type="button"
                    variant="outline"
                    className={cn(SECONDARY_ACTION_CLASS, "h-[34px] gap-1.5")}
                  >
                    <Icon icon={ProfileIcon} size={14} strokeWidth={1.9} className="text-fg-secondary" />
                    Logs
                  </Button>
                }
              />
            ) : null}
            {productMetadata?.product_lineage_id ? (
              <ProductWorkflowsSheet
                lineageId={productMetadata.product_lineage_id}
                productName={productMetadata.product_name}
              />
            ) : null}
            {productId && productMetadataForDialog ? (
              <ProductInfoEditMetadataDialog
                productId={productId}
                productMetadata={productMetadataForDialog}
              />
            ) : null}
          </div>
        </div>
      </header>

      <div className="px-5 pt-4 pb-6">
        <div className={WORKSPACE_PANEL_CLASS}>
          <div className={PRODUCT_CARD_HEADER_CLASS}>
            <h2 className={PRODUCT_CARD_TITLE_CLASS}>Product Information</h2>
            {productMetadataForDialog ? (
              <div className="flex shrink-0 items-center gap-2">
                <ProductInformationCustomFieldEditDialog
                  product={productData}
                  customFieldsData={customFieldsForDialog}
                />
                <EditProductDialog product={productData} />
              </div>
            ) : null}
          </div>

          <div className="flex flex-col">{renderFieldRows(fields, "base")}</div>

          {customFields.length > 0 ? (
            <>
              <div className="flex h-8 shrink-0 items-center border-y border-separator bg-subtle px-5">
                <span className="text-[11.5px] leading-[14px] font-medium text-faint-foreground">
                  Custom fields
                </span>
              </div>
              <div className="flex flex-col">
                {renderFieldRows(customFields, "custom")}
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
