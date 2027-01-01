"use client";

import { useTheme } from "next-themes";
import { cn } from "@uprevit/ui/lib/utils";
import { useProductStages } from "@/hooks/workspace/useProductStages";
import type { ProductStageRef } from "@/types/product";
import { resolveProductStageColor } from "@/utils/product/product-stage";

export function ProductStageMark({
  name,
  color,
  className,
}: {
  name: string;
  color?: string;
  className?: string;
}) {
  const { resolvedTheme } = useTheme();

  return (
    <span
      title={name}
      className={cn(
        "inline-flex min-w-0 items-center gap-1.75 font-ui text-label leading-4 font-medium text-foreground",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="h-3.5 w-0.75 shrink-0 rounded-xs bg-muted-foreground"
        style={color ? { backgroundColor: resolveProductStageColor(color, resolvedTheme) } : undefined}
      />
      <span className="truncate">{name}</span>
    </span>
  );
}

export function ProductStageBadge({
  stage,
  className,
  showEmpty = false,
}: {
  stage?: ProductStageRef | null;
  className?: string;
  showEmpty?: boolean;
}) {
  const { stages } = useProductStages();

  if (!stage) {
    return showEmpty ? (
      <span className="font-ui text-label text-muted-foreground">—</span>
    ) : null;
  }

  const current = stages.find((item) => item.id === stage.id);
  return (
    <ProductStageMark
      name={current?.name ?? stage.name}
      color={current?.color}
      className={className}
    />
  );
}
