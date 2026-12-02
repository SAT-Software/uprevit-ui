"use client";

import * as React from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import { GitCompareIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { cn } from "@uprevit/ui/lib/utils";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;

const STAGE_WIDTH = 680;
const SCAN_SECONDS = 2.4;

const noopSubscribe = () => () => {};
const useHost = () =>
  React.useSyncExternalStore(noopSubscribe, () => window.location.host, () => "uprevit.com");

const STEPS = [
  { id: "empty", ms: 700 },
  { id: "dragging", ms: 1400 },
  { id: "uploading", ms: 1000 },
  { id: "loaded", ms: 500 },
  { id: "toCompare", ms: 900 },
  { id: "click", ms: 300 },
  { id: "scanning", ms: 2900 },
  { id: "done", ms: 3800 },
] as const;

type Step = (typeof STEPS)[number]["id"];

const stepIndex = (step: Step) => STEPS.findIndex((s) => s.id === step);
const atLeast = (step: Step, target: Step) => stepIndex(step) >= stepIndex(target);

type Revision = {
  name: string;
  rev: string;
  rbp: string;
  lot: string;
  useBy: string;
  tempRange: string;
  udiExpiry: string;
  rep: string;
};

const REV_A: Revision = {
  name: "Rev A",
  rev: "LBL-0418 · Rev A",
  rbp: "14 atm (1418 kPa)",
  lot: "26K084",
  useBy: "2029-11-30",
  tempRange: "5 °C – 40 °C",
  udiExpiry: "291130",
  rep: "EC REP",
};

const REV_B: Revision = {
  name: "Rev B",
  rev: "LBL-0418 · Rev B",
  rbp: "12 atm (1216 kPa)",
  lot: "26L112",
  useBy: "2029-12-31",
  tempRange: "5 °C – 30 °C",
  udiExpiry: "291231",
  rep: "EU REP",
};

const CHANGE_COUNT = 6;

const DATA_MATRIX = "M0 0h3v3h-3ZM6 0h3v3h-3ZM12 0h3v3h-3ZM18 0h3v3h-3ZM24 0h3v3h-3ZM30 0h3v3h-3ZM36 0h3v3h-3ZM0 3h3v3h-3ZM9 3h3v3h-3ZM15 3h3v3h-3ZM21 3h3v3h-3ZM33 3h3v3h-3ZM36 3h3v3h-3ZM39 3h3v3h-3ZM0 6h3v3h-3ZM6 6h3v3h-3ZM9 6h3v3h-3ZM15 6h3v3h-3ZM18 6h3v3h-3ZM21 6h3v3h-3ZM33 6h3v3h-3ZM36 6h3v3h-3ZM0 9h3v3h-3ZM3 9h3v3h-3ZM12 9h3v3h-3ZM18 9h3v3h-3ZM21 9h3v3h-3ZM24 9h3v3h-3ZM30 9h3v3h-3ZM39 9h3v3h-3ZM0 12h3v3h-3ZM15 12h3v3h-3ZM18 12h3v3h-3ZM21 12h3v3h-3ZM30 12h3v3h-3ZM36 12h3v3h-3ZM0 15h3v3h-3ZM3 15h3v3h-3ZM9 15h3v3h-3ZM18 15h3v3h-3ZM21 15h3v3h-3ZM24 15h3v3h-3ZM27 15h3v3h-3ZM30 15h3v3h-3ZM33 15h3v3h-3ZM39 15h3v3h-3ZM0 18h3v3h-3ZM6 18h3v3h-3ZM9 18h3v3h-3ZM12 18h3v3h-3ZM21 18h3v3h-3ZM0 21h3v3h-3ZM3 21h3v3h-3ZM9 21h3v3h-3ZM12 21h3v3h-3ZM15 21h3v3h-3ZM21 21h3v3h-3ZM24 21h3v3h-3ZM27 21h3v3h-3ZM30 21h3v3h-3ZM39 21h3v3h-3ZM0 24h3v3h-3ZM6 24h3v3h-3ZM9 24h3v3h-3ZM12 24h3v3h-3ZM15 24h3v3h-3ZM18 24h3v3h-3ZM27 24h3v3h-3ZM33 24h3v3h-3ZM0 27h3v3h-3ZM12 27h3v3h-3ZM15 27h3v3h-3ZM18 27h3v3h-3ZM27 27h3v3h-3ZM30 27h3v3h-3ZM33 27h3v3h-3ZM39 27h3v3h-3ZM0 30h3v3h-3ZM6 30h3v3h-3ZM12 30h3v3h-3ZM21 30h3v3h-3ZM24 30h3v3h-3ZM27 30h3v3h-3ZM30 30h3v3h-3ZM33 30h3v3h-3ZM36 30h3v3h-3ZM0 33h3v3h-3ZM3 33h3v3h-3ZM6 33h3v3h-3ZM9 33h3v3h-3ZM39 33h3v3h-3ZM0 36h3v3h-3ZM21 36h3v3h-3ZM36 36h3v3h-3ZM0 39h42v3H0Z";

function IsoSymbol({ children }: { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-4 shrink-0 fill-none stroke-current [stroke-width:1.4]"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

function SymbolBox({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "shrink-0 rounded-[1px] border border-current px-[3px] py-px text-center text-[7px] font-bold leading-[9px]",
        className,
      )}
    >
      {children}
    </span>
  );
}

function Value({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("text-[8.5px] leading-[11px] tabular-nums", className)}>{children}</span>
  );
}

