"use client";

import * as React from "react";
import {
  Cancel01Icon,
  FilterHorizontalIcon,
  Globe02Icon,
  Search01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@uprevit/ui/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { cn } from "@uprevit/ui/lib/utils";
import type { StandardEntryType, StandardRegion } from "./standards-data";

export type StandardsTypeFilter = "all" | StandardEntryType;

export interface JurisdictionOption {
  jurisdiction: string;
  countryCode: string;
  region: StandardRegion;
  authority: string;
  authorityShort: string;
}

interface StandardsFilterPopoverProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  typeFilter: StandardsTypeFilter;
  onSelectType: (type: StandardsTypeFilter) => void;
  jurisdictionOptions: JurisdictionOption[];
  selectedJurisdictions: string[];
  onToggleJurisdiction: (jurisdiction: string) => void;
  onToggleRegion: (jurisdictions: string[]) => void;
  onClearJurisdictions: () => void;
  onResetFilters: () => void;
  activeFilterCount: number;
  matchingCount: number;
}

const TYPE_OPTIONS: { value: StandardsTypeFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "country-regulation", label: "Country" },
  { value: "international-standard", label: "International" },
];

const REGION_ORDER: StandardRegion[] = [
  "North America",
  "Europe",
  "Asia-Pacific",
  "Latin America",
  "Middle East",
  "Eurasia",
  "Global",
];

