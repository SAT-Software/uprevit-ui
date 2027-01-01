import { getWorkbookTheme, type WorkbookTheme } from "./workbook-cell-colors";

export const PRODUCT_STAGE_LIMIT = 20;
export const PRODUCT_STAGE_NAME_MAX_LENGTH = 24;

const STAGE_PALETTE = [
  ["#4b5563", "#9ca3af"],
  ["#dc2626", "#f87171"],
  ["#ea580c", "#fb923c"],
  ["#d97706", "#fbbf24"],
  ["#ca8a04", "#facc15"],
  ["#65a30d", "#a3e635"],
  ["#16a34a", "#4ade80"],
  ["#059669", "#34d399"],
  ["#0d9488", "#2dd4bf"],
  ["#0891b2", "#22d3ee"],
  ["#0284c7", "#38bdf8"],
  ["#2563eb", "#60a5fa"],
  ["#4f46e5", "#818cf8"],
  ["#7c3aed", "#a78bfa"],
  ["#9333ea", "#c084fc"],
  ["#db2777", "#f472b6"],
] as const;

export const PRODUCT_STAGE_COLORS = STAGE_PALETTE.map(([light]) => light);
export const DEFAULT_PRODUCT_STAGE_COLOR = "#2563eb";

export const PRODUCT_STATUS_HINT =
  "Approval lifecycle. Changes through submit, review and release.";
export const PRODUCT_STAGE_HINT = "Where the product is in your process. Separate from status.";

export function getProductStagePalette(theme: WorkbookTheme): string[] {
  return STAGE_PALETTE.map(([light, dark]) => (theme === "dark" ? dark : light));
}

export function resolveProductStageColor(
  color: string | undefined,
  resolvedTheme: string | undefined,
): string | undefined {
  if (!color) return undefined;
  const normalized = color.toLowerCase();
  const pair = STAGE_PALETTE.find(([light]) => light === normalized);
  if (!pair) return normalized;
  return getWorkbookTheme(resolvedTheme) === "dark" ? pair[1] : pair[0];
}
