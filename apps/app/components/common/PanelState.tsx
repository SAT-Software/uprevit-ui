"use client";

import type { IconSvgElement } from "@hugeicons/react";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import { cn } from "@uprevit/ui/lib/utils";
import type { ReactNode } from "react";

export function PanelState({
  icon,
  title,
  description,
  tone = "neutral",
  onRetry,
  action,
  className,
}: {
  icon: IconSvgElement;
  title: string;
  description: string;
  tone?: "neutral" | "error";
  onRetry?: () => void;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      role={tone === "error" ? "alert" : undefined}
      className={cn(
        "flex flex-1 flex-col items-center justify-center gap-2.5 px-5 py-[26px] text-center",
        className,
      )}
    >
      <div
        className={cn(
          "flex size-[38px] shrink-0 items-center justify-center rounded-lg shadow-[inset_0_0_0_1px_var(--stroke-primary)]",
          tone === "error" ? "text-destructive" : "bg-subtle text-icon",
        )}
      >
        <Icon icon={icon} size={17} strokeWidth={1.75} />
      </div>
      <div className="flex flex-col items-center gap-[3px]">
        <p className="text-body-s leading-4 font-medium text-foreground">
          {title}
        </p>
        <p className="max-w-[320px] text-label leading-[17px] text-muted-foreground">
          {description}
        </p>
      </div>
      {action}
      {onRetry ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onRetry}
          className="h-7 rounded-[7px] border-stroke-strong bg-card px-[11px] text-label font-medium shadow-[0_1px_2px_rgb(0_0_0/0.04)] hover:bg-surface-hover"
        >
          Try again
        </Button>
      ) : null}
    </div>
  );
}
