import Link from "next/link";
import {
  ArrowRight02Icon,
  Download01Icon,
  FileSpreadsheetIcon,
  SlidersHorizontalIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { TileRow, TileSpacerRow } from "@/components/TileGrid";
import {
  SectionPoints,
  type SectionPoint,
} from "@/features/marketing/landing-page/SectionPoints";
import {
  QMSR_WORKBOOK_FILENAME,
  QMSR_WORKBOOK_HREF,
} from "./qmsr-checklist-data";

const TEMPLATE_POINTS: SectionPoint[] = [
  {
    icon: Download01Icon,
    title: "Download without email gates",
    body: "Grab the formatted .xlsx workbook directly—pre-built with live readiness formulas, release log, and print areas.",
  },
  {
    icon: SlidersHorizontalIcon,
    title: "Customize to your QMS SOPs",
    body: "Add your internal document numbers, product families, and functional owners without breaking summary calculations.",
  },
  {
    icon: Tick02Icon,
    title: "Bring into internal & FDA audits",
    body: "Map every labeling requirement to objective audit evidence so QA, RA, and Packaging stay aligned before inspection.",
  },
];

const PREVIEW_ROWS = [
  {
    id: "QMSR-01",
    requirement: "MDF labeling & packaging specs",
    citation: "Cl. 4.2.3",
    status: "Compliant",
    tone: "success" as const,
    owner: "QA",
  },
  {
    id: "QMSR-10",
    requirement: "Dual HRI + AIDC UDI carriers",
    citation: "§ 801.20",
    status: "Compliant",
    tone: "success" as const,
    owner: "Pkg",
  },
  {
    id: "QMSR-13",
    requirement: "Pre-release UDI & expiry check",
    citation: "§ 820.45(a)",
    status: "In review",
    tone: "warning" as const,
    owner: "QA",
  },
  {
    id: "QMSR-15",
    requirement: "Documented label release log",
    citation: "§ 820.45(b)",
    status: "Compliant",
    tone: "success" as const,
    owner: "QA",
  },
  {
    id: "QMSR-16",
    requirement: "Line clearance & MDF match",
    citation: "§ 820.45(c)",
    status: "In review",
    tone: "warning" as const,
    owner: "Ops",
  },
];

function SpreadsheetPreviewMockup() {
  return (
    <div
      aria-hidden="true"
      className="relative w-full max-w-[580px] overflow-hidden rounded-lg border border-stroke-primary bg-card shadow-lg"
    >
      <div className="flex h-9 items-center justify-between border-b border-separator bg-subtle px-3.5">
        <div className="flex min-w-0 items-center gap-2">
          <Icon
            icon={FileSpreadsheetIcon}
            size={14}
            strokeWidth={1.9}
            className="shrink-0 text-success"
          />
          <span className="truncate font-mono text-[11.5px] font-medium text-foreground">
            {QMSR_WORKBOOK_FILENAME}
          </span>
        </div>
        <span className="inline-flex h-5 shrink-0 items-center rounded-sm border border-separator bg-card px-2 font-mono text-[10px] font-medium text-muted-foreground tabular-nums">
          20 controls
        </span>
      </div>

      <div className="flex items-center justify-between gap-4 border-b border-separator bg-card px-3.5 py-2.5">
        <span className="shrink-0 font-ui text-[11.5px] font-medium text-foreground">
          Audit Readiness
        </span>
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
          <div className="h-full w-[70%] rounded-full bg-primary" />
        </div>
        <span className="shrink-0 font-mono text-[11px] font-medium text-primary-700 tabular-nums">
          14 / 20 · 70%
        </span>
      </div>

      <div className="grid grid-cols-[64px_minmax(0,1fr)_76px_74px_42px] items-center gap-2 border-b border-separator bg-subtle px-3.5 py-2 font-mono text-[10px] uppercase tracking-label text-faint-foreground">
        <span>ID</span>
        <span>Requirement</span>
        <span>Cite</span>
        <span>Status</span>
        <span className="text-right">Owner</span>
      </div>

      <div className="divide-y divide-separator bg-card">
        {PREVIEW_ROWS.map((row) => (
          <div
            key={row.id}
            className="grid grid-cols-[64px_minmax(0,1fr)_76px_74px_42px] items-center gap-2 px-3.5 py-2.5 font-ui text-[11.5px]"
          >
            <span className="font-mono text-[10.5px] font-medium text-muted-foreground tabular-nums">
              {row.id}
            </span>
            <span className="truncate font-medium text-foreground">
              {row.requirement}
            </span>
            <span className="inline-flex w-fit items-center rounded-sm border border-separator bg-subtle px-1.5 py-0.5 font-mono text-[10px] text-fg-secondary">
              {row.citation}
            </span>
            <span
              className={
                row.tone === "success"
                  ? "inline-flex w-fit items-center rounded-sm bg-success-soft px-1.5 py-0.5 font-ui text-[10.5px] font-medium text-success-strong"
                  : "inline-flex w-fit items-center rounded-sm bg-warning-soft px-1.5 py-0.5 font-ui text-[10.5px] font-medium text-warning-strong"
              }
            >
              {row.status}
            </span>
            <span className="text-right font-mono text-[10.5px] font-medium text-muted-foreground">
              {row.owner}
            </span>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-1 overflow-x-auto border-t border-separator bg-subtle px-3 pt-1.5 font-mono text-[10.5px] text-muted-foreground">
        <span className="px-2.5 py-1">Overview</span>
        <span className="rounded-t-[3px] border-x border-t border-border bg-card px-2.5 py-1 font-medium text-foreground">
          Checklist (20)
        </span>
        <span className="px-2.5 py-1">820.45 Log</span>
        <span className="px-2.5 py-1">Cross-Map</span>
      </div>
    </div>
  );
}

export default function TemplatesSection() {
  return (
    <>
      <TileRow
        as="section"
        aria-labelledby="templates-hero-heading"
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
            id="templates-hero-heading"
            className="text-balance font-sans text-[30px] font-medium leading-[1.1] tracking-[-0.04em] text-foreground sm:text-[46px] lg:text-[60px] lg:leading-[1.07]"
          >
            Templates
            <br />
            <span className="text-foreground/55">
              built for audit readiness
            </span>
          </h1>
          <p className="max-w-[560px] text-pretty font-ui text-[15px] leading-[23px] text-muted-foreground sm:text-[17px] sm:leading-[27px] lg:text-lead lg:leading-[30px]">
            Structured checklists and Excel workbooks built for FDA QMSR, EU
            MDR, and ISO 13485 labeling reviews—free and ungated.
          </p>
        </div>
      </TileRow>

      <TileRow
        as="section"
        aria-labelledby="featured-qmsr-template"
        splitCenter
        centerClassName="grid grid-cols-1 gap-px lg:grid-cols-[1fr_1.25fr]"
      >
        <div className="flex flex-col justify-between gap-8 rounded-tile bg-tile px-5 py-7 sm:px-8 sm:py-9 lg:gap-10 lg:px-10 lg:py-10">
          <div className="flex flex-col gap-5">
            <span className="inline-flex h-6 w-fit items-center gap-1.5 rounded-sm bg-primary-soft px-2 font-mono text-caption font-medium text-primary-700 ring-1 ring-inset ring-primary/20">
              FDA QMSR · 21 CFR 820.45
            </span>

            <div className="flex flex-col gap-3">
              <h2
                id="featured-qmsr-template"
                className="text-balance font-sans text-[22px] font-medium leading-[1.2] tracking-[-0.03em] text-foreground sm:text-[30px] lg:text-[36px] lg:leading-[1.16]"
              >
                FDA QMSR Labeling &amp; Packaging Checklist
              </h2>
              <p className="max-w-[460px] text-pretty font-ui text-body-l leading-[26px] text-muted-foreground">
                A 20-point pre-audit readiness workbook covering Medical Device
                File controls, US label content, UDI/GUDID verification, and
                packaging mix-up prevention under FDA&apos;s QMSR rule effective
                Feb 2, 2026.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <span className="inline-flex h-6 items-center gap-1.5 rounded-sm border border-separator bg-muted px-2.5 font-mono text-[11px] font-medium text-fg-secondary">
                <Icon icon={FileSpreadsheetIcon} size={12} strokeWidth={1.8} />
                .xlsx workbook
              </span>
              <span className="inline-flex h-6 items-center rounded-sm border border-separator bg-muted px-2.5 font-mono text-[11px] font-medium text-fg-secondary">
                20 checks
              </span>
              <span className="inline-flex h-6 items-center rounded-sm border border-separator bg-muted px-2.5 font-mono text-[11px] font-medium text-fg-secondary">
                5 sections
              </span>
              <span className="inline-flex h-6 items-center rounded-sm border border-separator bg-muted px-2.5 font-mono text-[11px] font-medium text-fg-secondary">
                Ungated
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 border-t border-separator pt-5">
            <a
              href={QMSR_WORKBOOK_HREF}
              download={QMSR_WORKBOOK_FILENAME}
              className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-sm border border-primary-700 bg-primary px-4 font-ui text-[14px] font-medium leading-[18px] text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] outline-none transition-[background-color,box-shadow,transform] duration-150 ease-out hover:bg-primary-hover hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_6px_16px_-6px_rgba(127,34,254,0.55)] focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]"
            >
              <Icon icon={Download01Icon} size={15} strokeWidth={1.9} />
              Download .xlsx
            </a>

            <Link
              href="/resources/templates/fda-qmsr-labeling-checklist"
              className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-sm border border-stroke-strong bg-card px-4 font-ui text-[14px] font-medium leading-[18px] text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] outline-none transition-[background-color,transform] duration-150 hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]"
            >
              Preview checklist
              <Icon icon={ArrowRight02Icon} size={15} strokeWidth={1.9} />
            </Link>
          </div>
        </div>

        <div className="relative flex min-h-[360px] items-center justify-center overflow-hidden rounded-tile bg-tile p-6 sm:p-8 lg:min-h-[436px] lg:p-10">
          <div
            aria-hidden="true"
            className="tile-dots pointer-events-none absolute inset-0 opacity-60"
          />
          <SpreadsheetPreviewMockup />
        </div>
      </TileRow>

      <SectionPoints points={TEMPLATE_POINTS} />

      <TileSpacerRow />
    </>
  );
}
