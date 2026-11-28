"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircleIcon,
  ArrowRight02Icon,
  Cancel01Icon,
  Search01Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { cn } from "@uprevit/ui/lib/utils";
import { TileRow, TileSpacerRow } from "@/components/TileGrid";
import type {
  StandardEntry,
  StandardEntryType,
} from "./standards-data";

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
  | "statusBadge"
  | "statusTone"
  | "summary"
  | "udiStatusShort"
  | "languageShort"
  | "eifuShort"
>;

interface StandardsGlossarySectionProps {
  standards: StandardCardSummary[];
  disclaimer: string;
}

type TypeFilter = "all" | StandardEntryType;

const ALL_JURISDICTION = "All";

const TYPE_OPTIONS: { value: TypeFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "country-regulation", label: "By Country" },
  { value: "international-standard", label: "International" },
];

const JURISDICTION_PILLS = [
  ALL_JURISDICTION,
  "International",
  "United States",
  "European Union",
  "United Kingdom",
  "Switzerland",
  "Canada",
  "Australia",
  "Japan",
  "China",
  "Brazil",
  "India",
  "South Korea",
  "Singapore",
  "Saudi Arabia",
  "Mexico",
  "EAEU",
] as const;

export default function StandardsGlossarySection({
  standards,
  disclaimer,
}: StandardsGlossarySectionProps) {
  const [query, setQuery] = React.useState("");
  const [typeFilter, setTypeFilter] = React.useState<TypeFilter>("all");
  const [activeJurisdiction, setActiveJurisdiction] =
    React.useState<string>(ALL_JURISDICTION);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredStandards = React.useMemo(() => {
    return standards.filter((item) => {
      if (typeFilter !== "all" && item.type !== typeFilter) return false;
      if (
        activeJurisdiction !== ALL_JURISDICTION &&
        item.jurisdiction !== activeJurisdiction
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
  }, [standards, typeFilter, activeJurisdiction, normalizedQuery]);

  const trailingPlaceholders =
    filteredStandards.length > 0 && filteredStandards.length % 3 !== 0
      ? 3 - (filteredStandards.length % 3)
      : 0;

  const handleSelectType = (nextType: TypeFilter) => {
    setTypeFilter(nextType);
    if (
      nextType === "international-standard" &&
      activeJurisdiction !== ALL_JURISDICTION &&
      activeJurisdiction !== "International"
    ) {
      setActiveJurisdiction(ALL_JURISDICTION);
    }
    if (
      nextType === "country-regulation" &&
      activeJurisdiction === "International"
    ) {
      setActiveJurisdiction(ALL_JURISDICTION);
    }
  };

  const handleSelectJurisdiction = (jurisdiction: string) => {
    setActiveJurisdiction(jurisdiction);
    if (jurisdiction === "International" && typeFilter === "country-regulation") {
      setTypeFilter("all");
    } else if (
      jurisdiction !== ALL_JURISDICTION &&
      jurisdiction !== "International" &&
      typeFilter === "international-standard"
    ) {
      setTypeFilter("all");
    }
  };

  const handleResetFilters = () => {
    setQuery("");
    setTypeFilter("all");
    setActiveJurisdiction(ALL_JURISDICTION);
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
        centerClassName="flex flex-col gap-3.5 px-5 py-4 sm:px-8 lg:px-10 lg:py-5"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-[440px]">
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

          <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-start">
            <div
              role="group"
              aria-label="Filter by standard type"
              className="inline-flex items-center gap-0.5 rounded-md border border-stroke-primary bg-muted p-0.5 dark:border-edge-2 dark:bg-surface-2"
            >
              {TYPE_OPTIONS.map((option) => {
                const isActive = typeFilter === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleSelectType(option.value)}
                    className={cn(
                      "cursor-pointer rounded-[4px] px-2.5 py-1 font-ui text-[12px] font-medium leading-4 outline-none transition-[color,background-color] duration-150 focus-visible:ring-2 focus-visible:ring-ring",
                      isActive
                        ? "bg-card text-foreground shadow-2xs dark:bg-surface-3"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            <div
              role="status"
              aria-live="polite"
              className="font-mono text-label text-faint-foreground tabular-nums"
            >
              Showing {filteredStandards.length} of {standards.length}{" "}
              standards
            </div>
          </div>
        </div>

        <div
          role="group"
          aria-label="Filter by jurisdiction"
          className="flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0"
        >
          {JURISDICTION_PILLS.map((jurisdiction) => {
            const isActive = activeJurisdiction === jurisdiction;
            return (
              <button
                key={jurisdiction}
                type="button"
                aria-pressed={isActive}
                onClick={() => handleSelectJurisdiction(jurisdiction)}
                className={cn(
                  "inline-flex h-7 shrink-0 cursor-pointer items-center rounded-md px-2.5 font-ui text-[12px] font-medium leading-4 outline-none transition-[color,background-color,transform] duration-150 focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]",
                  isActive
                    ? "border border-primary-700 bg-primary text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]"
                    : "border border-border bg-card text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:bg-surface-hover dark:border-edge-2 dark:bg-surface-2 dark:hover:bg-surface-3",
                )}
              >
                {jurisdiction}
              </button>
            );
          })}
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
            <Link
              key={item.slug}
              href={`/resources/standards/${item.slug}`}
              className="group flex flex-col justify-between gap-6 rounded-tile bg-tile px-6 py-6 outline-none transition-colors duration-150 hover:bg-surface-hover/50 focus-visible:ring-2 focus-visible:ring-ring lg:px-7 lg:py-7"
            >
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-mono text-caption uppercase tracking-label text-faint-foreground">
                    {item.jurisdiction} · {item.authorityShort}
                  </span>
                  <span className="inline-flex h-5 shrink-0 items-center rounded-xs bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground dark:bg-surface-4">
                    {item.type === "country-regulation"
                      ? "Country"
                      : "Standard"}
                  </span>
                </div>

                <div className="flex flex-col gap-2">
                  <h2 className="text-balance font-sans text-[20px] font-medium leading-[26px] tracking-[-0.02em] text-foreground transition-colors duration-150 group-hover:text-primary dark:group-hover:text-primary-text">
                    {item.title}
                  </h2>
                  <p className="line-clamp-2 font-ui text-body-m leading-[21px] text-muted-foreground">
                    {item.summary}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <span className="inline-flex h-6 items-center rounded-sm border border-separator bg-subtle px-2 font-mono text-[11px] text-fg-secondary dark:bg-surface-2">
                    UDI: {item.udiStatusShort}
                  </span>
                  <span className="inline-flex h-6 items-center rounded-sm border border-separator bg-subtle px-2 font-mono text-[11px] text-fg-secondary dark:bg-surface-2">
                    Lang: {item.languageShort}
                  </span>
                  <span className="inline-flex h-6 items-center rounded-sm border border-separator bg-subtle px-2 font-mono text-[11px] text-fg-secondary dark:bg-surface-2">
                    eIFU: {item.eifuShort}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-separator pt-4">
                <span className="font-ui text-body-s font-medium text-foreground transition-colors duration-150 group-hover:text-primary dark:group-hover:text-primary-text">
                  View details
                </span>
                <Icon
                  icon={ArrowRight02Icon}
                  size={14}
                  strokeWidth={1.8}
                  className="text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-foreground"
                />
              </div>
            </Link>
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
          <span className="flex shrink-0 rounded-xl border border-separator bg-file-frame p-[3px] shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
            <span className="flex size-9 items-center justify-center rounded-[9px] bg-card shadow-[0_1px_3px_rgba(0,0,0,0.1),0_1px_2px_-1px_rgba(0,0,0,0.1)]">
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
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-2 inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-sm border border-stroke-strong bg-card px-4 font-ui text-[13.5px] font-medium text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] outline-none transition-[background-color,transform] duration-150 hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]"
          >
            Reset filters
          </button>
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
