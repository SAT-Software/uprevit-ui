import { cn } from "@uprevit/ui/lib/utils";

export const redlineOldValue =
  "line-through text-sm text-destructive/75";

export const redlineNewValue =
  "text-sm font-semibold text-destructive";

export const redlineOldValueCompact =
  "text-sm text-destructive/75 line-through";

export const redlineNewValueCompact = "text-sm text-destructive";

export const redlineBadgeAdded =
  "text-destructive bg-transparent border-destructive/60";

export const redlineBadgeRemoved =
  "text-destructive/80 bg-transparent border-destructive/50 line-through";

export const redlineBadgeModified =
  "text-destructive bg-transparent border-destructive/60";

export const redlineBadgeBase =
  "font-bold tracking-wider border";

export const redlineCardAdded =
  "border-destructive/60 bg-transparent";

export const redlineCardRemoved =
  "border-destructive/50 bg-transparent opacity-70";

export const redlineCardModified =
  "border-destructive/60 bg-transparent";

export const redlineFieldHighlightRemoved =
  "border border-destructive/50 bg-transparent text-destructive line-through";

export const redlineFieldHighlightAdded =
  "border border-destructive/60 bg-transparent text-destructive";

export const redlineFieldHighlightModified =
  "border border-destructive/60 bg-transparent text-destructive";

export const redlineHighlightRing =
  "ring-1 ring-destructive/60 ring-inset";

export const redlineHighlightBorder =
  "ring-1 ring-destructive/60 border-destructive/60";

export function getRedlineHighlightInsetShadow(_theme: "light" | "dark"): string {
  return "inset 0 0 0 1px var(--destructive)";
}

export function cnRedlineBadge(
  variant: "added" | "removed" | "modified",
  className?: string,
) {
  const variantClass =
    variant === "added"
      ? redlineBadgeAdded
      : variant === "removed"
        ? redlineBadgeRemoved
        : redlineBadgeModified;
  return cn(redlineBadgeBase, variantClass, className);
}

export const redlineChipAdded =
  "border-destructive/60 text-destructive bg-transparent";

export const redlineChipRemoved =
  "border-destructive/50 text-destructive/80 bg-transparent line-through";

export const redlineBannerText = "text-destructive";
