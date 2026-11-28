"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircleIcon,
  ArrowDown01Icon,
  ArrowLeft02Icon,
  ArrowRight02Icon,
  ArrowUpRight01Icon,
  Copy01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { cn } from "@uprevit/ui/lib/utils";
import { TileRow, TileSpacerRow } from "@/components/TileGrid";
import { StatusBadge } from "@/features/marketing/landing-page/StatusBadge";
import {
  STANDARDS_DISCLAIMER,
  type StandardEntry,
  type UdiStatusTone,
} from "./standards-data";

const SECTION_NAV = [
  { id: "overview", title: "Overview" },
  { id: "labeling-ifu", title: "Labeling & IFU Requirements" },
  { id: "udi-rules", title: "UDI & Database Rules" },
  { id: "language-notes", title: "Language & Regional Notes" },
  { id: "references", title: "Official References" },
] as const;

const UDI_DOT_CLASS: Record<UdiStatusTone, string> = {
  mandatory: "bg-success",
  phased: "bg-warning",
  deferred: "bg-stage-draft",
  standard: "bg-primary",
};

function getHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function CopyStandardLinkButton({
  className,
  size = "sm",
}: {
  className?: string;
  size?: "sm" | "md";
}) {
  const [copied, setCopied] = React.useState(false);
  const resetTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  React.useEffect(() => {
    return () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
      resetTimerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleCopy}
        className={cn(
          "inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-border bg-card font-ui font-medium text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] outline-none transition-[color,background-color,transform] duration-150 hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] dark:border-edge-2 dark:bg-surface-2 dark:hover:bg-surface-3",
          size === "md"
            ? "h-9 border-stroke-strong px-3.5 text-[13.5px] leading-4"
            : "h-7 rounded-md px-2.5 text-[12px] leading-4",
          className,
        )}
      >
        <Icon
          icon={copied ? Tick02Icon : Copy01Icon}
          size={size === "md" ? 14 : 12}
          strokeWidth={2}
          className={copied ? "text-success" : "text-icon"}
        />
        <span>{copied ? "Copied link" : "Copy link"}</span>
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? "Page link copied to clipboard." : ""}
      </span>
    </>
  );
}

export interface StandardDetailPageProps {
  entry: StandardEntry;
  related: StandardEntry[];
  previous: StandardEntry | null;
  next: StandardEntry | null;
}

