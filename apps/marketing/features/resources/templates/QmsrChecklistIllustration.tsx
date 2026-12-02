"use client";

import * as React from "react";
import { motion, useInView } from "motion/react";
import { LegalDocument01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { cn } from "@uprevit/ui/lib/utils";
import { BrandMark } from "@uprevit/ui/components/common/BrandLogo";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";

const STAGE_WIDTH = 696;
const STAGE_HEIGHT = 300;
const CYCLE = 7;
const FLOW_EASE = [0.645, 0.045, 0.355, 1] as const;

const LINES = [
  { id: "in-top", from: [165, 120], to: [271, 120], start: 0.2 },
  { id: "in-bottom", from: [165, 140], to: [271, 140], start: 0.55 },
  { id: "out-top", from: [425, 120], to: [534, 120], start: 1.9 },
  { id: "out-bottom", from: [425, 140], to: [534, 140], start: 2.25 },
  { id: "ready", from: [590, 205], to: [590, 231], start: 4.5 },
] as const;

const TRAVEL_SECONDS = 0.65;
const DOTS_START = 1.15;
const DOT_STEP = 0.28;
const ROWS_START = 3.2;
const ROW_STEP = 0.22;
const READY_AT = 5.3;
const RESET_AT = 6.5;

const PORTS = [
  [162, 120, "right"],
  [162, 140, "right"],
  [274, 120, "left"],
  [274, 140, "left"],
  [422, 120, "right"],
  [422, 140, "right"],
  [537, 120, "left"],
  [537, 140, "left"],
  [590, 202, "down"],
  [590, 234, "up"],
] as const;

const PORT_ARC = {
  right: (x: number, y: number) => `M${x} ${y - 3.25}A3.25 3.25 0 0 1 ${x} ${y + 3.25}`,
  left: (x: number, y: number) => `M${x} ${y - 3.25}A3.25 3.25 0 0 0 ${x} ${y + 3.25}`,
  down: (x: number, y: number) => `M${x - 3.25} ${y}A3.25 3.25 0 0 0 ${x + 3.25} ${y}`,
  up: (x: number, y: number) => `M${x - 3.25} ${y}A3.25 3.25 0 0 1 ${x + 3.25} ${y}`,
};

const STATIC_DOTS = [
  [226, 120],
  [488, 140],
] as const;

const SHEET_ROWS = 5;
const STATIC_FILLED_CELLS = 7;

const at = (seconds: number) => seconds / CYCLE;

const loop = (times: number[]) => ({
  duration: CYCLE,
  times,
  repeat: Infinity,
  ease: "linear" as const,
});

const holdUntilReset = (start: number, fadeIn = 0.25) =>
  loop([0, at(start), at(start + fadeIn), at(RESET_AT), at(RESET_AT + 0.35), 1]);

const OUTLINE =
  "border border-foreground/[0.05] bg-foreground/[0.025] dark:border-edge-2 dark:bg-white/[0.02]";
const SURFACE =
  "border border-border bg-card shadow-[0_1px_2px_rgba(0,0,0,0.05)] dark:border-edge-2 dark:bg-surface-2";

function useStageScale(ref: React.RefObject<HTMLDivElement | null>) {
  const [scale, setScale] = React.useState(1);
  React.useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const update = (width: number) => {
      if (width > 0) setScale(Math.min(1, width / STAGE_WIDTH));
    };
    update(element.getBoundingClientRect().width);
    const observer = new ResizeObserver(([entry]) => update(entry.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return scale;
}

function TravelDot({ line }: { line: (typeof LINES)[number] }) {
  const end = line.start + TRAVEL_SECONDS;
  return (
    <motion.g
      initial={{ opacity: 0, x: line.from[0], y: line.from[1] }}
      animate={{
        opacity: [0, 0, 1, 1, 0, 0],
        x: [line.from[0], line.from[0], line.to[0], line.to[0]],
        y: [line.from[1], line.from[1], line.to[1], line.to[1]],
      }}
      transition={{
        opacity: loop([
          0,
          at(line.start),
          at(line.start + TRAVEL_SECONDS * 0.16),
          at(end - TRAVEL_SECONDS * 0.16),
          at(end),
          1,
        ]),
        x: {
          ...loop([0, at(line.start), at(end), 1]),
          ease: ["linear", FLOW_EASE, "linear"],
        },
        y: {
          ...loop([0, at(line.start), at(end), 1]),
          ease: ["linear", FLOW_EASE, "linear"],
        },
      }}
    >
      <circle cx="0" cy="0" r="4.5" fill="currentColor" fillOpacity={0.09} />
      <circle cx="0" cy="0" r="2" fill="currentColor" />
    </motion.g>
  );
}

function CyclingConnector({
  line,
  animated,
}: {
  line: (typeof LINES)[number];
  animated: boolean;
}) {
  const rawId = React.useId();
  const maskId = `qmsr-connector-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const d = `M${line.from[0]} ${line.from[1]}L${line.to[0]} ${line.to[1]}`;
  const end = line.start + TRAVEL_SECONDS;

  return (
    <g>
      <path
        d={d}
        fill="none"
        stroke="currentColor"
        strokeOpacity={0.22}
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeDasharray="3 4"
      />
      {animated && (
        <>
          <mask
            id={maskId}
            maskUnits="userSpaceOnUse"
            x={0}
            y={0}
            width={STAGE_WIDTH}
            height={STAGE_HEIGHT}
          >
            <motion.path
              d={d}
              fill="none"
              stroke="#fff"
              strokeWidth={7.2}
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{
                pathLength: [0, 0, 1, 1, 0, 0],
                opacity: [0, 1, 1, 1, 0, 0],
              }}
              transition={{
                pathLength: {
                  ...loop([0, at(line.start), at(end), at(RESET_AT), at(RESET_AT + 0.3), 1]),
                  ease: ["linear", FLOW_EASE, "linear", "linear", "linear"],
                },
                opacity: loop([
                  0,
                  at(line.start),
                  at(line.start + 0.05),
                  at(RESET_AT),
                  at(RESET_AT + 0.3),
                  1,
                ]),
              }}
            />
          </mask>
          <path
            d={d}
            fill="none"
            stroke="currentColor"
            strokeOpacity={0.8}
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeDasharray="3 4"
            mask={`url(#${maskId})`}
          />
          <TravelDot line={line} />
        </>
      )}
    </g>
  );
}

function Connectors({ animated }: { animated: boolean }) {
  return (
    <svg
      width={STAGE_WIDTH}
      height={STAGE_HEIGHT}
      viewBox={`0 0 ${STAGE_WIDTH} ${STAGE_HEIGHT}`}
      className="pointer-events-none absolute inset-0 text-foreground"
    >
      {LINES.map((line) => (
        <CyclingConnector key={line.id} line={line} animated={animated} />
      ))}
      {PORTS.map(([x, y, side]) => (
        <path
          key={`${x}-${y}`}
          d={PORT_ARC[side](x, y)}
          strokeWidth="1.2"
          className="fill-card stroke-foreground/35 dark:fill-surface-2"
        />
      ))}
      {!animated &&
        STATIC_DOTS.map(([cx, cy]) => (
          <g key={`${cx}-${cy}`}>
            <circle cx={cx} cy={cy} r="4.5" fill="currentColor" fillOpacity={0.09} />
            <circle cx={cx} cy={cy} r="2" fill="currentColor" />
          </g>
        ))}
    </svg>
  );
}

function SourceCard() {
  return (
    <div className={cn("absolute left-0 top-[62px] w-[158px] rounded-2xl p-1", OUTLINE)}>
      <div className={cn("flex flex-col gap-3.5 rounded-xl p-3.5", SURFACE)}>
        <span className="flex size-[34px] items-center justify-center rounded-[9px] border border-border bg-muted text-foreground dark:border-edge-2 dark:bg-surface-3">
          <Icon icon={LegalDocument01Icon} size={16} strokeWidth={1.8} />
        </span>
        <div className="flex flex-col gap-0.5">
          <span className="font-sans text-[32px] font-semibold leading-[34px] tracking-[-0.03em] text-foreground">
            QMSR
          </span>
          <span className="font-ui text-[12px] leading-4 text-muted-foreground tabular-nums">
            21 CFR Part 820
          </span>
        </div>
      </div>
    </div>
  );
}

const SCREW =
  "absolute size-[7px] rounded-full border-[1.5px] border-foreground/15 bg-card dark:bg-surface-3";
const PIN = "rounded-full bg-foreground/20";

function CoreChip({ animated }: { animated: boolean }) {
  return (
    <div className={cn("absolute left-[274px] top-14 flex size-[148px] rounded-[30px] p-[5px]", OUTLINE)}>
      <div
        className={cn(
          "flex size-full rounded-[25px] p-[5px] shadow-[0_1px_2px_rgba(0,0,0,0.05),0_8px_20px_rgba(23,23,23,0.04)]",
          SURFACE,
        )}
      >
        <div className="relative flex size-full items-center justify-center overflow-hidden rounded-[20px] border border-border bg-subtle dark:border-edge-2">
          <div className="absolute left-[19px] top-[19px] size-[84px] rounded-full border border-dashed border-foreground/[0.12]" />
          <span className={cn(SCREW, "left-2 top-2")} />
          <span className={cn(SCREW, "right-2 top-2")} />
          <span className={cn(SCREW, "bottom-2 left-2")} />
          <span className="absolute bottom-2.5 right-2.5 flex gap-[3px]">
            {[0, 1, 2].map((dot) => (
              <span
                key={dot}
                className="relative size-1 overflow-hidden rounded-full bg-foreground/15"
              >
                {animated ? (
                  <motion.span
                    className="absolute inset-0 rounded-full bg-success"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0, 0, 1, 1, 0, 0] }}
                    transition={holdUntilReset(DOTS_START + dot * DOT_STEP, 0.18)}
                  />
                ) : (
                  <span className="absolute inset-0 rounded-full bg-success" />
                )}
              </span>
            ))}
          </span>

          <div className="relative flex size-14 items-center justify-center rounded-[13px] border border-foreground/[0.12] bg-[linear-gradient(180deg,#FFFFFF_0%,#F4F4F4_100%)] pt-0.5 shadow-[0_0_0_4px_#EFEFEF,0_2px_6px_rgba(0,0,0,0.06)] dark:bg-[linear-gradient(180deg,#262626_0%,#171717_100%)] dark:shadow-[0_0_0_4px_#1F1F1F,0_2px_6px_rgba(0,0,0,0.4)]">
            {(["left", "right"] as const).map((side) => (
              <span
                key={side}
                className={cn(
                  "absolute top-5 flex flex-col gap-[5px]",
                  side === "left" ? "-left-2.5" : "-right-2.5",
                )}
              >
                {[0, 1, 2].map((pin) => (
                  <span key={pin} className={cn(PIN, "h-0.5 w-[5px]")} />
                ))}
              </span>
            ))}
            {(["top", "bottom"] as const).map((side) => (
              <span
                key={side}
                className={cn(
                  "absolute left-5 flex gap-[5px]",
                  side === "top" ? "-top-2.5" : "-bottom-2.5",
                )}
              >
                {[0, 1, 2].map((pin) => (
                  <span key={pin} className={cn(PIN, "h-[5px] w-0.5")} />
                ))}
              </span>
            ))}
            <BrandMark
              className="h-6 w-[29px] text-foreground"
              markColor="currentColor"
              arrowColor="#8F40FF"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function SheetCell({ index, animated }: { index: number; animated: boolean }) {
  const row = Math.floor(index / 3);
  const filled = index < STATIC_FILLED_CELLS;
  return (
    <span className="relative h-3 flex-1 overflow-hidden rounded-[3px] bg-foreground/[0.06]">
      {animated ? (
        <motion.span
          className="absolute inset-0 bg-emerald-200/80 dark:bg-emerald-400/25"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0, 1, 1, 0, 0] }}
          transition={holdUntilReset(ROWS_START + row * ROW_STEP + (index % 3) * 0.06, 0.18)}
        />
      ) : (
        filled && <span className="absolute inset-0 bg-emerald-200/80 dark:bg-emerald-400/25" />
      )}
    </span>
  );
}

