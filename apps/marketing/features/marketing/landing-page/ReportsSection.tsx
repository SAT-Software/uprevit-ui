"use client";

import Image from "next/image";
import { MotionConfig, motion } from "motion/react";
import {
  Archive01Icon,
  ArrowDown02Icon,
  Bookmark01Icon,
  Calendar03Icon,
  Cancel01Icon,
  Download04Icon,
  FilterIcon,
  Folder01Icon,
  LayoutTable01Icon,
  PackageSearchIcon,
  Tick02Icon,
  UnfoldMoreIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { FileType } from "@uprevit/ui/components/ui/file-type";
import { cn } from "@uprevit/ui/lib/utils";
import { TileRow } from "@uprevit/ui/components/common/TileGrid";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";

import { BrandBlindsBackdrop } from "./BrandBlindsBackdrop";

import { SectionHeader } from "./SectionHeader";
import { SectionPoints, type SectionPoint } from "./SectionPoints";
import { StatusBadge, type StatusTone } from "./StatusBadge";
import { usePlayback } from "./usePlayback";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

const CONDITIONS = [
  { category: "Symbols", field: "Symbol Text", op: "Contains", value: "EC REP", icon: null },
  { category: "Project", field: "Name", op: "Equals", value: "IV Therapy EU", icon: Folder01Icon },
  { category: "Dates", field: "Created", op: "Before", value: "1 Jan 2026", icon: Calendar03Icon },
];

const CONTROL = "flex h-9 items-center justify-between gap-1 rounded-md border border-border bg-card px-2 shadow-xs @[660px]:h-10 @[660px]:px-3 dark:border-edge-2 dark:bg-surface-3";

const RESULTS: {
  name: string;
  ref: string;
  owner: string;
  avatar: string;
  status: string;
  tone: StatusTone;
  stage: string;
  color: string;
  version: string;
  updated: string;
}[] = [
  { name: "IV Extension Set, 150 cm", ref: "PX-2042", owner: "Sara P.", avatar: "sara", status: "Released", tone: "released", stage: "Production", color: "bg-stage-released", version: "v5", updated: "2h ago" },
  { name: "Stopcock, 3-way", ref: "PX-1180", owner: "Marta L.", avatar: "marta", status: "In review", tone: "review", stage: "Validation", color: "bg-stage-submitted", version: "v3", updated: "Yesterday" },
  { name: "Pressure Line, 200 cm", ref: "PX-2210", owner: "Ravi K.", avatar: "ravi", status: "Submitted", tone: "submitted", stage: "Validation", color: "bg-stage-submitted", version: "v2", updated: "Nov 12" },
  { name: "Y-Connector", ref: "PX-2311", owner: "Sara P.", avatar: "sara", status: "Draft", tone: "draft", stage: "Design", color: "bg-stage-review", version: "v1", updated: "Nov 9" },
];

const ROW = "grid grid-cols-[1fr_auto] items-center px-3 @[440px]:grid-cols-[2fr_1fr_1fr] @[600px]:grid-cols-[2fr_1.15fr_1fr_1fr] @[760px]:grid-cols-[2fr_1.15fr_1fr_1fr_0.8fr_0.9fr] @[760px]:px-5";
const COLUMNS = ["Product", "Owner", "Status", "Stage", "Version", "Updated"];

function ReportsStage({ reduceMotion }: { reduceMotion: boolean }) {
  const [ref, on, inView] = usePlayback(reduceMotion, 9500);
  const enter = (delay: number, from: { x?: number; y?: number } = { y: 4 }) => ({
    initial: false as const,
    animate: on ? { opacity: 1, x: 0, y: 0 } : { opacity: 0, ...from },
    transition: on ? { duration: 0.4, ease: EASE_OUT, delay } : { duration: 0.2 },
  });

  return (
    <div ref={ref} aria-hidden="true" className="relative mx-auto overflow-hidden max-w-300 px-2 pt-12 sm:px-8 sm:pt-24">
      <div className="-mb-5 rounded-[20px] border border-white/50 bg-white/30 p-1.5 shadow-[0_30px_60px_-24px_rgba(42,5,96,0.3)] backdrop-blur-md dark:border-white/15 dark:bg-white/[0.06]">
        <div className="@container overflow-hidden rounded-[14px] border border-border bg-card font-ui dark:border-edge-2 dark:bg-surface-2">
          <div className="flex h-16 shrink-0 items-center gap-2 border-b border-separator pl-[18px] pr-3">
            <Icon icon={Archive01Icon} size={16} strokeWidth={1.8} className="shrink-0 text-muted-foreground" />
            <span className="font-ui text-sm font-semibold leading-5 text-foreground">Reports</span>
            <span className="ml-auto flex h-8 items-center gap-1.5 rounded-md border border-border px-2 text-xs font-medium shadow-xs @[320px]:px-3">
              <Icon icon={Bookmark01Icon} size={14} />
              <span className="hidden @[320px]:inline">Saved queries</span>
            </span>
            <motion.span
              initial={false}
              animate={
                on && !reduceMotion
                  ? { scale: [1, 0.94, 1.02, 1] }
                  : { scale: 1 }
              }
              transition={{ duration: 0.42, ease: EASE_OUT, delay: on ? 1.05 : 0 }}
              className="relative flex h-8 items-center gap-1.5 rounded-md bg-foreground pl-[11px] pr-3.5 font-ui text-[13px] font-semibold leading-4.5 text-background shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_1px_2px_rgba(23,23,23,0.2)]"
            >
              <span className="relative flex size-4 items-center justify-center">
                <motion.span
                  initial={false}
                  animate={
                    on && !reduceMotion
                      ? { opacity: [1, 0, 0, 1], scale: [1, 0.88, 0.88, 1] }
                      : { opacity: 1, scale: 1 }
                  }
                  transition={{
                    duration: 0.65,
                    times: [0, 0.18, 0.78, 1],
                    ease: EASE_OUT,
                    delay: on ? 1.08 : 0,
                  }}
                >
                  <Icon icon={PackageSearchIcon} size={16} />
                </motion.span>
                {!reduceMotion && inView && (
                  <motion.svg
                    width="16"
                    height="16"
                    viewBox="0 0 20 20"
                    aria-hidden="true"
                    className="absolute inset-0"
                    initial={false}
                    animate={
                      on
                        ? { opacity: [0, 1, 1, 0], scale: [0.88, 1, 1, 0.88] }
                        : { opacity: 0, scale: 0.88 }
                    }
                    transition={{
                      duration: 0.65,
                      times: [0, 0.18, 0.78, 1],
                      ease: EASE_OUT,
                      delay: on ? 1.08 : 0,
                    }}
                  >
                    <g className="origin-center animate-spin motion-reduce:animate-none [animation-duration:700ms] [transform-box:fill-box]">
                      <circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" strokeOpacity={0.25} strokeWidth="2.2" />
                      <path d="M10 3a7 7 0 0 1 7 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                    </g>
                  </motion.svg>
                )}
              </span>
              Run
            </motion.span>
          </div>
          <div className="flex flex-col gap-3 border-b border-separator bg-subtle p-3 text-xs @[660px]:p-6 @[760px]:text-body-s">
            <div className="text-sm font-semibold tracking-tight text-foreground @[660px]:text-base">
              Find labels that still use EC REP
            </div>
            {CONDITIONS.map(({ category, field, op, value, icon }, index) => (
              <motion.div
                key={category}
                {...enter(0.15 + index * 0.27)}
                className="grid grid-cols-2 items-center gap-2 @[660px]:grid-cols-[4rem_1fr_1.1fr_0.9fr_1.5fr_1.5rem] @[760px]:gap-3"
              >
                <span className={cn("col-span-2 text-muted-foreground @[660px]:col-span-1", index === 0 && "hidden @[660px]:block")}>
                  {index > 0 && "AND"}
                </span>
                {[category, field, op].map((label) => (
                  <span key={label} className={CONTROL}>
                    {label}
                    <Icon icon={UnfoldMoreIcon} size={13} className="text-muted-foreground" />
                  </span>
                ))}
                <span className={cn(CONTROL, "justify-start gap-2 font-medium")}>
                  {icon && (
                    <Icon icon={icon} size={15} className="hidden text-muted-foreground @[400px]:block" />
                  )}
                  {value}
                </span>
                <Icon icon={Cancel01Icon} size={14} className="hidden text-muted-foreground @[660px]:block" />
              </motion.div>
            ))}
          </div>
          <div className="relative flex flex-wrap items-center gap-3 px-3 py-4 text-[13px] text-muted-foreground @[660px]:px-5">
            <motion.span {...enter(1.4)} className="flex items-center gap-2">
              <Icon icon={LayoutTable01Icon} size={15} strokeWidth={1.8} className="shrink-0 text-muted-foreground" />
              24 products match
            </motion.span>
            <span className="ml-auto flex items-center gap-2">
              {(["pdf", "xlsx"] as const).map((kind) => (
                <motion.span
                  key={kind}
                  initial={false}
                  animate={
                    on && !reduceMotion && kind === "xlsx"
                      ? { scale: [1, 0.89, 1.04, 1] }
                      : { scale: 1 }
                  }
                  transition={{ duration: 0.38, ease: EASE_OUT, delay: on ? 2.6 : 0 }}
                  className="flex h-8.5 items-center gap-2 rounded-lg border border-stroke-strong bg-gradient-to-b from-white to-[#F7F7F7] px-3 font-ui text-xs font-medium leading-4 text-foreground shadow-[inset_0_1px_0_#FFFFFF,0_1px_2px_rgba(0,0,0,0.08)] dark:border-edge-3 dark:from-surface-3 dark:to-surface-2 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_1px_2px_rgba(0,0,0,0.35)]"
                >
                  <FileType type={kind} className="size-5" />
                  Export
                </motion.span>
              ))}
            </span>
            {on && !reduceMotion && (
              <motion.svg
                viewBox="0 0 24 24"
                className="absolute right-10 top-[calc(100%-32px)] z-20 size-6 fill-foreground stroke-background drop-shadow-md"
                initial={{ opacity: 0, x: -56, y: 48 }}
                animate={{ opacity: [0, 1, 1, 0], x: 0, y: 0 }}
                transition={{ delay: 2, duration: 1.1, times: [0, 0.2, 0.8, 1], x: { delay: 2, duration: 0.6 }, y: { delay: 2, duration: 0.6 } }}
              >
                <path d="M3 2L21 14L13 15L9 22Z" strokeWidth="1.5" strokeLinejoin="round" />
              </motion.svg>
            )}
            {!reduceMotion && (
              <motion.div
                {...enter(2.95, { x: 20 })}
                className="absolute right-3 top-[calc(100%-10px)] z-10 w-72 max-w-[calc(100%-24px)] rounded-xl border border-border bg-card p-4 text-foreground shadow-xl @[660px]:right-5 dark:bg-surface-3"
              >
                <div className="flex items-center gap-3">
                  <FileType type="xlsx" className="size-8" />
                  <div className="flex-1">
                    <div className="font-semibold">EU REP update.xlsx</div>
                    <div className="relative text-xs text-muted-foreground">
                      <motion.span initial={false} animate={{ opacity: on ? 0 : 1 }} transition={{ delay: on ? 5 : 0 }}>
                        Downloading…
                      </motion.span>
                      <motion.span {...enter(5)} className="absolute inset-0 flex items-center gap-1 text-success-strong">
                        <Icon icon={Tick02Icon} size={14} />
                        Downloaded
                      </motion.span>
                    </div>
                  </div>
                </div>
                <div className="mt-3 h-1 overflow-hidden rounded-full bg-muted">
                  <motion.div
                    initial={false}
                    animate={{ scaleX: on ? 1 : 0 }}
                    transition={on ? { delay: 3.2, duration: 1.8, ease: "easeInOut" } : { duration: 0 }}
                    className="h-full origin-left bg-success-strong"
                  />
                </div>
              </motion.div>
            )}
          </div>
          <div className={cn(ROW, "h-8.5 border-y border-file-line bg-subtle text-xs font-medium text-icon")}>
            {COLUMNS.map((label) => (
              <span key={label} className={cn("flex items-center gap-1",
                label === "Owner" && "hidden @[600px]:flex",
                label === "Stage" && "hidden @[440px]:flex",
                label === "Version" && "hidden @[760px]:flex",
                label === "Updated" && "hidden justify-end @[760px]:flex",
              )}>
                {label}
                <Icon icon={label === "Updated" ? ArrowDown02Icon : UnfoldMoreIcon} size={12} />
              </span>
            ))}
          </div>
          {RESULTS.map((row, index) => (
            <motion.div
              key={row.ref}
              {...enter(1.6 + index * 0.08)}
              className={cn(ROW, "h-14 text-xs @[520px]:h-16 leading-4 @[520px]:text-[13px]", index < RESULTS.length - 1 && "border-b border-separator")}
            >
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="truncate font-medium text-foreground">{row.name}</span>
                <span className="font-ui tabular-nums text-[11px] leading-3.5 text-placeholder">{row.ref}</span>
              </span>
              <span className="hidden items-center gap-2 @[600px]:flex text-secondary-foreground">
                <Image
                  src={`/images/avatars/${row.avatar}.webp`}
                  alt=""
                  width={20}
                  height={20}
                  unoptimized
                  className="size-5 rounded-lg border border-separator object-cover object-top"
                />
                {row.owner}
              </span>
              <span className="flex flex-col items-start gap-1 @[440px]:contents">
                <StatusBadge tone={row.tone} className="w-fit px-2 py-0.5 text-xs leading-4 dark:bg-surface-3 dark:text-foreground dark:shadow-[inset_0_0_0_1px_var(--edge-3)]">
                  {row.status}
                </StatusBadge>
                <span className="flex items-center gap-1.75 text-xs font-medium">
                  <span className={cn("h-3.5 w-0.75 rounded-xs", row.color)} />
                  {row.stage}
                </span>
              </span>
              <span className="hidden @[760px]:flex">
                <span className="flex h-5 items-center rounded-sm border border-stroke-primary bg-muted px-1.5 font-ui tabular-nums text-[11px] leading-4 text-secondary-foreground dark:border-edge-2 dark:bg-surface-3">
                  {row.version}
                </span>
              </span>
              <span className="hidden justify-end text-icon @[760px]:flex">{row.updated}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

const POINTS: SectionPoint[] = [
  {
    title: "Query any product field",
    body: "Combine up to 10 conditions across dates, barcodes, symbols, languages and more.",
    icon: FilterIcon,
  },
  {
    title: "Save queries for later",
    body: "Save a query once and rerun it whenever something changes.",
    icon: Bookmark01Icon,
  },
  {
    title: "Export to PDF or Excel",
    body: "Files are prepared in the background, ready when you are.",
    icon: Download04Icon,
  },
];

export default function ReportsSection() {
  const reduceMotion = usePrefersReducedMotion();

  return (
    <MotionConfig reducedMotion="user">
      <section aria-labelledby="reports-heading" className="contents">
        <SectionHeader id="reports-heading" anchorId="reports" title="Find every affected product" mutedTitle="in minutes, not weeks.">
          When a regulation or standard changes, build a report to list every product it touches, then export the list for
          your impact assessment.
        </SectionHeader>
        <TileRow centerClassName="relative overflow-hidden">
          <BrandBlindsBackdrop />
          <ReportsStage reduceMotion={reduceMotion} />
        </TileRow>
        <SectionPoints points={POINTS} />
      </section>
    </MotionConfig>
  );
}
