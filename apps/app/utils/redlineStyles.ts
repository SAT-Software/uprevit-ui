import type { RedlineStatus } from "@/utils/redlineArray";

export const redlineOldValue = "text-destructive-strong line-through";
export const redlineNewValue = "text-success-foreground";
export const redlineAddedValue = "text-info-foreground";

export const getRedlineStatusClass = (status?: RedlineStatus | null) =>
  status === "added"
    ? redlineAddedValue
    : status === "removed"
      ? redlineOldValue
      : undefined;
