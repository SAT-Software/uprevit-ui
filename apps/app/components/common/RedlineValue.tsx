import type { ReactNode } from "react";
import type { DiffItem } from "@/utils/deepDiff";
import {
  redlineAddedValue,
  redlineNewValue,
  redlineOldValue,
} from "@/utils/redlineStyles";
import { cn } from "@uprevit/ui/lib/utils";

type RedlineValueProps = {
  value: ReactNode;
  diff?: DiffItem | null;
  formatFn?: (value: unknown, className: string) => ReactNode;
};

/** Old value struck through, then the new one. They share a line when they fit. */
export function RedlineValue({
  value,
  diff,
  formatFn = (v) => String(v ?? ""),
}: RedlineValueProps) {
  if (!diff) return <>{value}</>;

  const newClass = diff.status === "added" ? redlineAddedValue : redlineNewValue;

  return (
    <span className="inline-flex max-w-full flex-wrap gap-x-2 whitespace-pre-line wrap-anywhere">
      {diff.status !== "added" && (
        <del className={cn("max-w-full", redlineOldValue)}>
          {formatFn(diff.old_value, redlineOldValue)}
        </del>
      )}
      {diff.status !== "removed" && (
        <ins className={cn("max-w-full no-underline", newClass)}>
          {formatFn(diff.new_value, newClass)}
        </ins>
      )}
    </span>
  );
}
