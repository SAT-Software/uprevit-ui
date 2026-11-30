"use client";

import * as React from "react";
import {
  AlertCircleIcon,
  Cancel01Icon,
  Search01Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import { TileRow, TileSpacerRow } from "@uprevit/ui/components/common/TileGrid";
import { track } from "@/lib/analytics";
import type { StandardEntry } from "./standards-data";
import {
  StandardsFilterPopover,
  type JurisdictionOption,
  type StandardsTypeFilter,
} from "./StandardsFilterPopover";

export type StandardCardSummary = Pick<
  StandardEntry,
  | "slug"
  | "title"
  | "code"
  | "jurisdiction"
  | "countryCode"
  | "region"
  | "type"
  | "authority"
  | "authorityShort"
  | "summary"
  | "udiStatusShort"
  | "languageShort"
  | "eifuShort"
>;

interface StandardsGlossarySectionProps {
  standards: StandardCardSummary[];
  disclaimer: string;
}

export default function StandardsGlossarySection({
  standards,
  disclaimer,
}: StandardsGlossarySectionProps) {
  const [query, setQuery] = React.useState("");
  const [typeFilter, setTypeFilter] =
    React.useState<StandardsTypeFilter>("all");
  const [selectedJurisdictions, setSelectedJurisdictions] = React.useState<
    string[]
  >([]);
  const [filterOpen, setFilterOpen] = React.useState(false);

  const normalizedQuery = query.trim().toLowerCase();

  const jurisdictionOptions = React.useMemo<JurisdictionOption[]>(() => {
    const seen = new Set<string>();
    const options: JurisdictionOption[] = [];
    for (const item of standards) {
      if (item.type !== "country-regulation" || seen.has(item.jurisdiction)) {
        continue;
      }
      seen.add(item.jurisdiction);
      options.push({
        jurisdiction: item.jurisdiction,
        countryCode: item.countryCode,
        region: item.region,
        authority: item.authority,
        authorityShort: item.authorityShort,
      });
    }
    return options;
  }, [standards]);

  const selectedJurisdictionSet = React.useMemo(
    () => new Set(selectedJurisdictions),
    [selectedJurisdictions],
  );

  const filteredStandards = React.useMemo(() => {
    return standards.filter((item) => {
      if (typeFilter !== "all" && item.type !== typeFilter) return false;
      if (
        selectedJurisdictionSet.size > 0 &&
        !selectedJurisdictionSet.has(item.jurisdiction)
      ) {
        return false;
      }
      if (!normalizedQuery) return true;

      const haystack = [
        item.jurisdiction,
        item.countryCode,
        item.region,
        item.title,
        item.code,
        item.authority,
        item.authorityShort,
        item.languageShort,
        item.udiStatusShort,
        item.eifuShort,
        item.summary,
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(normalizedQuery);
    });
  }, [standards, typeFilter, selectedJurisdictionSet, normalizedQuery]);

  const resultCount = filteredStandards.length;
  React.useEffect(() => {
    if (!normalizedQuery && typeFilter === "all" && !selectedJurisdictions.length) {
      return;
    }
    const timer = window.setTimeout(() => {
      track("standards_glossary_searched", {
        query: normalizedQuery || undefined,
        type: typeFilter,
        jurisdictions: selectedJurisdictions.join(",") || undefined,
        results: resultCount,
      });
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [normalizedQuery, typeFilter, selectedJurisdictions, resultCount]);

  const trailingPlaceholders =
    filteredStandards.length > 0 && filteredStandards.length % 3 !== 0
      ? 3 - (filteredStandards.length % 3)
      : 0;

  const activeFilterCount =
    (typeFilter !== "all" ? 1 : 0) + selectedJurisdictions.length;

  const handleSelectType = (nextType: StandardsTypeFilter) => {
    setTypeFilter(nextType);
    if (nextType === "international-standard") {
      setSelectedJurisdictions([]);
    }
  };

  const handleToggleJurisdiction = (jurisdiction: string) => {
    setSelectedJurisdictions((prev) =>
      prev.includes(jurisdiction)
        ? prev.filter((item) => item !== jurisdiction)
        : [...prev, jurisdiction],
    );
  };

  const handleToggleRegion = (regionJurisdictions: string[]) => {
    setSelectedJurisdictions((prev) => {
      const prevSet = new Set(prev);
      const allSelected = regionJurisdictions.every((item) =>
        prevSet.has(item),
      );
      if (allSelected) {
        const removeSet = new Set(regionJurisdictions);
        return prev.filter((item) => !removeSet.has(item));
      }
      const next = [...prev];
      for (const item of regionJurisdictions) {
        if (!prevSet.has(item)) {
          next.push(item);
        }
      }
      return next;
    });
  };

  const handleClearFilterSelections = () => {
    setTypeFilter("all");
    setSelectedJurisdictions([]);
  };

  const handleResetFilters = () => {
    setQuery("");
    setTypeFilter("all");
    setSelectedJurisdictions([]);
  };

  return (
    <>
      <TileRow
        as="section"
        aria-labelledby="standards-hero-heading"
        centerClassName="relative overflow-hidden px-5 pt-12 pb-9 sm:px-8 sm:pt-16 sm:pb-12 lg:px-10 lg:pt-[88px] lg:pb-16"
      >
        <div
          aria-hidden="true"
          className="tile-dots pointer-events-none absolute bottom-0 right-0 h-[280px] w-full overflow-hidden sm:h-[360px] lg:h-[420px]"
        >
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(ellipse 90% 85% at 100% 100%, transparent 0%, color-mix(in srgb, var(--tile-surface-solid) 70%, transparent) 55%, var(--tile-surface-solid) 100%)",
            }}
          />
        </div>

        <div className="relative flex flex-col gap-4 sm:gap-5">
          <h1
            id="standards-hero-heading"
            className="text-balance font-sans text-[30px] font-medium leading-[1.1] tracking-[-0.04em] text-foreground sm:text-[46px] lg:text-[60px] lg:leading-[1.07]"
          >
            Standards glossary
            <br />
            <span className="text-foreground/55">by country and region</span>
          </h1>
          <p className="max-w-[580px] text-pretty font-ui text-[15px] leading-[23px] text-muted-foreground sm:text-[17px] sm:leading-[27px] lg:text-lead lg:leading-[30px]">
            Structured summaries of medical device labeling, IFU, UDI, and
            language requirements across 15 major jurisdictions and 10
            international standards.
          </p>
        </div>
      </TileRow>

      <TileRow
        as="div"
        centerClassName="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-8 lg:px-10 lg:py-4"
      >
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex w-full items-center gap-2 sm:w-auto">
            <div className="relative min-w-0 flex-1 sm:w-[340px] sm:flex-initial lg:w-[400px]">
              <label htmlFor="standards-search" className="sr-only">
                Search standards and jurisdictions
              </label>
              <div className="flex h-9 items-center gap-2 rounded-md border border-border bg-card px-3 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors focus-within:border-foreground/30 focus-within:ring-2 focus-within:ring-ring/20 dark:border-edge-2 dark:bg-surface-2">
                <Icon
                  icon={Search01Icon}
                  size={15}
                  strokeWidth={1.8}
                  className="shrink-0 text-icon"
                />
                <input
                  id="standards-search"
                  type="text"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search country, authority, UDI, language, or ISO..."
                  className="w-full bg-transparent font-ui text-[13.5px] text-foreground placeholder:text-placeholder outline-none"
                />
                {query.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    className="inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-xs text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground"
                  >
                    <Icon icon={Cancel01Icon} size={13} strokeWidth={2} />
                  </button>
                )}
              </div>
            </div>

            <StandardsFilterPopover
              open={filterOpen}
              onOpenChange={setFilterOpen}
              typeFilter={typeFilter}
              onSelectType={handleSelectType}
              jurisdictionOptions={jurisdictionOptions}
              selectedJurisdictions={selectedJurisdictions}
              onToggleJurisdiction={handleToggleJurisdiction}
              onToggleRegion={handleToggleRegion}
              onClearJurisdictions={() => setSelectedJurisdictions([])}
              onResetFilters={handleClearFilterSelections}
              activeFilterCount={activeFilterCount}
              matchingCount={filteredStandards.length}
            />
          </div>

          {activeFilterCount > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {typeFilter !== "all" && (
                <span className="inline-flex h-7 items-center gap-1 rounded-md border border-border bg-card pl-2.5 pr-1 font-ui text-[12px] font-medium text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.02)] dark:border-edge-2 dark:bg-surface-2">
                  <span>
                    {typeFilter === "country-regulation"
                      ? "Country"
                      : "International"}
                  </span>
                  <button
                    type="button"
                    onClick={() => setTypeFilter("all")}
                    aria-label={`Remove ${typeFilter === "country-regulation" ? "Country" : "International"} scope filter`}
                    className="inline-flex size-5 cursor-pointer items-center justify-center rounded-xs text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground"
                  >
                    <Icon icon={Cancel01Icon} size={11} strokeWidth={2} />
                  </button>
                </span>
              )}

              {selectedJurisdictions.length > 0 &&
                selectedJurisdictions.length <= 2 &&
                selectedJurisdictions.map((jurisdiction) => (
                  <span
                    key={jurisdiction}
                    className="inline-flex h-7 items-center gap-1 rounded-md border border-border bg-card pl-2.5 pr-1 font-ui text-[12px] font-medium text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.02)] dark:border-edge-2 dark:bg-surface-2"
                  >
                    <span>{jurisdiction}</span>
                    <button
                      type="button"
                      onClick={() => handleToggleJurisdiction(jurisdiction)}
                      aria-label={`Remove ${jurisdiction} filter`}
                      className="inline-flex size-5 cursor-pointer items-center justify-center rounded-xs text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground"
                    >
                      <Icon icon={Cancel01Icon} size={11} strokeWidth={2} />
                    </button>
                  </span>
                ))}

              {selectedJurisdictions.length > 2 && (
                <span className="inline-flex h-7 items-center gap-1 rounded-md border border-border bg-card pl-2.5 pr-1 font-ui text-[12px] font-medium text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.02)] dark:border-edge-2 dark:bg-surface-2">
                  <button
                    type="button"
                    onClick={() => setFilterOpen(true)}
                    className="cursor-pointer tabular-nums hover:underline"
                  >
                    {selectedJurisdictions.length} jurisdictions
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedJurisdictions([])}
                    aria-label="Clear jurisdiction filters"
                    className="inline-flex size-5 cursor-pointer items-center justify-center rounded-xs text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground"
                  >
                    <Icon icon={Cancel01Icon} size={11} strokeWidth={2} />
                  </button>
                </span>
              )}

              {activeFilterCount > 1 && (
                <button
                  type="button"
                  onClick={handleClearFilterSelections}
                  className="cursor-pointer px-1 font-ui text-[12px] font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  Clear
                </button>
              )}
            </div>
          )}
        </div>

        <div
          role="status"
          aria-live="polite"
          className="shrink-0 font-ui text-body-s text-muted-foreground tabular-nums"
        >
          Showing {filteredStandards.length} of {standards.length} standards
        </div>
      </TileRow>

      {filteredStandards.length > 0 ? (
        <TileRow
          as="section"
          aria-label="Standards glossary directory"
          splitCenter
          centerClassName="grid grid-cols-1 gap-px md:grid-cols-2 lg:grid-cols-3"
        >
          {filteredStandards.map((item) => (
            <article
              key={item.slug}
              className="flex flex-col justify-between gap-5 rounded-tile bg-tile px-6 py-6 lg:px-7 lg:py-7"
            >
              <div className="flex flex-col gap-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-ui text-[12px] font-medium text-muted-foreground">
                    {item.authorityShort}
                  </span>
                  <span className="inline-flex h-5 shrink-0 items-center rounded-[5px] bg-muted px-2 font-ui text-[11px] font-medium text-muted-foreground dark:bg-surface-3">
                    {item.type === "country-regulation"
                      ? "Country"
                      : "Standard"}
                  </span>
                </div>

                <div className="flex flex-col gap-2">
                  <h2 className="text-balance font-sans text-[19px] font-medium leading-[1.3] tracking-[-0.02em] text-foreground">
                    {item.title}
                  </h2>
                  <p className="text-pretty font-ui text-body-m leading-[21px] text-muted-foreground">
                    {item.summary}
                  </p>
                </div>
              </div>

              <dl className="mt-auto divide-y divide-separator rounded-lg border border-separator bg-subtle/60 px-3 py-0.5 dark:bg-surface-2/60">
                <div className="flex items-baseline justify-between gap-3 py-2 font-ui text-[12px] leading-4">
                  <dt className="shrink-0 text-muted-foreground">Country</dt>
                  <dd className="text-right font-medium text-foreground">
                    {item.jurisdiction}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 py-2 font-ui text-[12px] leading-4">
                  <dt className="shrink-0 text-muted-foreground">UDI</dt>
                  <dd className="text-right font-medium text-foreground">
                    {item.udiStatusShort}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 py-2 font-ui text-[12px] leading-4">
                  <dt className="shrink-0 text-muted-foreground">Language</dt>
                  <dd className="text-right font-medium text-foreground">
                    {item.languageShort}
                  </dd>
                </div>
              </dl>
            </article>
          ))}

          {Array.from({ length: trailingPlaceholders }).map((_, index) => (
            <div
              key={`placeholder-${index}`}
              aria-hidden="true"
              className="hidden rounded-tile bg-tile lg:block"
            />
          ))}
        </TileRow>
      ) : (
        <TileRow
          as="section"
          aria-label="No matching standards"
          centerClassName="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center sm:px-10"
        >
          <span className="flex shrink-0 rounded-xl border border-separator bg-file-frame p-[3px] shadow-[0_1px_2px_rgba(0,0,0,0.05)] dark:border-edge-2 dark:bg-surface-3">
            <span className="flex size-9 items-center justify-center rounded-[9px] bg-card shadow-[0_1px_3px_rgba(0,0,0,0.1),0_1px_2px_-1px_rgba(0,0,0,0.1)] dark:bg-surface-2">
              <Icon
                icon={Search01Icon}
                size={18}
                strokeWidth={1.8}
                className="text-muted-foreground"
              />
            </span>
          </span>
          <h2 className="font-sans text-[20px] font-medium leading-[26px] tracking-[-0.02em] text-foreground">
            No matching regulations or standards
          </h2>
          <p className="max-w-[400px] font-ui text-body-m text-muted-foreground">
            Try clearing your search term or switching jurisdiction filters.
          </p>
          <Button
            type="button"
            variant="outline"
            size="default"
            onClick={handleResetFilters}
            className="mt-2 h-9 rounded-md bg-card px-4 font-ui text-[13.5px] shadow-[0_1px_2px_rgba(0,0,0,0.04)] active:scale-[0.97]"
          >
            Reset filters
          </Button>
        </TileRow>
      )}

      <TileRow
        as="div"
        centerClassName="flex items-start gap-3 bg-subtle/60 px-5 py-5 sm:px-8 lg:px-10"
      >
        <Icon
          icon={AlertCircleIcon}
          size={16}
          strokeWidth={1.8}
          className="mt-0.5 shrink-0 text-faint-foreground"
        />
        <p className="max-w-[920px] font-ui text-body-s leading-[20px] text-muted-foreground">
          {disclaimer}
        </p>
      </TileRow>

      <TileSpacerRow />
    </>
  );
}