function Mark({
  show,
  at,
  children,
  className,
}: {
  show?: boolean;
  at: number;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span className={cn("relative inline-flex", className)}>
      {children}
      {show !== undefined && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-[3px] -inset-y-[2px] rounded-[3px] ring-[1.5px] ring-destructive"
          initial={false}
          animate={show ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.12 }}
          transition={{ duration: 0.3, ease: EASE_OUT, delay: show ? at * SCAN_SECONDS : 0 }}
        />
      )}
    </span>
  );
}

function LabelArtwork({ data, marks }: { data: Revision; marks?: boolean }) {
  return (
    <div className="flex flex-col gap-[9px] rounded-[2px] border border-stroke-strong bg-white p-3.5 font-ui text-[#171717] shadow-[0_1px_2px_rgba(23,23,23,0.04)]">
      <div className="flex items-center justify-between">
        <div className="flex items-baseline gap-1">
          <span className="font-sans text-[13px] font-semibold leading-[14px] tracking-[0.06em]">
            MERIDIA
          </span>
          <span className="text-[8px] leading-[10px]">Vascular</span>
        </div>
        <div className="flex items-center gap-0.5">
          <svg viewBox="0 0 24 24" className="h-4 w-[22px] fill-none stroke-current [stroke-width:2]">
            <path d="M10.6 4.6a7.4 7.4 0 1 0 0 14.8M20.6 4.6a7.4 7.4 0 1 0 0 14.8M13.4 12h6.4" />
          </svg>
          <Value className="font-semibold">0123</Value>
        </div>
      </div>

      <div className="flex flex-col gap-0.5 border-t-[1.5px] border-current pt-[7px]">
        <span className="text-[11px] font-semibold leading-[13px]">
          Atlas™ PTA Balloon Dilatation Catheter
        </span>
        <Value>Ø 5.0 mm × 40 mm · 135 cm usable length · 0.035″ OTW</Value>
      </div>

      <div className="flex flex-col gap-0.5">
        <svg viewBox="0 0 290 58" className="h-auto w-full fill-none stroke-current">
          <path d="M8 31h14l6-4h10v8H28l-6-4M22 31l8 10h8" strokeWidth="1.1" strokeLinejoin="round" />
          <path d="M38 31h150" strokeWidth="1.6" />
          <path d="M188 31c4-7 8-7 12-7h46c4 0 8 0 12 7-4 7-8 7-12 7h-46c-4 0-8 0-12-7Z" strokeWidth="1.1" />
          <path d="M200 24v14M246 24v14" strokeWidth="2" />
          <path d="M258 31h24" strokeWidth="1.2" />
          <path d="M200 15h46M200 12v6M246 12v6M38 50h244M38 47v6M282 47v6" strokeWidth="0.7" />
        </svg>
        <div className="flex justify-between px-1 text-[7px] leading-[9px]">
          <span>Hub · Luer lock</span>
          <span>Radiopaque markers · 40 mm</span>
        </div>
      </div>

      <div className="grid grid-cols-3 border border-current">
        <div className="flex flex-col border-r border-current px-[5px] py-[3px]">
          <span className="text-[7px] leading-[9px]">Nominal</span>
          <Value className="font-semibold">8 atm (811 kPa)</Value>
        </div>
        <div className="flex flex-col items-start border-r border-current px-[5px] py-[3px]">
          <span className="text-[7px] leading-[9px]">RBP</span>
          <Mark show={marks} at={0.4}>
            <Value className="font-semibold">{data.rbp}</Value>
          </Mark>
        </div>
        <div className="flex flex-col px-[5px] py-[3px]">
          <span className="text-[7px] leading-[9px]">Sheath</span>
          <Value className="font-semibold">6 F (2.0 mm)</Value>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-x-2.5 gap-y-1">
        <div className="flex min-h-[18px] items-center gap-1.5">
          <SymbolBox className="w-[22px]">REF</SymbolBox>
          <Value className="font-semibold">AT-5040-135</Value>
        </div>
        <div className="flex min-h-[18px] items-center gap-1.5">
          <SymbolBox className="w-[22px]">LOT</SymbolBox>
          <Mark show={marks} at={0.47}>
            <Value className="font-semibold">{data.lot}</Value>
          </Mark>
        </div>
        <div className="flex min-h-[18px] items-center gap-1.5">
          <IsoSymbol>
            <path d="M6 3h12M6 21h12M7 3c0 4.5 5 6 5 9s-5 4.5-5 9M17 3c0 4.5-5 6-5 9s5 4.5 5 9" />
          </IsoSymbol>
          <Mark show={marks} at={0.52}>
            <Value>{data.useBy}</Value>
          </Mark>
        </div>
        <div className="flex min-h-[18px] items-center gap-1.5">
          <IsoSymbol>
            <path d="M2 21V10l5 3.2V10l5 3.2V3h3.5v10.2H22V21Z" />
          </IsoSymbol>
          <Value>2026-11-30</Value>
        </div>
        <div className="flex min-h-[18px] items-center gap-1.5">
          <IsoSymbol>
            <path d="M8 3h4M8 21h4M12 3v18M12 3h7M5 21h7" />
            <path d="M12 6v12" className="[stroke-width:3]" />
          </IsoSymbol>
          <Mark show={marks} at={0.56}>
            <Value>{data.tempRange}</Value>
          </Mark>
        </div>
        <div className="flex min-h-[18px] items-center gap-1.5">
          <SymbolBox>STERILE&nbsp;&nbsp;EO</SymbolBox>
          <IsoSymbol>
            <circle cx="12" cy="12" r="9" />
            <path d="M9.5 9.2c.4-1.2 1.4-1.9 2.6-1.9 1.5 0 2.6 1 2.6 2.4 0 2.4-5.2 3.6-5.2 6.6h5.4M5.6 18.4 18.4 5.6" />
          </IsoSymbol>
          <IsoSymbol>
            <path d="M5 8.5h14v9H5ZM11 8.5l2 2.5-2 2 2 2.5-1 2M5.3 19.7 18.7 6.3" />
            <circle cx="12" cy="13" r="9.5" />
          </IsoSymbol>
        </div>
        <div className="flex min-h-[18px] items-center gap-1.5">
          <IsoSymbol>
            <path d="M3 5.5c2.5-1 5.5-1 9 1 3.5-2 6.5-2 9-1V19c-2.5-1-5.5-1-9 1-3.5-2-6.5-2-9-1ZM12 6.5V20M16.5 10v5" />
            <circle cx="16.5" cy="7.8" r=".8" className="fill-current" />
          </IsoSymbol>
          <Value>meridia-vascular.com/eifu</Value>
        </div>
        <div className="flex min-h-[18px] items-center gap-1.5">
          <IsoSymbol>
            <path d="M3 12a9 8 0 0 1 18 0ZM12 12v6.5a2 2 0 0 1-4 0M5 3.5v2M8.5 2v2M15.5 2v2M19 3.5v2" />
          </IsoSymbol>
          <IsoSymbol>
            <path d="M2 11 12 4l10 7M12 10.5v1.4M12 20.1v1.4M6.5 16h1.4M16.1 16h1.4M8.2 12.2l1 1M14.8 18.8l1 1M8.2 19.8l1-1M14.8 13.2l1-1" />
            <circle cx="12" cy="16" r="2.6" />
          </IsoSymbol>
          <SymbolBox>MD</SymbolBox>
          <Value className="font-semibold">Rx only</Value>
        </div>
      </div>

      <div className="flex items-center gap-2.5 border-t border-[#17171733] pt-2">
        <svg viewBox="0 0 42 42" className="size-[42px] shrink-0 fill-current">
          <path d={DATA_MATRIX} />
        </svg>
        <div className="flex flex-col items-start gap-px">
          <SymbolBox className="w-[22px]">UDI</SymbolBox>
          <Value>(01) 08714729004218</Value>
          <Mark show={marks} at={0.7} className="flex-col">
            <Value>(17) {data.udiExpiry}</Value>
            <Value>(10) {data.lot}</Value>
          </Mark>
        </div>
      </div>

      <div className="flex flex-col gap-[5px] border-t border-[#17171733] pt-2">
        <div className="flex items-start gap-1.5">
          <svg viewBox="0 0 24 24" className="size-4 shrink-0 fill-current">
            <path d="M2 21V10l5 3.2V10l5 3.2V3h3.5v18ZM15.5 21v-7.8H22V21Z" />
          </svg>
          <div className="flex flex-col">
            <Value className="font-semibold">Meridia Vascular, Inc.</Value>
            <Value>1200 Harbor Way, Irvine, CA 92618, USA</Value>
          </div>
        </div>
        <div className="flex items-start gap-1.5">
          <Mark show={marks} at={0.84} className="shrink-0">
            <SymbolBox className="w-9">{data.rep}</SymbolBox>
          </Mark>
          <div className="flex flex-col">
            <Value className="font-semibold">Meridia Medical GmbH</Value>
            <Value>Kaiserstraße 18, 60311 Frankfurt am Main, Germany</Value>
          </div>
        </div>
      </div>

      <div className="flex justify-between border-t border-[#17171733] pt-1.5 text-[7px] leading-[9px]">
        <span>Contents: 1 catheter · Single sterile barrier</span>
        <span className="font-semibold">{data.rev}</span>
      </div>
    </div>
  );
}

function PdfGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("fill-none stroke-current [stroke-width:1.6]", className)}>
      <path
        d="M19 11c0-.8 0-1.6-.15-1.94-.15-.37-.44-.66-1.02-1.24l-4.74-4.73c-.5-.5-.75-.75-1.06-.9C11.51 2 11.16 2 10.46 2 7.2 2 5.59 2 4.49 2.89 3 4.07 3 5.7 3 9.46V14c0 3.77 0 5.66 1.17 6.83C5.34 22 7.23 22 11 22h8M12 2.5V3c0 2.83 0 4.24.88 5.12C13.76 9 15.17 9 18 9h.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M21 14h-2a1 1 0 0 0-1 1v1.5m0 0V19m0-2.5h2.5M7 19v-2m0 0v-3h1.5a1.5 1.5 0 0 1 0 3H7Zm5.5-3h1.29c.95 0 1.71.75 1.71 1.67v1.66c0 .92-.76 1.67-1.71 1.67H12.5v-5Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function FileCard({ name }: { name: string }) {
  return (
    <div className="flex w-max items-center gap-2 whitespace-nowrap rounded-md border border-border bg-card px-2.5 py-2 shadow-[0_8px_20px_-6px_rgba(23,23,23,0.25)]">
      <PdfGlyph className="size-5 text-destructive" />
      <div className="flex flex-col">
        <span className="font-ui text-[11px] font-medium leading-[14px] text-foreground">
          LBL-0418 · {name}.pdf
        </span>
        <span className="font-ui text-[10px] leading-3 tabular-nums text-muted-foreground">
          2.4 MB
        </span>
      </div>
    </div>
  );
}

