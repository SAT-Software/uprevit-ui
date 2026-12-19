import {
  CellFormat,
  DataType,
  ProductDataTableSchema,
  WorkbookMetadata,
  WorkbookSheet,
} from "@/types/product-data-table";

export function sparseProductSpecDataForDatabase(
  headerData: Record<number, string>,
  columnTypeData: Record<number, DataType>,
  cellData: Record<string, string>,
  cellFormats: Record<string, CellFormat>,
  columnOrder: string[],
  columnSizing: Record<string, number>,
  metadata: WorkbookMetadata = {},
): ProductDataTableSchema {
  const headers: Record<number, string> = {};
  Object.entries(headerData).forEach(([key, value]) => {
    if (value && value.trim()) {
      headers[Number(key)] = value;
    }
  });

  const columnTypes: Record<number, "constant" | "variable" | "na"> = {};
  Object.entries(columnTypeData).forEach(([key, value]) => {
    if (value && value !== "blank") {
      columnTypes[Number(key)] = value as "constant" | "variable" | "na";
    }
  });

  const cells: Record<string, string> = {};
  Object.entries(cellData).forEach(([key, value]) => {
    if (value && value.trim()) {
      cells[key] = value;
    }
  });

  const formats: Record<string, CellFormat> = {};
  Object.entries(cellFormats).forEach(([key, value]) => {
    if (Object.values(value).some((property) => property !== undefined)) {
      formats[key] = value;
    }
  });

  const columnWidths: Record<number, number> = {};
  Object.entries(columnSizing).forEach(([colId, width]) => {
    const colIndex = parseInt(colId.split("-")[1]);
    if (!isNaN(colIndex) && width) {
      columnWidths[colIndex] = width;
    }
  });

  return {
    sheetLayout: metadata.sheetLayout,
    headerRows: metadata.headerRows,
    rowOrder: metadata.rowOrder?.some((row, index) => row !== index)
      ? metadata.rowOrder
      : undefined,
    rowHeights: Object.keys(metadata.rowHeights ?? {}).length
      ? metadata.rowHeights
      : undefined,
    conditionalRules: metadata.conditionalRules?.length
      ? metadata.conditionalRules
      : undefined,
    headers,
    columnTypes,
    cells,
    cellFormats: Object.keys(formats).length > 0 ? formats : undefined,
    columnOrder:
      columnOrder.length > 0 && !columnOrder.every((id, i) => id === `col-${i}`)
        ? columnOrder
        : undefined,
    columnWidths:
      Object.keys(columnWidths).length > 0 ? columnWidths : undefined,
  };
}

function sortKeysDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeysDeep);
  if (!value || typeof value !== "object") return value;
  const record = value as Record<string, unknown>;
  return Object.fromEntries(
    Object.keys(record)
      .sort()
      .map((key) => [key, sortKeysDeep(record[key])]),
  );
}

/** Key-order independent JSON for dirty-checking workbook data. */
export function serializeWorkbookForComparison(
  data: ProductDataTableSchema,
): string {
  return JSON.stringify(sortKeysDeep(data));
}

type LegacyUniverSheet = {
  name?: string;
  cellData?: Record<string, Record<string, { v?: unknown }>>;
};

function fromLegacyUniverSheets(
  sheets: Record<string, LegacyUniverSheet>,
  sheetOrder: unknown,
): WorkbookSheet[] {
  const order = Array.isArray(sheetOrder)
    ? sheetOrder.filter(
        (id): id is string => typeof id === "string" && Object.hasOwn(sheets, id),
      )
    : [];
  return [...new Set([...order, ...Object.keys(sheets)])].map((id, index) => {
    const cells: Record<string, string> = {};
    Object.entries(sheets[id].cellData ?? {}).forEach(([row, columns]) =>
      Object.entries(columns ?? {}).forEach(([col, cell]) => {
        const value = String(cell?.v ?? "");
        if (value.trim()) cells[`${row},${col}`] = value;
      }),
    );
    return {
      id,
      name: sheets[id].name || `Sheet${index + 1}`,
      data: { headers: {}, columnTypes: {}, cells, sheetLayout: "cells" },
    };
  });
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value);