export default function StandardDetailPage({
  entry,
  related,
  previous,
  next,
}: StandardDetailPageProps) {
  const [activeId, setActiveId] = React.useState<string>(SECTION_NAV[0].id);
  const [mobileTocOpen, setMobileTocOpen] = React.useState(false);

  React.useEffect(() => {
    const elements = SECTION_NAV.map((item) =>
      document.getElementById(item.id),
    ).filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const updateActive = () => {
      let current = elements[0].id;
      for (const el of elements) {
        if (el.getBoundingClientRect().top <= 120) {
          current = el.id;
        } else {
          break;
        }
      }
      setActiveId(current);
    };

    updateActive();

    const observer = new IntersectionObserver(updateActive, {
      rootMargin: "-88px 0px -65% 0px",
      threshold: 0,
    });

    elements.forEach((el) => observer.observe(el));
    window.addEventListener("scroll", updateActive, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", updateActive);
    };
  }, [entry.slug]);

  const primarySource = entry.officialSources[0];
  const typeLabel =
    entry.type === "country-regulation"
      ? "Country Regulation"
      : "International Standard";

  return (
    <article className="contents">
      <TileRow
        as="section"
        aria-labelledby="standard-title"
        centerClassName="relative overflow-hidden px-5 py-7 sm:px-8 sm:py-12 lg:px-10 lg:pt-[52px] lg:pb-[56px]"
      >
        <div
          aria-hidden="true"
          className="tile-dots pointer-events-none absolute bottom-0 right-0 h-[280px] w-full overflow-hidden sm:h-[340px] lg:h-[400px]"
        >
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(ellipse 90% 85% at 100% 100%, transparent 0%, color-mix(in srgb, var(--tile-surface-solid) 70%, transparent) 55%, var(--tile-surface-solid) 100%)",
            }}
          />
        </div>

        <div className="relative flex flex-col gap-6 lg:gap-7">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 font-ui text-body-m leading-5 text-muted-foreground"
          >
            <Link
              href="/resources/standards"
              className="inline-flex items-center gap-1.5 rounded-sm font-medium text-muted-foreground outline-none transition-colors duration-150 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Icon icon={ArrowLeft02Icon} size={15} strokeWidth={1.8} />
              Standards glossary
            </Link>
            <span aria-hidden="true" className="text-faint-foreground">
              /
            </span>
            <span className="font-medium text-foreground">
              {entry.jurisdiction}
            </span>
          </nav>

          <div className="flex max-w-[880px] flex-col gap-4 lg:gap-5">
            <div className="flex flex-wrap items-center gap-2.5 font-ui text-body-m leading-5 text-muted-foreground">
              <span className="inline-flex h-6 items-center rounded-sm bg-muted px-2 font-ui text-body-s font-medium leading-4 text-foreground dark:bg-surface-4">
                {typeLabel}
              </span>
              <StatusBadge tone={entry.statusTone} size="md">
                {entry.statusBadge}
              </StatusBadge>
              <span
                aria-hidden="true"
                className="h-3.5 w-px shrink-0 bg-border dark:bg-edge-3"
              />
              <span className="font-mono text-caption text-faint-foreground">
                Verified {entry.lastVerified}
              </span>
            </div>

            <h1
              id="standard-title"
              className="text-balance font-sans text-[30px] font-medium leading-[1.13] tracking-[-0.04em] text-foreground sm:text-[40px] lg:text-[48px] lg:leading-[1.12]"
            >
              {entry.title}
            </h1>

            <p className="max-w-[700px] text-pretty font-ui text-[15px] leading-[23px] text-muted-foreground sm:text-lead sm:leading-[29px]">
              {entry.authority} — {entry.code}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            {primarySource && (
              <a
                href={primarySource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-sm border border-stroke-strong bg-card px-3.5 font-ui text-[13.5px] font-medium leading-4 text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] outline-none transition-[background-color,transform] duration-150 hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] dark:border-edge-2 dark:bg-surface-2 dark:hover:bg-surface-3"
              >
                <span>Official source</span>
                <Icon
                  icon={ArrowUpRight01Icon}
                  size={14}
                  strokeWidth={1.8}
                  className="text-icon"
                />
              </a>
            )}
            <CopyStandardLinkButton size="md" />
          </div>
        </div>
      </TileRow>

      <TileRow
        as="section"
        aria-label="Key regulatory facts"
        splitCenter
        centerClassName="grid grid-cols-1 gap-px sm:grid-cols-2 lg:grid-cols-4"
      >
        <div className="flex flex-col gap-1.5 rounded-tile bg-tile px-6 py-5 lg:px-8 lg:py-6">
          <span className="font-mono text-caption uppercase tracking-label text-faint-foreground">
            Authority
          </span>
          <span className="font-ui text-[15px] font-medium leading-[21px] text-foreground">
            {entry.authorityShort}
          </span>
          <span className="font-ui text-body-s leading-[18px] text-muted-foreground">
            {entry.jurisdiction} · {entry.region}
          </span>
        </div>

        <div className="flex flex-col gap-1.5 rounded-tile bg-tile px-6 py-5 lg:px-8 lg:py-6">
          <span className="font-mono text-caption uppercase tracking-label text-faint-foreground">
            Mandatory Language(s)
          </span>
          <span className="font-ui text-[15px] font-medium leading-[21px] text-foreground">
            {entry.languageShort}
          </span>
          <span className="font-ui text-body-s leading-[18px] text-muted-foreground">
            {entry.languageDetail}
          </span>
        </div>

        <div className="flex flex-col gap-1.5 rounded-tile bg-tile px-6 py-5 lg:px-8 lg:py-6">
          <span className="font-mono text-caption uppercase tracking-label text-faint-foreground">
            UDI Status (2026)
          </span>
          <span className="inline-flex items-center gap-2 font-ui text-[15px] font-medium leading-[21px] text-foreground">
            <span
              aria-hidden="true"
              className={cn(
                "size-2 shrink-0 rounded-full",
                UDI_DOT_CLASS[entry.udiTone],
              )}
            />
            {entry.udiStatusShort}
          </span>
          <span className="font-ui text-body-s leading-[18px] text-muted-foreground">
            {entry.udiDetailShort}
          </span>
        </div>

        <div className="flex flex-col gap-1.5 rounded-tile bg-tile px-6 py-5 lg:px-8 lg:py-6">
          <span className="font-mono text-caption uppercase tracking-label text-faint-foreground">
            eIFU Policy
          </span>
          <span className="font-ui text-[15px] font-medium leading-[21px] text-foreground">
            {entry.eifuShort}
          </span>
          <span className="font-ui text-body-s leading-[18px] text-muted-foreground">
            {entry.eifuDetail}
          </span>
        </div>
      </TileRow>

      <TileRow
        as="div"
        className="lg:hidden"
        centerClassName="px-5 py-3.5 sm:px-8"
      >
        <button
          type="button"
          aria-expanded={mobileTocOpen}
          onClick={() => setMobileTocOpen((prev) => !prev)}
          className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-sm text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-primary"
            />
            <span className="font-ui text-body-s font-medium text-foreground">
              On this page
            </span>
            <span className="font-ui text-body-s text-faint-foreground tabular-nums">
              {SECTION_NAV.length} sections
            </span>
          </span>
          <Icon
            icon={ArrowDown01Icon}
            size={15}
            strokeWidth={1.8}
            className={cn(
              "shrink-0 text-muted-foreground transition-transform duration-150",
              mobileTocOpen && "rotate-180",
            )}
          />
        </button>

        {mobileTocOpen && (
          <nav
            aria-label="On this page"
            className="mt-3 border-t border-separator pt-3"
          >
            <ul className="flex flex-col gap-2">
              {SECTION_NAV.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={() => setMobileTocOpen(false)}
                    className="block font-ui text-body-m leading-5 text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {item.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </TileRow>

      <TileRow
        as="section"
        aria-label="Standard details"
        splitCenter
        centerClassName="grid grid-cols-1 gap-px lg:grid-cols-[280px_minmax(0,1fr)]"
      >
        <div className="hidden rounded-tile bg-tile py-10 pl-8 pr-6 lg:block">
          <aside
            aria-label="Table of contents and related standards"
            className="sticky top-20 flex flex-col gap-7"
          >
            <div className="flex flex-col gap-3.5">
              <div className="font-mono text-caption uppercase tracking-label text-faint-foreground">
                On this page
              </div>
              <nav
                aria-label="On this page"
                className="border-l border-separator"
              >
                <ul className="flex flex-col gap-1">
                  {SECTION_NAV.map((item) => {
                    const isActive = item.id === activeId;
                    return (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          onClick={() => setActiveId(item.id)}
                          className={cn(
                            "-ml-px block border-l-2 py-1 pl-3.5 font-ui text-[13px] leading-[18px] transition-colors duration-150",
                            isActive
                              ? "border-primary font-medium text-foreground"
                              : "border-transparent text-muted-foreground hover:border-border hover:text-foreground",
                          )}
                        >
                          {item.title}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </div>

            <div className="h-px bg-separator" />

            <div className="flex flex-col items-start gap-3">
              <div className="font-mono text-caption uppercase tracking-label text-faint-foreground">
                Share
              </div>
              <CopyStandardLinkButton />
            </div>

            {related.length > 0 && (
              <>
                <div className="h-px bg-separator" />
                <div className="flex flex-col gap-2.5">
                  <div className="font-mono text-caption uppercase tracking-label text-faint-foreground">
                    Related standards
                  </div>
                  <div className="flex flex-col gap-1">
                    {related.map((item) => (
                      <Link
                        key={item.slug}
                        href={`/resources/standards/${item.slug}`}
                        className="-mx-2.5 flex flex-col gap-0.5 rounded-md px-2.5 py-2 outline-none transition-colors duration-150 hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span className="font-mono text-[10px] uppercase tracking-label text-faint-foreground">
                          {item.jurisdiction} · {item.authorityShort}
                        </span>
                        <span className="font-ui text-[13px] font-medium leading-[18px] text-foreground">
                          {item.title}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              </>
            )}
          </aside>
        </div>

        <div className="rounded-tile bg-tile px-5 py-8 sm:px-8 lg:py-12 lg:pl-14 lg:pr-14">
          <div className="max-w-[760px]">
            <section aria-labelledby="overview">
              <h2
                id="overview"
                className="mb-4 mt-0 scroll-mt-20 font-sans text-[26px] font-medium leading-[32px] tracking-[-0.025em] text-foreground"
              >
                Overview
              </h2>
              {entry.overview.map((paragraph, index) => (
                <p
                  key={index}
                  className="mb-5 font-ui text-[15.5px] leading-[26px] text-fg-secondary last:mb-0"
                >
                  {paragraph}
                </p>
              ))}
            </section>

            <section aria-labelledby="labeling-ifu" className="mt-10">
              <h2
                id="labeling-ifu"
                className="mb-4 scroll-mt-20 font-sans text-[26px] font-medium leading-[32px] tracking-[-0.025em] text-foreground"
              >
                Labeling &amp; IFU Requirements
              </h2>
              <p className="mb-5 font-ui text-[15.5px] leading-[26px] text-fg-secondary">
                Core labeling, packaging, and accompanying-information
                obligations under {entry.code}:
              </p>

              <div className="my-6 overflow-x-auto rounded-md border border-separator bg-card">
                <table className="w-full min-w-[580px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-separator bg-subtle font-mono text-caption uppercase tracking-label text-faint-foreground">
                      <th className="w-[26%] px-4 py-3 font-medium">Area</th>
                      <th className="w-[50%] px-4 py-3 font-medium">
                        Requirement Summary
                      </th>
                      <th className="w-[24%] px-4 py-3 font-medium">
                        Reference
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-separator font-ui text-body-s text-fg-secondary">
                    {entry.labelingRequirements.map((row) => (
                      <tr key={row.area} className="align-top">
                        <td className="px-4 py-3.5 font-medium text-foreground">
                          {row.area}
                        </td>
                        <td className="px-4 py-3.5 leading-[20px]">
                          {row.obligation}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-[11.5px] leading-[18px] text-foreground">
                          {row.reference}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section aria-labelledby="udi-rules" className="mt-10">
              <h2
                id="udi-rules"
                className="mb-4 scroll-mt-20 font-sans text-[26px] font-medium leading-[32px] tracking-[-0.025em] text-foreground"
              >
                UDI &amp; Database Rules
              </h2>
              <p className="mb-5 font-ui text-[15.5px] leading-[26px] text-fg-secondary">
                {entry.udiDetails.summary}
              </p>

              <div className="my-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1 rounded-md border border-separator bg-subtle/70 p-3.5">
                  <span className="font-mono text-caption uppercase tracking-label text-faint-foreground">
                    Issuing Agencies
                  </span>
                  <span className="font-ui text-body-s leading-[20px] text-foreground">
                    {entry.udiDetails.issuingAgencies}
                  </span>
                </div>

                <div className="flex flex-col gap-1 rounded-md border border-separator bg-subtle/70 p-3.5">
                  <span className="font-mono text-caption uppercase tracking-label text-faint-foreground">
                    Central Database
                  </span>
                  <span className="font-ui text-body-s leading-[20px] text-foreground">
                    {entry.udiDetails.database}
                  </span>
                </div>

                <div className="flex flex-col gap-1 rounded-md border border-separator bg-subtle/70 p-3.5">
                  <span className="font-mono text-caption uppercase tracking-label text-faint-foreground">
                    Direct Marking Rule
                  </span>
                  <span className="font-ui text-body-s leading-[20px] text-foreground">
                    {entry.udiDetails.directMarking}
                  </span>
                </div>

                <div className="flex flex-col gap-1 rounded-md border border-separator bg-subtle/70 p-3.5">
                  <span className="font-mono text-caption uppercase tracking-label text-faint-foreground">
                    Key Deadlines &amp; Status
                  </span>
                  <span className="font-ui text-body-s leading-[20px] text-foreground">
                    {entry.udiDetails.keyDeadlines}
                  </span>
                </div>
              </div>
            </section>

            <section aria-labelledby="language-notes" className="mt-10">
              <h2
                id="language-notes"
                className="mb-4 scroll-mt-20 font-sans text-[26px] font-medium leading-[32px] tracking-[-0.025em] text-foreground"
              >
                Language &amp; Regional Notes
              </h2>
              <p className="mb-5 font-ui text-[15.5px] leading-[26px] text-fg-secondary">
                {entry.languageAndEifuDetails.summary}
              </p>

              <div className="flex flex-col gap-5">
                <div className="rounded-md border border-separator bg-card p-4 sm:p-5">
                  <h3 className="mb-2.5 font-mono text-caption uppercase tracking-label text-faint-foreground">
                    Language Requirements
                  </h3>
                  <ul className="space-y-2">
                    {entry.languageAndEifuDetails.languageRules.map((rule) => (
                      <li
                        key={rule}
                        className="flex items-start gap-2.5 font-ui text-body-m leading-[22px] text-fg-secondary"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2 size-1.5 shrink-0 rounded-full bg-primary/70"
                        />
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-md border border-separator bg-card p-4 sm:p-5">
                  <h3 className="mb-2.5 font-mono text-caption uppercase tracking-label text-faint-foreground">
                    Electronic IFU (eIFU) Policy
                  </h3>
                  <ul className="space-y-2">
                    {entry.languageAndEifuDetails.eifuPolicy.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 font-ui text-body-m leading-[22px] text-fg-secondary"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2 size-1.5 shrink-0 rounded-full bg-primary/70"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {entry.languageAndEifuDetails.regionalNotes.length > 0 && (
                  <div className="rounded-md border border-separator bg-card p-4 sm:p-5">
                    <h3 className="mb-2.5 font-mono text-caption uppercase tracking-label text-faint-foreground">
                      Practical &amp; Regional Notes
                    </h3>
                    <ul className="space-y-2">
                      {entry.languageAndEifuDetails.regionalNotes.map(
                        (note) => (
                          <li
                            key={note}
                            className="flex items-start gap-2.5 font-ui text-body-m leading-[22px] text-fg-secondary"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-2 size-1.5 shrink-0 rounded-full bg-faint-foreground/60"
                            />
                            <span>{note}</span>
                          </li>
                        ),
                      )}
                    </ul>
                  </div>
                )}
              </div>
            </section>

            <section aria-labelledby="references" className="mt-10">
              <h2
                id="references"
                className="mb-4 scroll-mt-20 font-sans text-[26px] font-medium leading-[32px] tracking-[-0.025em] text-foreground"
              >
                Official References
              </h2>
              <div className="divide-y divide-separator overflow-hidden rounded-md border border-separator bg-card">
                {entry.officialSources.map((source) => (
                  <a
                    key={source.url}
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-4 px-4 py-3.5 outline-none transition-colors duration-150 hover:bg-surface-hover/70 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                  >
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span className="font-ui text-body-m font-medium text-foreground transition-colors group-hover:text-primary dark:group-hover:text-primary-text">
                        {source.label}
                      </span>
                      <span className="truncate font-mono text-[11px] text-muted-foreground">
                        {getHostname(source.url)}
                      </span>
                    </div>
                    <Icon
                      icon={ArrowUpRight01Icon}
                      size={14}
                      strokeWidth={1.8}
                      className="shrink-0 text-muted-foreground transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
                    />
                  </a>
                ))}
              </div>
            </section>

            <div className="mt-10 flex items-start gap-2.5 rounded-md border border-separator bg-subtle p-4 font-ui text-body-s leading-[20px] text-muted-foreground">
              <Icon
                icon={AlertCircleIcon}
                size={15}
                strokeWidth={1.8}
                className="mt-0.5 shrink-0 text-faint-foreground"
              />
              <p>{STANDARDS_DISCLAIMER}</p>
            </div>

            {related.length > 0 && (
              <div className="mt-8 border-t border-separator pt-6 lg:hidden">
                <div className="mb-3 font-mono text-caption uppercase tracking-label text-faint-foreground">
                  Related standards
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {related.map((item) => (
                    <Link
                      key={item.slug}
                      href={`/resources/standards/${item.slug}`}
                      className="flex flex-col gap-0.5 rounded-md border border-separator bg-card px-3.5 py-2.5 transition-colors hover:bg-surface-hover"
                    >
                      <span className="font-mono text-[10px] uppercase tracking-label text-faint-foreground">
                        {item.jurisdiction} · {item.authorityShort}
                      </span>
                      <span className="font-ui text-body-s font-medium text-foreground">
                        {item.title}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <footer className="mt-12 flex flex-col gap-5 border-t border-separator pt-7">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <Link
                  href="/resources/standards"
                  className="inline-flex items-center gap-1.5 rounded-sm font-ui text-body-m font-medium text-foreground outline-none transition-colors duration-150 hover:text-primary focus-visible:ring-2 focus-visible:ring-ring dark:hover:text-primary-text"
                >
                  <Icon icon={ArrowLeft02Icon} size={15} strokeWidth={1.8} />
                  Back to Standards glossary
                </Link>

                <CopyStandardLinkButton className="lg:hidden" />
              </div>

              {(previous || next) && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {previous ? (
                    <Link
                      href={`/resources/standards/${previous.slug}`}
                      className="group flex flex-col gap-1 rounded-md border border-separator bg-card px-4 py-3.5 outline-none transition-colors duration-150 hover:bg-surface-hover/70 focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="inline-flex items-center gap-1 font-mono text-caption uppercase tracking-label text-faint-foreground">
                        <Icon
                          icon={ArrowLeft02Icon}
                          size={12}
                          strokeWidth={1.8}
                        />
                        Previous
                      </span>
                      <span className="font-ui text-body-s font-medium text-foreground transition-colors group-hover:text-primary dark:group-hover:text-primary-text">
                        {previous.jurisdiction === "International"
                          ? previous.title
                          : `${previous.jurisdiction} — ${previous.authorityShort}`}
                      </span>
                    </Link>
                  ) : (
                    <div className="hidden sm:block" />
                  )}

                  {next && (
                    <Link
                      href={`/resources/standards/${next.slug}`}
                      className="group flex flex-col items-end gap-1 rounded-md border border-separator bg-card px-4 py-3.5 text-right outline-none transition-colors duration-150 hover:bg-surface-hover/70 focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="inline-flex items-center gap-1 font-mono text-caption uppercase tracking-label text-faint-foreground">
                        Next
                        <Icon
                          icon={ArrowRight02Icon}
                          size={12}
                          strokeWidth={1.8}
                        />
                      </span>
                      <span className="font-ui text-body-s font-medium text-foreground transition-colors group-hover:text-primary dark:group-hover:text-primary-text">
                        {next.jurisdiction === "International"
                          ? next.title
                          : `${next.jurisdiction} — ${next.authorityShort}`}
                      </span>
                    </Link>
                  )}
                </div>
              )}
            </footer>
          </div>
        </div>
      </TileRow>

      <TileSpacerRow />
    </article>
  );
}
