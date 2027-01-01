import type { AllTabsData, CustomField } from "@/types/product";
import type {
  DataType,
  ProductDataTableSchema,
  WorkbookSheet,
} from "@/types/product-data-table";
import { createSyntheticDiff, type DiffItem } from "@/utils/deepDiff";
import { buildRedlineArray, type RedlineStatus } from "@/utils/redlineArray";
import {
  findBaseSheet,
  hasUniverSheets,
  parseProductSpecDataFromDatabase,
  toWorkbookSheets,
} from "@/utils/product/product-spec";

export const PRODUCT_INFO_DIFF_PATHS = {
  productName: "product_information.product_data.data.product_name",
  productDescription: "product_information.product_data.data.product_description",
  targetDate: "product_information.product_data.data.target_date",
  actualCompletionDate:
    "product_information.product_data.data.actual_completion_date",
  marketGeography: "product_information.data.market_geography",
  countryOfOrigin: "product_information.data.country_of_origin",
  oemContractManufacturer: "product_information.data.oem_contract_manufacturer",
  commercialClinical: "product_information.data.commercial_clinical",
  manufacturingLocation: "product_information.data.manufacturing_location",
  classOfDevice: "product_information.data.class_of_device",
  basicUdiDi: "product_information.data.basic_udi_di",
} as const;

export const normalizeCustomField = (field: CustomField) => ({
  _id: field._id,
  parent_id: field.parent_id ?? null,
  label: field.label ?? field.field_name ?? "Custom Field",
  value: field.value ?? field.field_value ?? "",
});

export const buildCustomFieldsRedline = (
  base: AllTabsData,
  next: AllTabsData,
) =>
  buildRedlineArray(
    (base.product_information.custom_fields ?? []).map(normalizeCustomField),
    (next.product_information.custom_fields ?? []).map(normalizeCustomField),
    { getFallbackKey: (item) => item.label },
  );

export const buildStandardsRedline = (base: AllTabsData, next: AllTabsData) =>
  buildRedlineArray(
    base.compliance_information.data ?? [],
    next.compliance_information.data ?? [],
    {
      getFallbackKey: (item) =>
        JSON.stringify([item.standard, item.standard_description]),
    },
  );

export const buildLanguagesRedline = (base: AllTabsData, next: AllTabsData) =>
  buildRedlineArray(
    base.languages_information.data ?? [],
    next.languages_information.data ?? [],
    { getId: (item) => item.code },
  );

export const buildLegendRedline = <T extends { id: string }>(
  base: T[] | undefined,
  next: T[] | undefined,
) => buildRedlineArray(base ?? [], next ?? [], { getId: (item) => item.id });

type SheetValues = {
  headerData: Record<number, string>;
  columnTypeData: Record<number, DataType>;
  cellData: Record<string, string>;
};

const diffValues = (
  base: Record<string, string>,
  next: Record<string, string>,
) => {
  const diffs: Record<string, DiffItem> = {};
  for (const key of new Set([...Object.keys(base), ...Object.keys(next)])) {
    const oldValue = base[key] ?? "";
    const newValue = next[key] ?? "";
    if (oldValue === newValue) continue;
    diffs[key] = !oldValue
      ? createSyntheticDiff(key, "added", newValue)
      : !newValue
        ? createSyntheticDiff(key, "removed", oldValue)
        : { path: key, status: "modified", old_value: oldValue, new_value: newValue };
  }
  return diffs;
};

const filledTypes = (types: Record<number, DataType>) =>
  Object.fromEntries(
    Object.entries(types).filter(([, type]) => type !== "blank"),
  );

export const getSheetDiffs = (base: SheetValues, next: SheetValues) => ({
  cells: diffValues(base.cellData, next.cellData),
  headers: diffValues(base.headerData, next.headerData),
  columnTypes: diffValues(
    filledTypes(base.columnTypeData),
    filledTypes(next.columnTypeData),
  ),
});

export const filledRows = (cells: Record<string, string>) =>
  new Set(
    Object.keys(cells)
      .filter((key) => cells[key])
      .map((key) => key.split(",")[0]),
  );

const EMPTY_SHEET: ProductDataTableSchema = { headers: {}, columnTypes: {}, cells: {} };

