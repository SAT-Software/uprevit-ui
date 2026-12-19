"use client";

import Image from "next/image";
import { MotionConfig, motion } from "motion/react";
import {
  ArrowDataTransferHorizontalIcon,
  FileAddIcon,
  Layers01Icon,
  Notification01Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { cn } from "@uprevit/ui/lib/utils";
import { TileRow } from "@uprevit/ui/components/common/TileGrid";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { DotsBackdrop } from "./DotsBackdrop";
import { ScaledCanvas } from "./ScaledCanvas";
import { SectionHeader } from "./SectionHeader";
import { SectionPoints, type SectionPoint } from "./SectionPoints";
import { StatusBadge, type StatusTone } from "./StatusBadge";
import { usePlayback } from "./usePlayback";

const SPRING = { type: "spring" as const, duration: 0.5, bounce: 0 };

type Tone = "removed" | "updated" | "added";
type Part = string | { text: string };
type Cell = { line: number; label: string; parts: Part[]; tone?: Tone } | null;

const TONE: Record<Tone, { row: string; line: string; chip: string; text: string; strike?: boolean }> = {
  removed: {
    row: "border-l-diff-removed/60 bg-diff-removed-soft/70",
    line: "text-diff-removed",
    chip: "bg-diff-removed-soft",
    text: "text-diff-removed",
    strike: true,
  },
  updated: {
    row: "border-l-diff-updated/60 bg-diff-updated-soft/70",
    line: "text-diff-updated",
    chip: "bg-diff-updated-soft",
    text: "text-diff-updated",
  },
  added: {
    row: "border-l-diff-added/60 bg-diff-added-soft/70",
    line: "text-diff-added",
    chip: "bg-diff-added-soft",
    text: "text-diff-added",
  },
};

const ROWS: [Cell, Cell][] = [
  [
    { line: 1, label: "Device name", parts: ["IV Extension Set, 150 cm"] },
    { line: 1, label: "Device name", parts: ["IV Extension Set, 150 cm"] },
  ],
  [
    { line: 2, label: "REF", parts: ["PX-2042"] },
    { line: 2, label: "REF", parts: ["PX-2042"] },
  ],
  [
    { line: 3, label: "Sterilization", parts: ["Sterilized using", { text: "ethylene oxide" }], tone: "removed" },
    { line: 3, label: "Sterilization", parts: ["Sterilized using", { text: "irradiation" }], tone: "updated" },
  ],
  [
    { line: 4, label: "Shelf life", parts: ["Use within", { text: "3" }, "years"], tone: "removed" },
    { line: 4, label: "Shelf life", parts: ["Use within", { text: "5" }, "years"], tone: "updated" },
  ],
  [null, { line: 5, label: "Max. pressure", parts: [{ text: "325 kPa" }], tone: "added" }],
  [{ line: 5, label: "Priming vol.", parts: [{ text: "2.1 mL" }], tone: "removed" }, null],
  [
    { line: 6, label: "Latex", parts: ["Not made with natural rubber latex"] },
    { line: 6, label: "Latex", parts: ["Not made with natural rubber latex"] },
  ],
  [
    { line: 7, label: "Storage", parts: ["Store between 5 °C and 40 °C"] },
    { line: 7, label: "Storage", parts: ["Store between 5 °C and 40 °C"] },
  ],
];

const BADGES: { label: string; tone: StatusTone }[] = [
  { label: "2 updated", tone: "released" },
  { label: "1 added", tone: "submitted" },
  { label: "1 removed", tone: "destructive" },
];

const SUMMARY = [
  { label: "Updated", count: 2, dot: "bg-success", grow: 2 },
  { label: "Added", count: 1, dot: "bg-info", grow: 1 },
  { label: "Removed", count: 1, dot: "bg-destructive", grow: 1 },
];

const HATCH =
  "bg-subtle bg-[repeating-linear-gradient(135deg,rgba(23,23,23,0.04)_0px,rgba(23,23,23,0.04)_1px,transparent_1px,transparent_6px)] dark:bg-[repeating-linear-gradient(135deg,rgba(255,255,255,0.04)_0px,rgba(255,255,255,0.04)_1px,transparent_1px,transparent_6px)]";
const FLOAT_FRAME =
  "absolute rounded-[19px] border border-border/50 bg-frame-surface p-[5px] shadow-[0_24px_48px_-24px_rgba(0,0,0,0.2)] backdrop-blur-md dark:border-edge-2";
const FLOAT_CARD = "rounded-[14px] border border-border bg-card shadow-[0_1px_2px_rgba(0,0,0,0.05)] dark:border-edge-2 dark:bg-surface-2";

function DiffCell({ cell, on, delay }: { cell: Cell; on: boolean; delay: number }) {
  if (!cell) return <div className={cn("h-[30px] w-[422px] shrink-0", HATCH)} />;
  const tone = cell.tone ? TONE[cell.tone] : null;

  return (
    <div className="relative flex h-[30px] w-[422px] shrink-0 items-center gap-2.5 border-l-2 border-l-transparent pl-2 pr-3">
      {tone && (
        <motion.span
          aria-hidden="true"
          className={cn("absolute inset-y-0 -left-0.5 right-0 border-l-2", tone.row)}
          initial={false}
          animate={{ opacity: on ? 1 : 0 }}
          transition={{ duration: on ? 0.35 : 0.25, delay: on ? delay : 0 }}
        />
      )}
      <span
        className={cn(
          "relative w-[18px] shrink-0 text-right font-ui text-[10px] font-medium leading-[14px] tabular-nums transition-colors duration-300",
          tone && on ? tone.line : "text-faint-foreground",
        )}
        style={{ transitionDelay: on ? `${delay}s` : "0s" }}
      >
        {cell.line}
      </span>
      <span className="relative w-[86px] shrink-0 whitespace-nowrap font-ui text-[11px] leading-[14px] text-foreground/40">{cell.label}</span>
      <span className="relative flex min-w-0 items-center gap-[3px]">
        {cell.parts.map((part, index) =>
          typeof part === "string" ? (
            <span key={index} className="whitespace-nowrap font-ui text-[12px] leading-[18px] text-foreground">
              {part}
            </span>
          ) : (
            <span key={index} className="relative whitespace-nowrap rounded-[3px] px-[3px] font-ui text-[12px] leading-[18px]">
              <motion.span
                aria-hidden="true"
                className={cn("absolute inset-0 rounded-[3px]", tone?.chip)}
                initial={false}
                animate={{ opacity: on ? 1 : 0, scale: on ? 1 : 0.9 }}
                transition={on ? { ...SPRING, delay: delay + 0.12 } : { duration: 0.2 }}
              />
              <span className={cn("relative transition-colors duration-300", on && tone ? tone.text : "text-foreground")} style={{ transitionDelay: on ? `${delay + 0.12}s` : "0s" }}>
                {part.text}
              </span>
              {tone?.strike && (
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-x-[3px] top-1/2 h-px origin-left bg-destructive-strong"
                  initial={false}
                  animate={{ scaleX: on ? 1 : 0 }}
                  transition={on ? { duration: 0.35, ease: [0.645, 0.045, 0.355, 1], delay: delay + 0.25 } : { duration: 0.15 }}
                />
              )}
            </span>
          ),
        )}
      </span>
    </div>
  );
}

function RedlinesStage({ reduceMotion }: { reduceMotion: boolean }) {
  const [ref, on] = usePlayback(reduceMotion);
  const rowDelay = (row: number) => 0.25 + row * 0.11;
  const done = rowDelay(ROWS.length);

  return (
    <ScaledCanvas ref={ref} aria-hidden="true" width={1310} height={540} minScale={0.62} panX={315} panBelow={640}>
      {[225, 1084].map((left) => (
        <span
          key={left}
          aria-hidden="true"
          className="absolute top-0 h-[540px] w-0 border-l border-dashed border-foreground/15 [mask-image:linear-gradient(transparent,#000_15%,#000_85%,transparent)]"
          style={{ left }}
        />
      ))}
      {[72, 405].map((top) => (
        <span
          key={top}
          aria-hidden="true"
          className="absolute left-0 h-0 w-[1310px] border-t border-dashed border-foreground/15 [mask-image:linear-gradient(90deg,transparent,#000_15%,#000_85%,transparent)]"
          style={{ top }}
        />
      ))}

      <div className="absolute left-[225px] top-[72px] w-[860px] rounded-[24px] border border-border/50 bg-frame-surface p-1.5 dark:border-edge-2">
        <div className="overflow-hidden rounded-[18px] border border-border bg-card shadow-[0_1px_2px_rgba(0,0,0,0.05)] dark:border-edge-2 dark:bg-surface-2">
          <div className="flex items-center gap-2.5 border-b border-border px-4 py-3 dark:border-edge-2">
            <Icon
              icon={FileAddIcon}
              size={15}
              strokeWidth={1.8}
              className="shrink-0 text-foreground"
            />
            <span className="flex min-w-0 flex-1 items-center gap-1.5 font-ui text-[13px] leading-4">
              <span className="font-semibold text-foreground">IV Extension Set</span>
              <span className="text-faint-foreground">/</span>
              <span className="text-muted-foreground">Pouch label</span>
            </span>
            <span className="flex items-center gap-1.5">
              {BADGES.map((badge, index) => (
                <motion.span
                  key={badge.label}
                  initial={false}
                  animate={on ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }}
                  transition={on ? { ...SPRING, delay: done + index * 0.06 } : { duration: 0.2 }}
                  className="flex"
                >
                  <StatusBadge tone={badge.tone} size="sm">
                    {badge.label}
                  </StatusBadge>
                </motion.span>
              ))}
            </span>
            <span className="flex h-[18px] items-center rounded-tile bg-border px-1.5 font-ui text-[10px] font-semibold leading-3 text-foreground shadow-[inset_0_0_0_1px_rgba(23,23,23,0.15)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)]">
              EN
            </span>
          </div>

          <div className="flex border-b border-border bg-muted/40 dark:border-edge-2">
            <div className="flex flex-1 items-center gap-2 px-4 py-1.5">
              <span className="rounded-[5px] bg-foreground/[0.06] px-1.5 font-ui tabular-nums text-[10px] leading-4 text-muted-foreground">v4</span>
              <span className="font-ui text-[11px] leading-[14px] text-muted-foreground">Released 12 Mar 2026</span>
            </div>
            <span className="w-px shrink-0 bg-border dark:bg-edge-2" />
            <div className="flex flex-1 items-center gap-2 px-4 py-1.5">
              <span className="rounded-[5px] bg-foreground px-1.5 font-ui tabular-nums text-[10px] leading-4 text-background">v5</span>
              <span className="font-ui text-[11px] leading-[14px] text-muted-foreground">Draft · edited 2h ago</span>
            </div>
          </div>

          <div className="relative flex flex-col py-1">
            {!reduceMotion && (
              <motion.span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-transparent via-foreground/[0.04] to-transparent"
                initial={false}
                animate={on ? { y: [-48, 250], opacity: [0, 1, 1, 0] } : { y: -48, opacity: 0 }}
                transition={on ? { duration: ROWS.length * 0.11 + 0.3, ease: "linear", delay: 0.15 } : { duration: 0 }}
              />
            )}
            {ROWS.map(([left, right], row) => (
              <div key={row} className="flex">
                <DiffCell cell={left} on={on} delay={rowDelay(row)} />
                <span className="w-px shrink-0 bg-border dark:bg-edge-2" />
                <DiffCell cell={right} on={on} delay={rowDelay(row) + 0.05} />
              </div>
            ))}
          </div>
        </div>
      </div>

      <motion.div
        className={cn(FLOAT_FRAME, "left-[41px] top-[275px] w-[250px]")}
        initial={false}
        animate={on ? { opacity: 1, x: 0 } : { opacity: 0, x: -12 }}
        transition={on ? { ...SPRING, delay: 0.1 } : { duration: 0.25 }}
      >
        <div className={cn("flex flex-col overflow-hidden", FLOAT_CARD)}>
          <div className="flex flex-col gap-2.5 p-3.5">
            <div className="flex items-end justify-between">
              <div className="flex flex-col gap-0.5">
                <span className="font-ui text-[11px] leading-[14px] text-muted-foreground">Changes since v4</span>
                <span className="font-sans text-[28px] font-medium leading-[30px] tracking-[-0.03em] text-foreground tabular-nums">4</span>
              </div>
              <span className="font-ui text-[11px] leading-[14px] text-muted-foreground">Pouch label</span>
            </div>
            <div className="flex h-1.5 gap-[3px]">
              {SUMMARY.map((item, index) => (
                <motion.span
                  key={item.label}
                  className={cn("origin-left rounded-full", item.dot)}
                  style={{ flexGrow: item.grow, flexBasis: 0 }}
                  initial={false}
                  animate={{ scaleX: on ? 1 : 0 }}
                  transition={on ? { duration: 0.6, ease: [0.23, 1, 0.32, 1], delay: done + 0.1 + index * 0.08 } : { duration: 0.2 }}
                />
              ))}
            </div>
          </div>
          {SUMMARY.map((item) => (
            <div key={item.label} className="flex items-center justify-between border-t border-separator px-3.5 py-2 font-ui text-[12px] leading-4">
              <span className="flex items-center gap-1.5 text-foreground">
                <span className={cn("size-1.5 rounded-full", item.dot)} />
                {item.label}
              </span>
              <span className="font-medium text-muted-foreground tabular-nums">{item.count}</span>
            </div>
          ))}
        </div>
      </motion.div>

      <motion.div
        className={cn(FLOAT_FRAME, "left-[935px] top-[327px] w-80")}
        initial={false}
        animate={on ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 8, scale: 0.97 }}
        transition={on ? { ...SPRING, delay: done + 0.5 } : { duration: 0.25 }}
      >
        <div className={cn("flex items-start gap-3 p-3.5", FLOAT_CARD)}>
          <span className="flex shrink-0 pt-px">
            {["/images/avatars/marta.webp", "/images/avatars/ravi.webp"].map((src, index) => (
              <Image
                key={src}
                src={src}
                alt=""
                width={26}
                height={26}
                unoptimized
                className={cn("size-[26px] rounded-full object-cover object-top ring-2 ring-card dark:ring-surface-2", index > 0 && "-ml-2")}
              />
            ))}
          </span>
          <span className="flex flex-1 flex-col gap-[3px]">
            <span className="flex items-center justify-between">
              <span className="font-ui text-[13px] font-medium leading-4 text-foreground">Approvers notified</span>
              <span className="font-ui text-[11px] leading-[14px] text-placeholder">now</span>
            </span>
            <span className="font-ui text-[12px] leading-[17px] text-muted-foreground">
              Marta L. and Ravi K. were told the pouch label changed during review.
            </span>
          </span>
        </div>
      </motion.div>
    </ScaledCanvas>
  );
}

