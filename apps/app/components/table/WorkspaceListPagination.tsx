"use client";

import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
} from "@uprevit/ui/components/ui/pagination";
import { cn } from "@uprevit/ui/lib/utils";

type PaginationInfo = {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  limit: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
};

type WorkspaceListPaginationProps = {
  pagination?: PaginationInfo;
  onPageChange: (page: number) => void;
  itemLabel?: { singular: string; plural: string };
  className?: string;
  compact?: boolean;
};

function getPageItems(
  currentPage: number,
  totalPages: number,
): (number | "ellipsis")[] {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);
  const items: (number | "ellipsis")[] = [1];

  if (start > 2) items.push("ellipsis");
  for (let page = start; page <= end; page++) items.push(page);
  if (end < totalPages - 1) items.push("ellipsis");
  items.push(totalPages);

  return items;
}

export function WorkspaceListPagination({
  pagination,
  onPageChange,
  itemLabel = { singular: "item", plural: "items" },
  className,
  compact = false,
}: WorkspaceListPaginationProps) {
  const currentPage = pagination?.currentPage ?? 1;
  const totalPages = Math.max(pagination?.totalPages ?? 1, 1);
  const totalCount = pagination?.totalCount ?? 0;
  const limit = pagination?.limit ?? 10;
  const start = totalCount === 0 ? 0 : (currentPage - 1) * limit + 1;
  const end = Math.min(currentPage * limit, totalCount);
  const canPrevious = currentPage > 1;
  const canNext = currentPage < totalPages;

  if (compact) {
    return (
      <div
        className={cn(
          "flex h-[50px] w-full items-center justify-between gap-3 border-t border-separator px-4",
          className,
        )}
      >
        <p
          className="text-label whitespace-nowrap leading-4 text-muted-foreground"
          aria-live="polite"
        >
          Showing{" "}
          <span className="tabular-nums">
            {start}–{end}
          </span>{" "}
          of{" "}
          <span className="tabular-nums">
            {totalCount} {totalCount === 1 ? itemLabel.singular : itemLabel.plural}
          </span>
        </p>
        <div className="flex items-center gap-2">
          <span className="text-label leading-4 text-muted-foreground">
            Page <span className="tabular-nums">{currentPage}</span> of{" "}
            <span className="tabular-nums">{totalPages}</span>
          </span>
          <Button
            variant="outline"
            size="icon-xs"
            className="size-7 rounded-sm border-border bg-card p-0 text-icon shadow-[0_1px_2px_rgb(0_0_0/0.04)] hover:bg-surface-hover hover:text-foreground disabled:opacity-50"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={!canPrevious}
            aria-label="Go to previous page"
          >
            <Icon icon={ArrowLeft01Icon} size={14} strokeWidth={1.8} />
          </Button>
          <Button
            variant="outline"
            size="icon-xs"
            className="size-7 rounded-sm border-border bg-card p-0 text-fg-secondary shadow-[0_1px_2px_rgb(0_0_0/0.04)] hover:bg-surface-hover hover:text-foreground disabled:opacity-50"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={!canNext}
            aria-label="Go to next page"
          >
            <Icon icon={ArrowRight01Icon} size={14} strokeWidth={1.8} />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex h-11 w-full items-center justify-between gap-3 border-t border-separator px-4",
        className,
      )}
    >
      <p
        className="text-label whitespace-nowrap text-muted-foreground"
        aria-live="polite"
      >
        <span className="font-medium text-foreground tabular-nums">
          {start}–{end}
        </span>{" "}
        of{" "}
        <span className="tabular-nums">
          {totalCount} {totalCount === 1 ? itemLabel.singular : itemLabel.plural}
        </span>
      </p>
      <Pagination className="mx-0 w-auto justify-end">
        <PaginationContent className="gap-1">
          <PaginationItem>
            <Button
              variant="ghost"
              size="icon-xs"
              className="size-7 rounded-sm text-icon hover:bg-surface-hover hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
              onClick={() => onPageChange(currentPage - 1)}
              disabled={!canPrevious}
              aria-label="Go to previous page"
            >
              <Icon icon={ArrowLeft01Icon} size={14} strokeWidth={2} />
            </Button>
          </PaginationItem>
          {getPageItems(currentPage, totalPages).map((item, index) => (
            <PaginationItem key={item === "ellipsis" ? `ellipsis-${index}` : item}>
              {item === "ellipsis" ? (
                <span
                  aria-hidden
                  className="flex size-7 items-center justify-center text-label text-faint-foreground"
                >
                  …
                </span>
              ) : (
                <Button
                  variant={item === currentPage ? "outline" : "ghost"}
                  size="icon-xs"
                  className={cn(
                    "size-7 rounded-sm text-label font-medium tabular-nums",
                    item === currentPage
                      ? "border-border bg-card text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)]"
                      : "text-muted-foreground hover:bg-surface-hover hover:text-foreground",
                  )}
                  aria-label={`Page ${item}`}
                  aria-current={item === currentPage ? "page" : undefined}
                  onClick={() => onPageChange(item)}
                >
                  {item}
                </Button>
              )}
            </PaginationItem>
          ))}
          <PaginationItem>
            <Button
              variant="ghost"
              size="icon-xs"
              className="size-7 rounded-sm text-icon hover:bg-surface-hover hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
              onClick={() => onPageChange(currentPage + 1)}
              disabled={!canNext}
              aria-label="Go to next page"
            >
              <Icon icon={ArrowRight01Icon} size={14} strokeWidth={2} />
            </Button>
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
}
