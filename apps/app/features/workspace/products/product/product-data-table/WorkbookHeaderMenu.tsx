import { useRef } from "react";
import {
  Cancel01Icon,
  FilterIcon,
  MoreHorizontalIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@uprevit/ui/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { cn } from "@uprevit/ui/lib/utils";

export function WorkbookHeaderMenu({
  axis,
  label,
  tooltipLabel,
  isReadOnly = false,
  sortDirection,
  onSort,
  hasFilter = false,
  onOpenFilter,
  onClearFilter,
  onInsert,
  onDelete,
  rowHeight,
  isCustomHeight,
  onHeight,
  triggerClassName,
}: {
  axis: "row" | "column";
  label: string;
  tooltipLabel?: string;
  isReadOnly?: boolean;
  sortDirection?: false | "asc" | "desc";
  onSort?: (direction: "asc" | "desc" | null) => void;
  hasFilter?: boolean;
  onOpenFilter?: () => void;
  onClearFilter?: () => void;
  onInsert: (after: boolean) => void;
  onDelete: () => void;
  rowHeight?: number;
  isCustomHeight?: boolean;
  onHeight?: (reset: boolean) => void;
  triggerClassName?: string;
}) {
  const openingFilterRef = useRef(false);
  const showSort = axis === "column" && !!onSort;
  const showFilter = axis === "column" && !!onOpenFilter;
  const showEdit = !isReadOnly;

  if (!showSort && !showFilter && !showEdit) return null;

  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <Button
              size="icon-2xs"
              variant="ghost"
              aria-label={label}
              className={cn(
                "size-5 rounded-[4px] text-foreground/40 hover:bg-foreground/[0.06] hover:text-foreground data-[state=open]:bg-foreground/[0.08] data-[state=open]:text-foreground",
                triggerClassName,
              )}
            >
              <Icon icon={MoreHorizontalIcon} size={12} strokeWidth={2} />
            </Button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent side="top">
          {tooltipLabel ?? (axis === "column" ? "Column options" : "Row options")}
        </TooltipContent>
      </Tooltip>
      <DropdownMenuContent
        align="start"
        className="min-w-[200px]"
        onCloseAutoFocus={(event) => {
          if (openingFilterRef.current) {
            event.preventDefault();
            openingFilterRef.current = false;
            onOpenFilter?.();
          }
        }}
      >
        {showSort && (
          <>
            <DropdownMenuItem
              onSelect={() => onSort(sortDirection === "asc" ? null : "asc")}
            >
              <span className="flex-1">Sort A → Z</span>
              {sortDirection === "asc" && (
                <Icon
                  icon={Tick02Icon}
                  size={13}
                  strokeWidth={2.2}
                  className="text-foreground"
                />
              )}
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => onSort(sortDirection === "desc" ? null : "desc")}
            >
              <span className="flex-1">Sort Z → A</span>
              {sortDirection === "desc" && (
                <Icon
                  icon={Tick02Icon}
                  size={13}
                  strokeWidth={2.2}
                  className="text-foreground"
                />
              )}
            </DropdownMenuItem>
          </>
        )}
        {showFilter && (
          <>
            {showSort && <DropdownMenuSeparator />}
            <DropdownMenuItem
              onSelect={() => {
                openingFilterRef.current = true;
              }}
            >
              <Icon icon={FilterIcon} size={13} strokeWidth={2} />
              <span className="flex-1">
                {hasFilter ? "Edit filter…" : "Filter column…"}
              </span>
              {hasFilter && (
                <span className="size-1.5 rounded-full bg-foreground" />
              )}
            </DropdownMenuItem>
            {hasFilter && onClearFilter && (
              <DropdownMenuItem onSelect={onClearFilter}>
                <Icon icon={Cancel01Icon} size={13} strokeWidth={2} />
                <span>Clear filter</span>
              </DropdownMenuItem>
            )}
          </>
        )}
        {(showSort || showFilter) && showEdit && <DropdownMenuSeparator />}
        {showEdit && (
          <>
            <DropdownMenuItem onSelect={() => onInsert(false)}>
              Insert {axis} {axis === "row" ? "above" : "left"}
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => onInsert(true)}>
              Insert {axis} {axis === "row" ? "below" : "right"}
            </DropdownMenuItem>
            {onHeight && (
              <>
                <DropdownMenuItem onSelect={() => onHeight(false)}>
                  <span className="flex-1">Row height</span>
                  {rowHeight !== undefined && (
                    <span className="font-mono text-[11.5px] text-faint-foreground tabular-nums">
                      {rowHeight} px
                    </span>
                  )}
                </DropdownMenuItem>
                {isCustomHeight && (
                  <DropdownMenuItem onSelect={() => onHeight(true)}>
                    Reset row height
                  </DropdownMenuItem>
                )}
              </>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onSelect={onDelete}>
              Delete {axis}
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