export function StandardsFilterPopover({
  open,
  onOpenChange,
  typeFilter,
  onSelectType,
  jurisdictionOptions,
  selectedJurisdictions,
  onToggleJurisdiction,
  onToggleRegion,
  onClearJurisdictions,
  onResetFilters,
  activeFilterCount,
  matchingCount,
}: StandardsFilterPopoverProps) {
  const [jurisdictionQuery, setJurisdictionQuery] = React.useState("");

  const handleOpenChange = (nextOpen: boolean) => {
    onOpenChange(nextOpen);
    if (!nextOpen) {
      setJurisdictionQuery("");
    }
  };

  const selectedSet = React.useMemo(
    () => new Set(selectedJurisdictions),
    [selectedJurisdictions],
  );

  const groupedJurisdictions = React.useMemo(() => {
    const normalized = jurisdictionQuery.trim().toLowerCase();
    const filtered = normalized
      ? jurisdictionOptions.filter((option) =>
          [
            option.jurisdiction,
            option.countryCode,
            option.region,
            option.authorityShort,
            option.authority,
          ]
            .join(" ")
            .toLowerCase()
            .includes(normalized),
        )
      : jurisdictionOptions;

    const map = new Map<StandardRegion, JurisdictionOption[]>();
    for (const option of filtered) {
      const existing = map.get(option.region);
      if (existing) {
        existing.push(option);
      } else {
        map.set(option.region, [option]);
      }
    }

    return REGION_ORDER.filter((region) => map.has(region)).map((region) => ({
      region,
      items: map.get(region) ?? [],
    }));
  }, [jurisdictionOptions, jurisdictionQuery]);

  const hasActiveFilters = activeFilterCount > 0;
  const tooltipText = hasActiveFilters
    ? `Filter standards · ${activeFilterCount} active`
    : "Filter standards";

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <Tooltip open={open ? false : undefined}>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>
            <button
              type="button"
              aria-label={
                hasActiveFilters
                  ? `Filter standards, ${activeFilterCount} active`
                  : "Filter standards"
              }
              className={cn(
                "relative inline-flex size-9 shrink-0 items-center justify-center rounded-md border shadow-[0_1px_2px_rgba(0,0,0,0.03)] outline-none transition-[color,background-color,border-color,transform] duration-150 focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]",
                hasActiveFilters
                  ? "border-stroke-strong bg-surface-selected text-foreground hover:bg-surface-selected/80 dark:border-edge-3 dark:bg-surface-selected dark:hover:bg-surface-3"
                  : open
                    ? "border-foreground/30 bg-surface-hover text-foreground dark:border-edge-3 dark:bg-surface-3"
                    : "border-border bg-card text-fg-secondary hover:bg-surface-hover hover:text-foreground dark:border-edge-2 dark:bg-surface-2 dark:hover:bg-surface-3",
              )}
            >
              <Icon icon={FilterHorizontalIcon} size={16} strokeWidth={1.8} />
              {hasActiveFilters && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-1.5 -right-1.5 flex size-4 items-center justify-center rounded-full bg-foreground font-ui text-[10px] font-semibold leading-none text-background tabular-nums ring-2 ring-tile"
                >
                  {activeFilterCount}
                </span>
              )}
            </button>
          </PopoverTrigger>
        </TooltipTrigger>
        <TooltipContent side="top" sideOffset={6} className="font-ui">
          {tooltipText}
        </TooltipContent>
      </Tooltip>

      <PopoverContent
        align="start"
        sideOffset={8}
        className="w-[320px] overflow-hidden p-0 font-ui sm:w-[348px]"
      >
        <div className="flex items-center justify-between border-b border-separator px-3.5 py-2.5">
          <span className="text-[13px] font-medium text-foreground">
            Filter standards
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="cursor-pointer rounded-xs text-[12px] font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Reset all
            </button>
          )}
        </div>

        <div className="border-b border-separator px-3.5 py-3">
          <span className="mb-2 block text-[11px] font-medium uppercase tracking-[0.06em] text-faint-foreground">
            Scope
          </span>
          <div
            role="radiogroup"
            aria-label="Filter by standard type"
            className="grid grid-cols-3 gap-1 rounded-lg bg-muted p-1 dark:bg-surface-2"
          >
            {TYPE_OPTIONS.map((option) => {
              const isSelected = typeFilter === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => onSelectType(option.value)}
                  className={cn(
                    "inline-flex h-7 cursor-pointer items-center justify-center rounded-md px-2 text-[12px] font-medium transition-[color,background-color,box-shadow] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isSelected
                      ? "bg-card text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-surface-3"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        {typeFilter === "international-standard" ? (
          <div className="flex flex-col items-center gap-2 px-4 py-7 text-center">
            <span className="flex size-9 items-center justify-center rounded-lg border border-separator bg-subtle text-muted-foreground dark:border-edge-2 dark:bg-surface-2">
              <Icon icon={Globe02Icon} size={17} strokeWidth={1.7} />
            </span>
            <div className="flex flex-col gap-0.5">
              <p className="text-[13px] font-medium text-foreground">
                Global ISO &amp; IEC standards
              </p>
              <p className="text-[12px] leading-[17px] text-muted-foreground">
                International standards apply across jurisdictions.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectType("country-regulation")}
              className="mt-1 cursor-pointer text-[12px] font-medium text-foreground underline underline-offset-4 transition-opacity hover:opacity-75"
            >
              Filter by country instead
            </button>
          </div>
        ) : (
          <div className="flex flex-col">
            <div className="flex items-center justify-between px-3.5 pt-3 pb-2">
              <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-faint-foreground">
                Jurisdiction
              </span>
              {selectedJurisdictions.length > 0 ? (
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-medium text-foreground tabular-nums">
                    {selectedJurisdictions.length} selected
                  </span>
                  <button
                    type="button"
                    onClick={onClearJurisdictions}
                    className="cursor-pointer text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Clear
                  </button>
                </div>
              ) : (
                <span className="text-[11px] text-faint-foreground tabular-nums">
                  {jurisdictionOptions.length} markets
                </span>
              )}
            </div>

            <div className="px-3.5 pb-2">
              <div className="flex h-8 items-center gap-2 rounded-md border border-border bg-subtle/60 px-2.5 transition-colors focus-within:border-foreground/30 focus-within:bg-card dark:border-edge-2 dark:bg-surface-2">
                <Icon
                  icon={Search01Icon}
                  size={13}
                  strokeWidth={1.8}
                  className="shrink-0 text-icon"
                />
                <input
                  type="text"
                  value={jurisdictionQuery}
                  onChange={(event) => setJurisdictionQuery(event.target.value)}
                  placeholder="Find country, region, or authority..."
                  aria-label="Filter jurisdictions"
                  className="w-full bg-transparent text-[12.5px] text-foreground placeholder:text-placeholder outline-none"
                />
                {jurisdictionQuery.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setJurisdictionQuery("")}
                    aria-label="Clear jurisdiction search"
                    className="inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-xs text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <Icon icon={Cancel01Icon} size={11} strokeWidth={2} />
                  </button>
                )}
              </div>
            </div>

            <div
              role="group"
              aria-label="Filter by jurisdiction"
              className="max-h-[244px] overflow-y-auto px-2 pb-2"
            >
              {groupedJurisdictions.length > 0 ? (
                groupedJurisdictions.map(({ region, items }) => {
                  const regionJurisdictions = items.map(
                    (item) => item.jurisdiction,
                  );
                  const allRegionSelected = regionJurisdictions.every((name) =>
                    selectedSet.has(name),
                  );

                  return (
                    <div key={region} className="pt-1.5 first:pt-0.5">
                      <div className="flex items-center justify-between px-2 py-1">
                        <span className="text-[11px] font-medium text-faint-foreground">
                          {region}
                        </span>
                        {items.length > 1 && (
                          <button
                            type="button"
                            onClick={() => onToggleRegion(regionJurisdictions)}
                            className="cursor-pointer text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground"
                          >
                            {allRegionSelected ? "Clear" : "Select all"}
                          </button>
                        )}
                      </div>
                      <div className="flex flex-col gap-0.5">
                        {items.map((option) => {
                          const isChecked = selectedSet.has(
                            option.jurisdiction,
                          );
                          return (
                            <button
                              key={option.jurisdiction}
                              type="button"
                              role="checkbox"
                              aria-checked={isChecked}
                              onClick={() =>
                                onToggleJurisdiction(option.jurisdiction)
                              }
                              className={cn(
                                "flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                isChecked
                                  ? "bg-surface-selected/70 text-foreground dark:bg-surface-selected"
                                  : "text-fg-secondary hover:bg-surface-hover hover:text-foreground",
                              )}
                            >
                              <span className="flex min-w-0 items-center gap-2.5">
                                <span
                                  aria-hidden="true"
                                  className={cn(
                                    "flex size-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors",
                                    isChecked
                                      ? "border-foreground bg-foreground text-background"
                                      : "border-stroke-strong bg-card dark:border-edge-3 dark:bg-surface-2",
                                  )}
                                >
                                  {isChecked && (
                                    <Icon
                                      icon={Tick02Icon}
                                      size={11}
                                      strokeWidth={2.5}
                                    />
                                  )}
                                </span>
                                <span
                                  className={cn(
                                    "truncate text-[13px]",
                                    isChecked && "font-medium text-foreground",
                                  )}
                                >
                                  {option.jurisdiction}
                                </span>
                              </span>
                              <span className="shrink-0 text-[11.5px] text-faint-foreground">
                                {option.authorityShort}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="px-3 py-6 text-center text-[12.5px] text-muted-foreground">
                  No jurisdictions match &ldquo;{jurisdictionQuery}&rdquo;
                </p>
              )}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-separator bg-subtle/60 px-3.5 py-2 dark:bg-surface-2/60">
          <span className="text-[12px] text-muted-foreground tabular-nums">
            {matchingCount} matching{" "}
            {matchingCount === 1 ? "standard" : "standards"}
          </span>
          <button
            type="button"
            onClick={() => handleOpenChange(false)}
            className="inline-flex h-7 cursor-pointer items-center rounded-md border border-border bg-card px-2.5 text-[12px] font-medium text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors hover:bg-surface-hover dark:border-edge-2 dark:bg-surface-3"
          >
            Done
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