function OutputSheet({ animated }: { animated: boolean }) {
  return (
    <div className={cn("absolute left-[537px] top-[59px] flex rounded-[16px_26px_16px_16px] p-1", OUTLINE)}>
      <div
        className={cn(
          "flex h-[132px] w-24 flex-col gap-[3px] rounded-[12px_22px_12px_12px] px-[13px] py-4 shadow-[0_1px_2px_rgba(0,0,0,0.05),0_8px_20px_rgba(23,23,23,0.04)]",
          SURFACE,
        )}
      >
        <span className="flex gap-[3px]">
          {[0, 1, 2].map((cell) => (
            <span key={cell} className="h-3 flex-1 rounded-[3px] bg-emerald-300/70 dark:bg-emerald-400/40" />
          ))}
        </span>
        {Array.from({ length: SHEET_ROWS }, (_, row) => (
          <span key={row} className="flex gap-[3px]">
            {[0, 1, 2].map((cell) => (
              <SheetCell key={cell} index={row * 3 + cell} animated={animated} />
            ))}
          </span>
        ))}
      </div>
      <span className="absolute -left-2.5 bottom-[22px] rounded-sm border border-success-strong/20 bg-success px-[7px] py-[3px] font-ui text-[12px] font-medium leading-4 text-white shadow-[0_1px_3px_rgba(0,0,0,0.1)]">
        .xlsx
      </span>
    </div>
  );
}