function Pointer() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 drop-shadow-[0_2px_3px_rgba(0,0,0,0.25)]">
      <path
        d="M5 3.2v15.6l4.1-3.9 2.6 6 2.6-1.1-2.6-5.9h5.7Z"
        fill="#171717"
        stroke="#FFFFFF"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DropSlot({
  data,
  step,
  marks,
  slotRef,
}: {
  data: Revision;
  step: Step;
  marks?: boolean;
  slotRef: React.Ref<HTMLDivElement>;
}) {
  const dropped = atLeast(step, "uploading");
  const loaded = atLeast(step, "loaded");

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <span className="font-ui text-caption font-medium leading-[14px] text-muted-foreground">
        LBL-0418 · {data.name}.pdf
      </span>
      <div ref={slotRef} className="relative">
        <motion.div
          initial={false}
          animate={
            loaded
              ? { opacity: 1, scale: 1, filter: "blur(0px)" }
              : { opacity: 0, scale: 0.98, filter: "blur(4px)" }
          }
          transition={{ duration: 0.4, ease: EASE_OUT }}
        >
          <LabelArtwork data={data} marks={marks} />
        </motion.div>

        <motion.div
          className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-[2px] border border-dashed bg-card"
          initial={false}
          animate={{
            opacity: loaded ? 0 : 1,
            borderColor: dropped ? "rgba(23,23,23,0.45)" : "rgba(23,23,23,0.14)",
          }}
          transition={{ duration: 0.25, ease: EASE_OUT }}
        >
          <PdfGlyph className="size-6 text-muted-foreground" />
          <span className="font-ui text-label font-medium leading-4 text-muted-foreground">
            {dropped ? "Uploading…" : `Drop ${data.name} proof`}
          </span>
          <div className="h-1 w-28 overflow-hidden rounded-full bg-muted">
            <motion.div
              className="h-full origin-left rounded-full bg-foreground"
              initial={false}
              animate={{ scaleX: dropped ? 1 : 0 }}
              transition={{ duration: dropped ? 0.8 : 0, ease: EASE_OUT }}
            />
          </div>
        </motion.div>
      </div>
    </div>
  );
}

