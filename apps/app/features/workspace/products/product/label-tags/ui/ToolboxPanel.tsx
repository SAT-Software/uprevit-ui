"use client";

import { ReactNode, useState } from "react";
import type { IconSvgElement } from "@hugeicons/react";

import { Button } from "@uprevit/ui/components/ui/button";
import { Icon } from "@uprevit/ui/components/common/Icon";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@uprevit/ui/components/ui/popover";
import { MarkerBaseEditor } from "@markerjs/markerjs3";
import { cn } from "@uprevit/ui/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";

type Props = {
  title: string;
  icon: IconSvgElement;
  variant?: "ghost" | "outline" | "secondary";
  onOpenChange?: (open: boolean) => void;
  children: ReactNode;
} & React.ComponentProps<"div">;

export type PanelProps = {
  markerEditor: MarkerBaseEditor;
  variant?: "ghost" | "outline" | "secondary";
  onMarkerChange?: () => void;
};

const ToolboxPanel = ({
  title,
  icon,
  variant = "ghost",
  onOpenChange,
  children,
  className,
  ...props
}: Props) => {
  const [popoverOpen, setPopoverOpen] = useState(false);

  const handleOpenChange = (nextOpen: boolean) => {
    setPopoverOpen(nextOpen);
    onOpenChange?.(nextOpen);
  };

  return (
    <div className="inline-flex">
      <Tooltip>
        <Popover open={popoverOpen} onOpenChange={handleOpenChange}>
          <TooltipTrigger asChild>
            <PopoverTrigger asChild>
              <Button
                variant={variant}
                size="icon-sm"
                className="size-7"
                aria-label={title}
              >
                <Icon icon={icon} size={14} strokeWidth={2} />
              </Button>
            </PopoverTrigger>
          </TooltipTrigger>
          <PopoverContent className="w-auto min-w-48 p-4">
            <div
              className={cn("flex flex-col space-y-6", className)}
              {...props}
            >
              <h2 className="text-sm font-semibold">{title}</h2>
              {children}
            </div>
          </PopoverContent>
        </Popover>
        <TooltipContent>
          <p>{title}</p>
        </TooltipContent>
      </Tooltip>
    </div>
  );
};

export default ToolboxPanel;