function ReadyCard({ animated }: { animated: boolean }) {
  const ready = holdUntilReset(READY_AT, 0.2);
  const draw = loop([0, at(READY_AT + 0.1), at(READY_AT + 0.55), at(RESET_AT), at(RESET_AT + 0.35), 1]);
  return (
    <div className={cn("absolute left-[486px] top-[236px] rounded-2xl p-1", OUTLINE)}>
      <div className={cn("flex h-[52px] items-center gap-2.5 rounded-xl pl-2 pr-3.5", SURFACE)}>
        <span className="relative flex size-[34px] shrink-0 items-center justify-center overflow-hidden rounded-[9px] border border-border bg-muted text-foreground/30 dark:border-edge-2 dark:bg-surface-3">
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="12" cy="12" r="10" />
          </svg>
          <motion.span
            className="absolute inset-0 flex items-center justify-center bg-muted text-success-strong dark:bg-surface-3 dark:text-success"
            initial={animated ? { opacity: 0 } : false}
            animate={animated ? { opacity: [0, 0, 1, 1, 0, 0] } : undefined}
            transition={ready}
          >
            <svg
              viewBox="0 0 24 24"
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <motion.path
                d="M8 12.5L10.5 15L16 9"
                initial={animated ? { pathLength: 0 } : false}
                animate={animated ? { pathLength: [0, 0, 1, 1, 0, 0] } : undefined}
                transition={draw}
              />
            </svg>
          </motion.span>
        </span>
        <span className="flex flex-col">
          <span className="whitespace-nowrap font-ui text-[13px] font-semibold leading-[17px] text-foreground">
            QMSR checklist ready
          </span>
          <span className="whitespace-nowrap font-ui text-[11px] leading-[14px] text-muted-foreground tabular-nums">
            20 controls mapped
          </span>
        </span>
      </div>
    </div>
  );
}

export function QmsrChecklistIllustration() {
  const stageRef = React.useRef<HTMLDivElement>(null);
  const inView = useInView(stageRef, { amount: 0.2 });
  const reduceMotion = usePrefersReducedMotion();
  const scale = useStageScale(stageRef);
  const animated = inView && !reduceMotion;

  return (
    <div
      ref={stageRef}
      aria-hidden="true"
      className="relative w-full max-w-[696px]"
      style={{ height: STAGE_HEIGHT * scale }}
    >
      <div
        className="absolute left-1/2 top-0 origin-top"
        style={{ width: STAGE_WIDTH, height: STAGE_HEIGHT, transform: `translateX(-50%) scale(${scale})` }}
      >
        <Connectors animated={animated} />
        <SourceCard />
        <CoreChip animated={animated} />
        <OutputSheet animated={animated} />
        <ReadyCard animated={animated} />
      </div>
    </div>
  );
}
