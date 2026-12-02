import {
  Download01Icon,
  SlidersHorizontalIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { TileRow, TileSpacerRow } from "@uprevit/ui/components/common/TileGrid";
import {
  SectionPoints,
  type SectionPoint,
} from "@/features/marketing/landing-page/SectionPoints";
import {
  QMSR_WORKBOOK_FILENAME,
  QMSR_WORKBOOK_HREF,
} from "./qmsr-checklist-data";
import { QmsrChecklistIllustration } from "./QmsrChecklistIllustration";

const BUTTON_BASE =
  "inline-flex h-[42px] cursor-pointer items-center justify-center gap-2 rounded-md px-5 font-ui text-body-m font-medium leading-[18px] outline-none transition-[background-color,box-shadow,transform] duration-150 ease-out focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]";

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
            Structured checklists and Excel workbooks built for FDA QMSR and ISO
            13485 medical device labeling reviews—free and ungated.
          </p>
        </div>
      </TileRow>

      <TileRow
        as="section"
        aria-labelledby="featured-qmsr-template"
        splitCenter
        centerClassName="grid grid-cols-1 gap-px lg:grid-cols-[540px_1fr]"
      >
        <div className="flex flex-col justify-center gap-8 rounded-tile bg-tile px-5 py-8 sm:px-8 sm:py-10 lg:p-12">
          <div className="flex flex-col gap-4">
            <h2
              id="featured-qmsr-template"
              className="text-balance font-sans text-[28px] font-medium leading-[1.15] tracking-[-0.03em] text-foreground lg:text-[36px] lg:leading-[42px]"
            >
              FDA QMSR Checklist
            </h2>
            <p className="text-pretty font-ui text-body-m leading-[22px] text-muted-foreground sm:text-body-l sm:leading-[26px]">
              A 20-point labeling and packaging pre-audit workbook covering
              Medical Device File controls, US label content, UDI/GUDID
              verification, and mix-up prevention under FDA&apos;s QMSR rule
              (21 CFR § 820.45).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={QMSR_WORKBOOK_HREF}
              download={QMSR_WORKBOOK_FILENAME}
              data-attr="qmsr-checklist-download"
              className={`${BUTTON_BASE} border border-primary-700 bg-primary text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-primary-hover`}
            >
              <Icon icon={Download01Icon} size={15} strokeWidth={1.9} />
              Download .xlsx
            </a>
          </div>
        </div>

        <div className="relative flex min-h-[360px] items-center justify-center overflow-hidden rounded-tile bg-tile p-6 sm:p-8 lg:min-h-[436px] lg:p-10">
          <div
            aria-hidden="true"
            className="tile-dots pointer-events-none absolute inset-0 opacity-60"
          />
          <QmsrChecklistIllustration />
        </div>
      </TileRow>

      <SectionPoints points={TEMPLATE_POINTS} />

      <TileSpacerRow />
    </>
  );
}