function toWorkbookSchema(
  schema: ProductDataTableSchema | undefined,
): ProductDataTableSchema | undefined {
  const sheets: unknown = schema?.sheets;
  if (!schema || sheets === undefined || (Array.isArray(sheets) && sheets.length)) {
    return schema;
  }
  const isLegacy =
    isRecord(sheets) &&
    Object.keys(sheets).length > 0 &&
    Object.values(sheets).every(
      (sheet) =>
        isRecord(sheet) && (sheet.cellData === undefined || isRecord(sheet.cellData)),
    );
  return {
    ...schema,
    sheets: isLegacy
      ? fromLegacyUniverSheets(
          sheets as Record<string, LegacyUniverSheet>,
          (schema as { sheetOrder?: unknown }).sheetOrder,
        )
      : undefined,
  };
}

export function toWorkbookSheets(
  value: ProductDataTableSchema | undefined,
): WorkbookSheet[] {
  const schema = toWorkbookSchema(value);
  return (
    schema?.sheets ?? [
      {
        id: "sheet-1",
        name: "Sheet1",
        data: schema ?? { headers: {}, columnTypes: {}, cells: {} },
      },
    ]
  );
}

export function findBaseSheet(
  baseSheets: WorkbookSheet[],
  sheets: WorkbookSheet[],
  id: string,
): WorkbookSheet | undefined {
  return (
    baseSheets.find((base) => base.id === id) ??
    (baseSheets.length === 1 && sheets.length === 1 ? baseSheets[0] : undefined)
  );
}

export function normalizeWorkbookForComparison(
  value: ProductDataTableSchema | undefined,
): string {
  const schema = toWorkbookSchema(value);
  if (schema?.sheets) return serializeWorkbookForComparison({
    headers: {}, columnTypes: {}, cells: {},
    sheets: schema.sheets.map((sheet) => ({ ...sheet, data: JSON.parse(normalizeWorkbookForComparison(sheet.data)) })),
  });
  const parsed = parseProductSpecDataFromDatabase(schema);
  return serializeWorkbookForComparison(
    sparseProductSpecDataForDatabase(
      parsed.headerData,
      parsed.columnTypeData,
      parsed.cellData,
      parsed.cellFormats,
      parsed.columnOrder,
      parsed.columnSizing,
      parsed,
    ),
  );
}

export function parseProductSpecDataFromDatabase(
  value: ProductDataTableSchema | undefined,
): WorkbookMetadata & {
  sheets?: ProductDataTableSchema["sheets"];
  headerData: Record<number, string>;
  columnTypeData: Record<number, DataType>;
  cellData: Record<string, string>;
  cellFormats: Record<string, CellFormat>;
  columnOrder: string[];
  columnSizing: Record<string, number>;
} {
  const schema = toWorkbookSchema(value);
  if (!schema) {
    return {
      headerData: {},
      columnTypeData: {},
      cellData: {},
      cellFormats: {},
      columnOrder: Array.from({ length: 150 }, (_, i) => `col-${i}`),
      columnSizing: {},
    };
  }

  const columnSizing: Record<string, number> = {};
  if (schema.columnWidths) {
    Object.entries(schema.columnWidths).forEach(([colIndex, width]) => {
      columnSizing[`col-${colIndex}`] = width;
    });
  }

  return {
    sheets: schema.sheets,
    sheetLayout: schema.sheetLayout,
    headerRows: schema.headerRows,
    rowOrder: schema.rowOrder,
    rowHeights: schema.rowHeights,
    conditionalRules: schema.conditionalRules,
    headerData: schema.headers || {},
    columnTypeData: (schema.columnTypes as Record<number, DataType>) || {},
    cellData: schema.cells || {},
    cellFormats: schema.cellFormats || {},
    columnOrder:
      schema.columnOrder || Array.from({ length: 150 }, (_, i) => `col-${i}`),
    columnSizing,
  };
}