type Point = { x: number; y: number };
type Targets = { slotA: Point; slotB: Point; button: Point; width: number; height: number };

function centerOf(el: HTMLElement | null, root: HTMLElement, scale: number): Point {
  if (!el) return { x: 0, y: 0 };
  const r = el.getBoundingClientRect();
  const o = root.getBoundingClientRect();
  return {
    x: (r.left - o.left + r.width / 2) / scale,
    y: (r.top - o.top + r.height / 2) / scale,
  };
}

function Cursor({
  position,
  visible,
  pressed,
  file,
  duration,
}: {
  position: Point;
  visible: boolean;
  pressed?: boolean;
  file?: string;
  duration: number;
}) {
  return (
    <motion.div
      className="pointer-events-none absolute left-0 top-0 z-20"
      initial={false}
      animate={{ x: position.x, y: position.y, opacity: visible ? 1 : 0 }}
      transition={{
        x: { duration, ease: EASE_IN_OUT },
        y: { duration, ease: EASE_IN_OUT },
        opacity: { duration: 0.2, ease: EASE_OUT },
      }}
    >
      <motion.div
        animate={{ scale: pressed ? 0.85 : 1 }}
        transition={{ duration: 0.12, ease: EASE_OUT }}
      >
        <Pointer />
      </motion.div>
      <AnimatePresence>
        {file && (
          <motion.div
            className="absolute left-4 top-4"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.2, ease: EASE_OUT }}
          >
            <FileCard name={file} />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export function LabelDiffIllustration() {
  const reduceMotion = usePrefersReducedMotion();
  const host = useHost();
  const outerRef = React.useRef<HTMLDivElement>(null);
  const stageRef = React.useRef<HTMLDivElement>(null);
  const slotARef = React.useRef<HTMLDivElement>(null);
  const slotBRef = React.useRef<HTMLDivElement>(null);
  const buttonRef = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(outerRef, { amount: 0.4 });

  const [scale, setScale] = React.useState(1);
  const [stageHeight, setStageHeight] = React.useState<number | null>(null);
  const [targets, setTargets] = React.useState<Targets | null>(null);
  const [animatedStep, setAnimatedStep] = React.useState<Step>("empty");

  const step: Step = reduceMotion ? "done" : animatedStep;
  const playing = !reduceMotion && inView;

  React.useLayoutEffect(() => {
    const outer = outerRef.current;
    const stage = stageRef.current;
    if (!outer || !stage) return;
    const measure = () => {
      const nextScale = Math.min(1, outer.clientWidth / STAGE_WIDTH);
      setScale(nextScale);
      setStageHeight(stage.offsetHeight);
      setTargets({
        slotA: centerOf(slotARef.current, stage, nextScale),
        slotB: centerOf(slotBRef.current, stage, nextScale),
        button: centerOf(buttonRef.current, stage, nextScale),
        width: stage.offsetWidth,
        height: stage.offsetHeight,
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(outer);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  React.useEffect(() => {
    if (!playing) return;
    const current = stepIndex(animatedStep);
    const timer = window.setTimeout(() => {
      setAnimatedStep(STEPS[(current + 1) % STEPS.length].id);
    }, STEPS[current].ms);
    return () => window.clearTimeout(timer);
  }, [animatedStep, playing]);

  const comparing = step === "scanning";
  const done = step === "done";
  const ready = atLeast(step, "loaded");
  const dragging = step === "dragging";

  const cursorA = (): Point => {
    if (!targets) return { x: 0, y: 0 };
    if (step === "empty") return { x: -40, y: targets.height * 0.85 };
    if (step === "dragging" || step === "uploading" || step === "loaded") return targets.slotA;
    if (step === "toCompare" || step === "click") return targets.button;
    return { x: targets.button.x - 48, y: targets.button.y + 36 };
  };

  const cursorB = (): Point => {
    if (!targets) return { x: 0, y: 0 };
    if (step === "empty") return { x: targets.width + 20, y: targets.height * 0.85 };
    return targets.slotB;
  };

  const status = done
    ? `${CHANGE_COUNT} changes found`
    : comparing
      ? "Comparing…"
      : ready
        ? "Ready to compare"
        : atLeast(step, "uploading")
          ? "Uploading…"
          : "Waiting for proofs";

  return (
    <div
      ref={outerRef}
      aria-hidden="true"
      className="pointer-events-none w-full min-w-0 select-none overflow-hidden"
      style={stageHeight ? { height: stageHeight * scale } : undefined}
    >
      <div
        ref={stageRef}
        className="relative flex origin-top-left flex-col overflow-hidden rounded-xl border border-border bg-card shadow-[0_10px_30px_rgba(23,23,23,0.06)]"
        style={{ width: STAGE_WIDTH, transform: `scale(${scale})` }}
      >
        <div className="flex items-center gap-3 border-b border-separator bg-subtle px-3 py-1.5">
          <div className="flex shrink-0 gap-1.5">
            {[0, 1, 2].map((dot) => (
              <span key={dot} className="size-2 rounded-full bg-stroke-strong" />
            ))}
          </div>
          <div className="flex min-w-0 grow justify-center">
            <span className="flex min-w-0 items-center gap-1.5 rounded-sm border border-separator bg-card px-3 py-0.5">
              <svg viewBox="0 0 24 24" className="size-[11px] shrink-0 fill-none stroke-muted-foreground [stroke-width:2]">
                <path d="M16.5 9V6.5a4.5 4.5 0 0 0-9 0V9M5 9h14v12H5Z" strokeLinejoin="round" />
              </svg>
              <span className="truncate font-ui text-caption leading-[14px] text-muted-foreground">
                {host}/resources/tools/label-diff
              </span>
            </span>
          </div>
          <span className="w-[36px] shrink-0" />
        </div>

        <div className="flex items-center justify-between gap-3 border-b border-separator px-4 py-2">
          <div className="flex items-center gap-2 font-ui text-label font-medium leading-4">
            <span className="relative flex size-3 items-center justify-center">
              <motion.span
                className="absolute size-3 rounded-full border-[1.5px] border-foreground/15 border-t-foreground"
                initial={false}
                animate={{ opacity: comparing ? 1 : 0, rotate: comparing ? 360 : 0 }}
                transition={{
                  opacity: { duration: 0.2, ease: EASE_OUT },
                  rotate: comparing
                    ? { duration: 0.8, ease: "linear", repeat: Infinity }
                    : { duration: 0 },
                }}
              />
              <motion.span
                className="size-1.5 rounded-full bg-destructive"
                initial={false}
                animate={{ opacity: done ? 1 : 0, scale: done ? 1 : 0.5 }}
                transition={{ duration: 0.2, ease: EASE_OUT }}
              />
            </span>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={status}
                className={done ? "text-foreground" : "text-muted-foreground"}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2, ease: EASE_OUT }}
              >
                {status}
              </motion.span>
            </AnimatePresence>
          </div>

          <motion.span
            ref={buttonRef}
            className="inline-flex h-7 items-center gap-1.5 rounded-md bg-foreground px-3 font-ui text-label font-medium leading-4 text-background"
            initial={false}
            animate={{ opacity: ready ? 1 : 0.35, scale: step === "click" ? 0.95 : 1 }}
            transition={{ duration: 0.16, ease: EASE_OUT }}
          >
            <Icon icon={GitCompareIcon} size={14} strokeWidth={1.8} />
            Compare
          </motion.span>
        </div>

        <div className="relative grid grid-cols-2 gap-3 overflow-hidden bg-muted p-4">
          <DropSlot data={REV_A} step={step} slotRef={slotARef} />
          <DropSlot data={REV_B} step={step} marks={comparing || done} slotRef={slotBRef} />

          <AnimatePresence>
            {comparing && (
              <motion.div
                key="scan"
                className="pointer-events-none absolute inset-0"
                initial={{ y: "-100%", opacity: 1 }}
                animate={{ y: "0%" }}
                exit={{ opacity: 0, transition: { duration: 0.3, ease: EASE_OUT } }}
                transition={{ duration: SCAN_SECONDS, ease: "linear" }}
              >
                <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-foreground/[0.07]" />
                <div className="absolute inset-x-0 bottom-0 h-0.5 bg-foreground/80 shadow-[0_0_14px_3px_rgba(23,23,23,0.22)]" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {!reduceMotion && targets && (
          <>
            <Cursor
              position={cursorA()}
              visible={step !== "empty" && step !== "done"}
              pressed={step === "click"}
              file={dragging ? REV_A.name : undefined}
              duration={step === "empty" ? 0 : 0.8}
            />
            <Cursor
              position={cursorB()}
              visible={dragging || step === "uploading"}
              file={dragging ? REV_B.name : undefined}
              duration={step === "empty" ? 0 : 1.1}
            />
          </>
        )}
      </div>
    </div>
  );
}
