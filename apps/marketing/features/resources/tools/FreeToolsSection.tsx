import Link from "next/link";
import {
  ArrowRight02Icon,
  FileValidationIcon,
  FlashIcon,
  SquareLock02Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { TileRow, TileSpacerRow } from "@uprevit/ui/components/common/TileGrid";
import {
  SectionPoints,
  type SectionPoint,
} from "@/features/marketing/landing-page/SectionPoints";
import { LabelDiffIllustration } from "./LabelDiffIllustration";

const LABEL_DIFF_CAPABILITIES = [
  "PDF, PNG, JPG and WebP",
  "Auto-align with 1px nudge",
  "Crop region and grayscale",
  "Vector PDF text diff",
] as const;

const TOOL_POINTS: SectionPoint[] = [
  {
    title: "Files never leave your browser",
    body: "Proofs are compared on your machine. Nothing is uploaded to a server or AI model.",
    icon: SquareLock02Icon,
  },
  {
    title: "No login or paywall",
    body: "Drop two proofs and inspect immediately. Built for RA, QA and packaging teams.",
    icon: FlashIcon,
  },
  {
    title: "Built for real label proofs",
    body: "Handles outlined PDFs, slight DPI shifts, multi-page IFUs and title-block cropping.",
    icon: FileValidationIcon,
  },
];

const BUTTON_BASE =
  "inline-flex h-[42px] cursor-pointer items-center justify-center gap-2 rounded-md px-5 font-ui text-body-m font-medium leading-[18px] outline-none transition-[background-color,box-shadow,transform] duration-150 ease-out focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]";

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
          <h1
            id="free-tools-hero-heading"
            className="text-balance font-sans text-[30px] font-medium leading-[1.1] tracking-[-0.04em] text-foreground sm:text-[46px] lg:text-[60px] lg:leading-[1.07]"
          >
            Free tools
            <br />
            <span className="text-foreground/55">for regulatory teams</span>
          </h1>
          <p className="max-w-[580px] text-pretty font-ui text-[15px] leading-[23px] text-muted-foreground sm:text-[17px] sm:leading-[27px] lg:text-lead lg:leading-[29px]">
            Fast, browser-only utilities built for regulatory, quality, and
            packaging teams reviewing medical device artwork and proofs.
          </p>
        </div>
      </TileRow>

      <TileRow
        as="section"
        splitCenter
        aria-labelledby="tool-label-diff"
        centerClassName="grid grid-cols-1 gap-px lg:grid-cols-[540px_1fr]"
      >
        <div className="flex flex-col justify-center gap-8 rounded-tile bg-tile px-5 py-8 sm:px-8 sm:py-10 lg:p-12">
          <div className="flex flex-col gap-5">
            <h2
              id="tool-label-diff"
              className="font-sans text-[28px] font-medium leading-[1.15] tracking-[-0.03em] text-foreground lg:text-[36px] lg:leading-[42px]"
            >
              Label Diff
            </h2>
            <p className="text-pretty font-ui text-body-m leading-[22px] text-muted-foreground sm:text-body-l sm:leading-[26px]">
              Compare two digital label proofs (PDF, PNG, or JPG)
              pixel-for-pixel in your browser. Auto-aligns slight shifts, crops
              out title blocks, clusters every edit into clickable regions, and
              diffs vector PDF text layers—without ever uploading your artwork.
            </p>
            <ul className="grid grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2">
              {LABEL_DIFF_CAPABILITIES.map((capability) => (
                <li
                  key={capability}
                  className="flex items-center gap-2 font-ui text-body-m leading-5 text-fg-secondary"
                >
                  <Icon
                    icon={Tick02Icon}
                    size={16}
                    strokeWidth={2}
                    className="shrink-0 text-muted-foreground"
                  />
                  {capability}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/resources/tools/label-diff"
              data-attr="tools-open-label-diff"
              className={`${BUTTON_BASE} border border-primary-700 bg-primary text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-primary-hover`}
            >
              Open Label Diff
              <Icon icon={ArrowRight02Icon} size={15} strokeWidth={2} />
            </Link>
            <Link
              href="/resources/tools/label-diff?sample=1"
              data-attr="tools-label-diff-sample"
              className={`${BUTTON_BASE} border border-border bg-card px-4 text-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-hover`}
            >
              Try sample labels
            </Link>
          </div>
        </div>

        <div className="flex min-w-0 items-center justify-center rounded-tile bg-tile p-4 sm:p-8 lg:p-10">
          <LabelDiffIllustration />
        </div>
      </TileRow>

      <SectionPoints points={TOOL_POINTS} />

      <TileSpacerRow />
    </>
  );
}
