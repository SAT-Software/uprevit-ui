import Link from "next/link";
import {
  ArrowRight02Icon,
  EyeIcon,
  File02Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { TileRow, TileSpacerRow } from "@/components/TileGrid";
import { SectionHeader } from "@/features/marketing/landing-page/SectionHeader";
import {
  SectionPoints,
  type SectionPoint,
} from "@/features/marketing/landing-page/SectionPoints";
import { StatusBadge } from "@/features/marketing/landing-page/StatusBadge";

const CAPABILITY_PILLS = [
  "100% browser-side",
  "PDF, PNG, JPG",
  "Auto-align + pixel diff",
  "Title-block crop",
] as const;

const TOOL_POINTS: SectionPoint[] = [
  {
    title: "Browser-only privacy",
    body: "Every pixel comparison and PDF render runs in local browser memory. Your unreleased artwork is never uploaded.",
    icon: EyeIcon,
  },
  {
    title: "Zero account required",
    body: "Open a tool, drop two label proofs, and start inspecting in seconds—no login walls, watermarks, or usage limits.",
    icon: Tick02Icon,
  },
  {
    title: "Built for digital label proofs",
    body: "Calibrated for print-ready PDFs, high-DPI raster exports, vector-outlined fonts, and multi-page IFU revisions.",
    icon: File02Icon,
  },
];

function LabelDiffPreviewMockup() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative w-full max-w-[580px] select-none overflow-hidden rounded-lg border border-stroke-primary bg-card shadow-lg"
    >
      <div className="flex h-9 items-center justify-between gap-2 border-b border-separator bg-subtle px-3">
        <div className="inline-flex items-center gap-0.5 rounded-sm border border-stroke-primary bg-muted p-0.5">
          <span className="rounded-[3px] bg-card px-2 py-0.5 font-ui text-[10.5px] font-medium text-foreground shadow-2xs">
            Diff
          </span>
          <span className="px-2 py-0.5 font-ui text-[10.5px] text-muted-foreground">
            Overlay
          </span>
          <span className="px-2 py-0.5 font-ui text-[10.5px] text-muted-foreground">
            Side-by-side
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="inline-flex items-center rounded-xs bg-success-soft px-1.5 py-0.5 font-mono text-[10px] font-medium text-success-strong tabular-nums">
            Aligned: -4px, +3px
          </span>
          <span className="inline-flex items-center rounded-xs bg-destructive-soft px-1.5 py-0.5 font-mono text-[10px] font-medium text-destructive-strong tabular-nums">
            4 differences
          </span>
        </div>
      </div>

      <div className="bg-file-frame p-4 sm:p-5">
        <div className="rounded-sm border border-border bg-card p-4 shadow-xs sm:p-5">
          <div className="flex items-start justify-between border-b border-separator pb-3">
            <div className="flex flex-col gap-0.5">
              <span className="font-mono text-[9.5px] uppercase tracking-label text-faint-foreground">
                ACME MEDICAL SYSTEMS · STERILE EO
              </span>
              <span className="font-sans text-[15px] font-semibold tracking-[-0.02em] text-foreground">
                IV Extension Set, 150 cm
              </span>
              <span className="font-mono text-[10px] text-muted-foreground">
                REF PX-2042 · Male/Female Luer Lock · DEHP-Free
              </span>
            </div>
            <span className="rounded-xs border border-border bg-subtle px-1.5 py-0.5 font-mono text-[10px] font-semibold text-foreground">
              CE 0123
            </span>
          </div>

          <div className="mt-3.5 grid grid-cols-2 gap-3">
            <div className="relative rounded-[2px] bg-destructive/[0.08] px-2.5 py-2 ring-1 ring-destructive">
              <span className="absolute -left-2 -top-2 inline-flex size-4 items-center justify-center rounded-full bg-destructive font-mono text-[9px] font-semibold text-white shadow-xs">
                1
              </span>
              <div className="font-mono text-[9px] uppercase text-faint-foreground">
                LOT NUMBER
              </div>
              <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] tabular-nums">
                <span className="text-diff-removed line-through">L2608A</span>
                <span className="text-faint-foreground">→</span>
                <span className="font-semibold text-primary-700">L2609B</span>
              </div>
            </div>

            <div className="relative rounded-[2px] bg-destructive/[0.08] px-2.5 py-2 ring-1 ring-destructive">
              <span className="absolute -left-2 -top-2 inline-flex size-4 items-center justify-center rounded-full bg-destructive font-mono text-[9px] font-semibold text-white shadow-xs">
                2
              </span>
              <div className="font-mono text-[9px] uppercase text-faint-foreground">
                USE-BY DATE
              </div>
              <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] tabular-nums">
                <span className="text-diff-removed line-through">2027-08-01</span>
                <span className="text-faint-foreground">→</span>
                <span className="font-semibold text-primary-700">2028-02-01</span>
              </div>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-[1.2fr_1fr] items-center gap-3 border-t border-separator pt-3">
            <div className="flex flex-col gap-1">
              <div className="flex h-6 items-end gap-[2px] opacity-80">
                {[3, 1, 2, 1, 3, 2, 1, 2, 1, 3, 1, 2, 2, 1, 3, 1, 2, 1, 2, 3, 1, 2].map(
                  (w, idx) => (
                    <span
                      key={idx}
                      className="h-full bg-foreground"
                      style={{ width: `${w * 1.6}px` }}
                    />
                  ),
                )}
              </div>
              <span className="font-mono text-[9.5px] text-muted-foreground tabular-nums">
                (01)00840123402042
              </span>
            </div>

            <div className="relative rounded-[2px] bg-primary/[0.08] px-2.5 py-1.5 ring-1 ring-primary">
              <span className="absolute -left-2 -top-2 inline-flex size-4 items-center justify-center rounded-full bg-primary font-mono text-[9px] font-semibold text-white shadow-xs">
                3
              </span>
              <div className="font-mono text-[9px] uppercase text-faint-foreground">
                STORAGE LIMIT
              </div>
              <div className="font-mono text-[10.5px] font-medium text-foreground tabular-nums">
                15°C – <span className="font-semibold text-primary-700">30°C</span>
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between gap-2 border-t border-separator pt-2.5">
            <span className="font-mono text-[9.5px] text-faint-foreground">
              DOC-LBL-2042 · Rx ONLY
            </span>
            <div className="relative inline-flex items-center gap-1.5 rounded-[2px] bg-destructive/[0.08] px-2 py-1 ring-1 ring-destructive">
              <span className="absolute -left-2 -top-2 inline-flex size-4 items-center justify-center rounded-full bg-destructive font-mono text-[9px] font-semibold text-white shadow-xs">
                4
              </span>
              <span className="border border-foreground/40 px-1 font-mono text-[9px] font-semibold text-foreground">
                CH REP
              </span>
              <span className="font-mono text-[9.5px] text-fg-secondary">
                Helvetia Med AG
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function FreeToolsSection() {
  return (
    <>
      <TileRow
        as="section"
        aria-labelledby="free-tools-hero-heading"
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
          <span className="font-mono text-caption uppercase tracking-label text-faint-foreground">
            Free tools
          </span>
          <h1
            id="free-tools-hero-heading"
            className="text-balance font-sans text-[30px] font-medium leading-[1.1] tracking-[-0.04em] text-foreground sm:text-[46px] lg:text-[60px] lg:leading-[1.07]"
          >
            Free tools
            <br />
            <span className="text-foreground/55">for labeling teams</span>
          </h1>
          <p className="max-w-[560px] text-pretty font-ui text-[15px] leading-[23px] text-muted-foreground sm:text-[17px] sm:leading-[27px] lg:text-lead lg:leading-[30px]">
            Browser-native utilities built for medical device regulatory,
            quality, and artwork teams. No sign-up, no file uploads.
          </p>
        </div>
      </TileRow>

      <TileRow
        as="section"
        splitCenter
        aria-labelledby="featured-tool-label-diff"
        centerClassName="grid grid-cols-1 gap-px lg:grid-cols-[1fr_1.25fr]"
      >
        <div className="flex flex-col justify-between gap-8 rounded-tile bg-tile px-5 py-7 sm:px-8 sm:py-9 lg:gap-10 lg:px-10 lg:py-10">
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex h-6 items-center gap-1.5 rounded-sm bg-primary-soft px-2 font-mono text-caption font-medium uppercase tracking-label text-primary-700 ring-1 ring-inset ring-primary/20">
                Free tool
              </span>
              <StatusBadge tone="released" size="sm">
                Runs locally
              </StatusBadge>
            </div>

            <div className="flex flex-col gap-3">
              <h2
                id="featured-tool-label-diff"
                className="text-balance font-sans text-[22px] font-medium leading-[1.2] tracking-[-0.03em] text-foreground sm:text-[30px] lg:text-[36px] lg:leading-[1.16]"
              >
                Label Diff
              </h2>
              <p className="max-w-[460px] text-pretty font-ui text-body-m leading-[22px] text-muted-foreground sm:text-body-l sm:leading-[26px]">
                Compare two label proofs pixel-by-pixel with automatic offset
                alignment, title-block cropping, visual change regions, and live
                PDF text diffing—zero file uploads.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {CAPABILITY_PILLS.map((pill) => (
                <span
                  key={pill}
                  className="inline-flex h-6 items-center rounded-sm border border-separator bg-muted px-2.5 font-mono text-[11px] font-medium text-fg-secondary"
                >
                  {pill}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 border-t border-separator pt-5">
            <Link
              href="/resources/tools/label-diff"
              className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-sm border border-primary-700 bg-primary px-4 font-ui text-[14px] font-medium leading-[18px] text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] outline-none transition-[background-color,box-shadow,transform] duration-150 ease-out hover:bg-primary-hover hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_6px_16px_-6px_rgba(127,34,254,0.55)] focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]"
            >
              Open Label Diff
              <Icon icon={ArrowRight02Icon} size={15} strokeWidth={2} />
            </Link>
            <span className="font-ui text-body-s text-faint-foreground">
              No account required · Files never leave your browser
            </span>
          </div>
        </div>

        <div className="relative flex min-h-[340px] items-center justify-center overflow-hidden rounded-tile bg-tile p-6 sm:p-8 lg:min-h-[436px] lg:p-10">
          <div
            aria-hidden="true"
            className="tile-dots pointer-events-none absolute inset-0 opacity-60"
          />
          <LabelDiffPreviewMockup />
        </div>
      </TileRow>

      <SectionHeader
        id="how-free-tools-work"
        title="How our free tools work,"
        mutedTitle="private by design."
      >
        Designed for regulated labeling teams who need fast proof inspection
        without sending pre-release artwork to external servers.
      </SectionHeader>

      <SectionPoints points={TOOL_POINTS} />

      <TileSpacerRow />
    </>
  );
}
