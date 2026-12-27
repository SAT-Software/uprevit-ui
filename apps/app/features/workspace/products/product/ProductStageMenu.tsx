"use client";

import { ArrowDown01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@uprevit/ui/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { cn } from "@uprevit/ui/lib/utils";
import { ProductStageBadge, ProductStageMark } from "@/components/common/ProductStageBadge";
import { HERO_CHIP_CLASS } from "@/features/workspace/common/WorkspaceListPrimitives";
import { useSetProductStage } from "@/hooks/product/useSetProductStage";
import { useProductStages } from "@/hooks/workspace/useProductStages";
import type { ProductStageRef } from "@/types/product";
import { PRODUCT_STAGE_HINT } from "@/utils/product/product-stage";

const CHIP_CLASS = cn(HERO_CHIP_CLASS, "h-6.5 gap-1.5 px-2.5 shadow-none");

export function ProductStageMenu({
  productId,
  stage,
  canSetStage,
}: {
  productId: string;
  stage?: ProductStageRef | null;
  canSetStage: boolean;
}) {
  const { stages } = useProductStages();
  const { mutate: setStage, isPending } = useSetProductStage();

  if (!canSetStage || (!stages.length && !stage)) {
    if (!stage) return null;
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <span className={CHIP_CLASS}>
            <ProductStageBadge stage={stage} />
          </span>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="max-w-64">{PRODUCT_STAGE_HINT}</TooltipContent>
      </Tooltip>
    );
  }

  const select = (stageId: string | null) => {
    if ((stage?.id ?? null) !== stageId) setStage({ productId, stageId });
  };

  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              disabled={isPending}
              className={cn(CHIP_CLASS, "cursor-pointer hover:bg-surface-hover disabled:opacity-60")}
              aria-label="Change stage"
            >
              {stage ? (
                <ProductStageBadge stage={stage} className="max-w-40" />
              ) : (
                <span className="text-label font-medium text-muted-foreground">Set stage</span>
              )}
              <Icon icon={ArrowDown01Icon} size={12} strokeWidth={2} className="text-icon" />
            </button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="max-w-64">{PRODUCT_STAGE_HINT}</TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="start" className="w-55 rounded-xl border border-border bg-popover p-1.5 shadow-lg">
        <DropdownMenuLabel className="text-caption font-medium text-muted-foreground">Stage</DropdownMenuLabel>
        {stages.map((item) => (
          <DropdownMenuItem
            key={item.id}
            className="justify-between gap-2 rounded-md"
            onSelect={() => select(item.id ?? null)}
          >
            <ProductStageMark name={item.name} color={item.color} />
            {item.id === stage?.id ? <Icon icon={Tick02Icon} size={14} className="text-muted-foreground" /> : null}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem className="justify-between gap-2 rounded-md text-body-s" onSelect={() => select(null)}>
          <span className="text-muted-foreground">No stage</span>
          {!stage ? <Icon icon={Tick02Icon} size={14} className="text-muted-foreground" /> : null}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