const POINTS: SectionPoint[] = [
  {
    title: "All product information compared",
    body: "Specs, label text, symbols and compliance details in one redline.",
    icon: Layers01Icon,
  },
  {
    title: "Compare any two versions",
    body: "Check against the last release, or any earlier version.",
    icon: ArrowDataTransferHorizontalIcon,
  },
  {
    title: "Approvers alerted to edits",
    body: "If a label changes during review, every approver gets a change notice.",
    icon: Notification01Icon,
  },
];

export default function RedlinesSection() {
  const reduceMotion = usePrefersReducedMotion();

  return (
    <MotionConfig reducedMotion="user">
      <section aria-labelledby="redlines-heading" className="contents">
        <SectionHeader id="redlines-heading" anchorId="redlines" title="Automatic redlines" mutedTitle="between any two versions.">
          Uprevit compares versions for you and marks every added, changed or removed value, so reviewers see exactly what
          is new.
        </SectionHeader>
        <TileRow centerClassName="relative overflow-hidden">
          <DotsBackdrop
            className="opacity-35"
            dotsClassName="[mask-image:radial-gradient(ellipse_78%_74%_at_50%_50%,transparent_64%,#000_82%,transparent_98%)]"
          />
          <RedlinesStage reduceMotion={reduceMotion} />
        </TileRow>
        <SectionPoints points={POINTS} />
      </section>
    </MotionConfig>
  );
}
