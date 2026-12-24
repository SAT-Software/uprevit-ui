import { useQuery } from "@tanstack/react-query";
import { AuthContextProps, useAuth } from "react-oidc-context";
import { deepDiff, DiffItem } from "@/utils/deepDiff";
import type { AllTabsData } from "@/types/product";
import { getResponseError } from "@/lib/api-error";

interface ProductDiffResult {
  result: {
    base_version: AllTabsData;
    next_version: AllTabsData;
    diffs: DiffItem[];
  };
}

async function fetchProductData(
  productId: string,
  {
    signal,
    auth,
    workbooks = true,
  }: {
    signal: AbortSignal;
    auth: AuthContextProps;
    workbooks?: boolean;
  }
) {
  const response = await fetch(
    `/api/products/productData?id=${productId}&tab=all-tabs${workbooks ? "" : "&workbooks=false"}`,
    {
      headers: {
        Authorization: `Bearer ${auth?.user?.access_token}`,
        "Content-Type": "application/json",
      },
      signal,
    }
  );
  if (!response.ok) {
    throw await getResponseError(response, "Failed to fetch product data");
  }
  const data = (await response.json()) as { result?: { data?: AllTabsData } };
  const version = data.result?.data;
  if (!version) throw new Error("This product version is unavailable");

  // Saved versions can hold a null list or null custom fields
  version.compliance_information.data ??= [];
  version.product_information.custom_fields =
    version.product_information.custom_fields?.filter(Boolean);
  return version;
}

const rowTabs = [
  "compliance_information",
  "symbols_graphics",
  "label_components",
  "label_tags",
] as const;

type SymbolRow = AllTabsData["symbols_graphics"]["data"][number] & {
  parent_id?: string;
};

/** A symbol that was deleted and added again has no parent, so its library ID links it, or its name if it is custom. */
function linkReaddedSymbols(current: AllTabsData, base: AllTabsData): AllTabsData {
  const rows: SymbolRow[] = current.symbols_graphics.data;
  const baseRows: SymbolRow[] = base.symbols_graphics.data;
  const baseIds = new Set(baseRows.map((row) => row._id));
  const getBaseId = (row: SymbolRow) =>
    [row.parent_id, row._id].find((id) => id && baseIds.has(id));
  const linkedIds = new Set(rows.map(getBaseId));
  const isCustom = (row: SymbolRow) =>
    !row.standard_symbol_id && !row.standard_ref_number;

  const data = rows.map((row) => {
    if (getBaseId(row) || (isCustom(row) && !row.text)) return row;
    const isSameSymbol = (other: SymbolRow) =>
      other.entity === "Symbols" &&
      (isCustom(row)
        ? other.text === row.text
        : !!row.standard_symbol_id &&
          other.standard_symbol_id === row.standard_symbol_id);
    const matches = baseRows.filter(isSameSymbol);
    const isOnlyMatch =
      row.entity === "Symbols" &&
      matches.length === 1 &&
      isCustom(matches[0]) === isCustom(row) &&
      rows.filter(isSameSymbol).length === 1 &&
      !linkedIds.has(matches[0]._id);
    return isOnlyMatch ? { ...row, parent_id: matches[0]._id } : row;
  });
  return { ...current, symbols_graphics: { ...current.symbols_graphics, data } };
}

const getRowLists = (version: AllTabsData) => [
  version.product_information.custom_fields ?? [],
  ...rowTabs.map((tab) => version[tab].data),
];

async function resolveRowParents(
  current: AllTabsData,
  base: AllTabsData,
  compareVersionId: string,
  signal: AbortSignal,
  auth: AuthContextProps,
): Promise<AllTabsData> {
  if (getRowLists(current).every((rows) => rows.length === 0)) return current;

  const parents = new Map<string, string>();
  const rememberParents = (version: AllTabsData) => {
    for (const rows of getRowLists(version)) {
      for (const row of rows) {
        const parentId = (row as { parent_id?: string }).parent_id;
        if (row._id && parentId) parents.set(row._id, parentId);
      }
    }
  };
  rememberParents(current);

  let parentId = current.product_information.product_data.data.parent_id;
  const visited = new Set<string>();
  while (parentId && parentId !== compareVersionId && !visited.has(parentId)) {
    visited.add(parentId);
    const version = await fetchProductData(parentId, { signal, auth, workbooks: false });
    rememberParents(version);
    parentId = version.product_information.product_data.data.parent_id;
  }
  if (parentId !== compareVersionId) return current;

  const linkRows = <T extends { _id?: string }>(
    rows: T[],
    baseRows: { _id?: string }[],
  ) => {
    const baseIds = new Set(baseRows.map((row) => row._id));
    return rows.map((row) => {
      let ancestor = row._id;
      const seen = new Set<string>();
      while (ancestor && !baseIds.has(ancestor) && !seen.has(ancestor)) {
        seen.add(ancestor);
        ancestor = parents.get(ancestor);
      }
      return ancestor && baseIds.has(ancestor) ? { ...row, parent_id: ancestor } : row;
    });
  };

  const result = {
    ...current,
    product_information: {
      ...current.product_information,
      custom_fields: linkRows(
        current.product_information.custom_fields ?? [],
        base.product_information.custom_fields ?? [],
      ),
    },
  };
  for (const tab of rowTabs) {
    // Each tab retains its own row shape; only comparison ancestry changes.
    Object.assign(result, {
      [tab]: {
        ...current[tab],
        data: linkRows<{ _id?: string }>(current[tab].data, base[tab].data),
      },
    });
  }
  return result;
}

async function getProductDiffRedline({
  signal,
  auth,
  currentProductId,
  compareVersionId,
}: {
  signal: AbortSignal;
  auth: AuthContextProps;
  currentProductId: string;
  compareVersionId: string;
}): Promise<ProductDiffResult> {
  // Fetch both versions in parallel
  const [currentData, compareData] = await Promise.all([
    fetchProductData(currentProductId, { signal, auth }),
    fetchProductData(compareVersionId, { signal, auth }),
  ]);

  // Compute diffs on the frontend
  // base_version = older version (compareVersion)
  // next_version = current/newer version
  const nextData = linkReaddedSymbols(
    await resolveRowParents(currentData, compareData, compareVersionId, signal, auth),
    compareData,
  );
  const diffs = deepDiff(
    { product_information: compareData.product_information },
    { product_information: nextData.product_information },
  );

  return {
    result: {
      base_version: compareData,
      next_version: nextData,
      diffs,
    },
  };
}

/**
 * Hook to fetch product diff redline data with frontend diff computation
 * 
 * @param currentProductId - The ID of the current/latest product version being viewed
 * @param compareVersionId - The ID of the older version to compare against (from dropdown selection)
 */
export function useGetProductDiffRedline(
  currentProductId: string | undefined,
  compareVersionId: string | null | undefined
) {
  const auth = useAuth();

  // Enable only when we have both IDs and compareVersionId is set (user selected a version to compare)
  const isEnabled =
    auth.isAuthenticated &&
    !!currentProductId &&
    !!compareVersionId;

  return useQuery({
    queryKey: ["product-diff-redline", currentProductId, compareVersionId],
    queryFn: ({ signal }) =>
      getProductDiffRedline({
        signal,
        auth,
        currentProductId: currentProductId!,
        compareVersionId: compareVersionId!,
      }),
    enabled: isEnabled,
    retry: false,
  });
}