/** One per tag on the page: per changed cell, whole added or removed row, and sheet name. */
function getSheetStatuses(
  baseSheet: WorkbookSheet | undefined,
  nextSheet: WorkbookSheet | undefined,
): RedlineStatus[] {
  const statuses: RedlineStatus[] = [];
  if (!baseSheet) statuses.push("added");
  else if (!nextSheet) statuses.push("removed");
  else if (baseSheet.name !== nextSheet.name) statuses.push("modified");

  const baseData = parseProductSpecDataFromDatabase(baseSheet?.data ?? EMPTY_SHEET);
  const nextData = parseProductSpecDataFromDatabase(nextSheet?.data ?? EMPTY_SHEET);
  const diffs = getSheetDiffs(baseData, nextData);
  const baseRows = filledRows(baseData.cellData);
  const nextRows = filledRows(nextData.cellData);
  const wholeRows = new Set<string>();

  for (const [key, diff] of Object.entries(diffs.cells)) {
    const row = key.split(",")[0];
    if (!baseRows.has(row) || !nextRows.has(row)) {
      if (wholeRows.has(row)) continue;
      wholeRows.add(row);
    }
    statuses.push(diff.status);
  }
  for (const diff of [
    ...Object.values(diffs.headers),
    ...Object.values(diffs.columnTypes),
  ]) {
    statuses.push(diff.status);
  }
  return statuses;
}

function getWorkbookStatuses(base: object, next: object): RedlineStatus[] {
  const baseSheets = toWorkbookSheets(base as ProductDataTableSchema);
  const nextSheets = toWorkbookSheets(next as ProductDataTableSchema);
  const canPairOnlySheets = [base, next].some((workbook) =>
    hasUniverSheets(workbook as ProductDataTableSchema),
  );
  return [
    ...baseSheets
      .filter((sheet) => !findBaseSheet(nextSheets, baseSheets, sheet.id, canPairOnlySheets))
      .flatMap((sheet) => getSheetStatuses(sheet, undefined)),
    ...nextSheets.flatMap((sheet) =>
      getSheetStatuses(
        findBaseSheet(baseSheets, nextSheets, sheet.id, canPairOnlySheets),
        sheet,
      ),
    ),
  ];
}

function getTabStatuses(
  tab: string,
  base: AllTabsData,
  next: AllTabsData,
  diffs: DiffItem[],
): RedlineStatus[] {
  switch (tab) {
    case "product-information": {
      // The completion date only shows on hover, so it is not counted.
      const paths: string[] = Object.values(PRODUCT_INFO_DIFF_PATHS).filter(
        (path) => path !== PRODUCT_INFO_DIFF_PATHS.actualCompletionDate,
      );
      return [
        ...diffs.filter((diff) => paths.includes(diff.path)),
        ...buildCustomFieldsRedline(base, next),
      ].map((item) => item.status);
    }
    case "compliance-information":
      return [
        ...buildStandardsRedline(base, next),
        ...buildLanguagesRedline(base, next),
      ].map((item) => item.status);
    case "label-components":
      return buildRedlineArray(
        base.label_components.data,
        next.label_components.data,
      ).map((item) => item.status);
    case "symbols-graphics":
      return buildRedlineArray(
        base.symbols_graphics.data,
        next.symbols_graphics.data,
      ).map((item) => item.status);
    case "label-tags":
      return buildRedlineArray(base.label_tags.data, next.label_tags.data).flatMap(
        (item) => [
          item.status,
          ...buildLegendRedline(
            item.base?.legend_items,
            item.next?.legend_items,
          ).map((legend) => legend.status),
        ],
      );
    case "product-specifications":
      return getWorkbookStatuses(
        base.product_data.data.workbook_data,
        next.product_data.data.workbook_data,
      );
    case "operational-parameters":
      return getWorkbookStatuses(
        base.operational_parameters.data.workbook_data,
        next.operational_parameters.data.workbook_data,
      );
    default:
      return [];
  }
}

export function getRedlineCounts(
  tab: string,
  base: AllTabsData,
  next: AllTabsData,
  diffs: DiffItem[],
) {
  const counts = { modified: 0, removed: 0, added: 0, unchanged: 0 };
  for (const status of getTabStatuses(tab, base, next, diffs)) counts[status] += 1;
  return counts;
}
