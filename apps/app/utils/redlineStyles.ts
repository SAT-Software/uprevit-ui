import type { RedlineStatus } from "@/utils/redlineArray";

export const redlineOldValue = "text-destructive-strong line-through";
export const redlineNewValue = "text-success-foreground";
export const redlineAddedValue = "text-info-foreground";

/** Tint for the whole row, card or field that `data-redline` is set on. */
export const REDLINE_TINT_CLASS =
  "data-[redline=added]:bg-info-soft/35 data-[redline=removed]:bg-destructive-soft/35 data-[redline=modified]:bg-success-soft/35 dark:data-[redline=added]:bg-info-soft/60 dark:data-[redline=removed]:bg-destructive-soft/60 dark:data-[redline=modified]:bg-success-soft/60 dark:data-redline:border-edge-3";

export const getRedlineMark = (status?: RedlineStatus | null) =>
  status && status !== "unchanged" ? status : undefined;

export const getRedlineStatusClass = (status?: RedlineStatus | null) =>
  status === "added"
    ? redlineAddedValue
    : status === "removed"
      ? redlineOldValue
      : undefined;
