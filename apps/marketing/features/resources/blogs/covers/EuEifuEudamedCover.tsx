"use client";

import * as React from "react";
import { cn } from "@uprevit/ui/lib/utils";
import { ScaledCanvas } from "@/features/marketing/landing-page/ScaledCanvas";

const FAN_ANGLES = [-28, -14] as const;
const PAPER_LINES = ["w-[89%]", "w-[70%]", "w-[88%]", "w-[67%]", "w-[87%]", "w-[78%]"];
const CONNECTORS = ["M 174 236 L 276 236", "M 370 236 C 413 236 413 311 456 311"];
const PORTS = [
  [174, 236, 1],
  [276, 236, 0],
  [370, 236, 1],
  [456, 311, 0],
] as const;

function FileSheet({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex rounded-[12px] rounded-tr-[20px] border border-separator bg-file-frame p-[4px] shadow-[0_1px_2px_rgba(0,0,0,0.05)] dark:border-edge-2",
        className,
      )}
    >
      <div className="flex h-[116px] w-[84px] flex-col gap-[5px] rounded-[9px] rounded-tr-[16px] bg-file-sheet px-[14px] py-[15px] shadow-[0_1px_3px_rgba(0,0,0,0.1),0_1px_2px_-1px_rgba(0,0,0,0.1)] dark:bg-surface-2">
        {children}
      </div>
    </div>
  );
}

function FileBadge({ className, label }: { className: string; label: string }) {
  return (
    <span
      className={cn(
        "absolute whitespace-nowrap rounded-[10px] border px-[8px] py-[3px] font-ui text-[13px] font-medium leading-[18px] text-white shadow-[0_1px_3px_rgba(0,0,0,0.1),0_1px_2px_-1px_rgba(0,0,0,0.1)] dark:text-surface-0",
        className,
      )}
    >
      {label}
    </span>
  );
}

function PaperStack() {
  return (
    <div className="absolute left-[80px] top-[170px]">
      {FAN_ANGLES.map((angle) => (
        <div
          key={angle}
          className="absolute inset-0 origin-[50%_90%] opacity-80"
          style={{ rotate: `${angle}deg` }}
        >
          <FileSheet />
        </div>
      ))}
      <FileSheet className="relative">
        <span className="h-[7px] w-[66%] shrink-0 rounded-full bg-foreground/20" />
        {PAPER_LINES.map((width, index) => (
          <span key={index} className={cn("h-[5px] shrink-0 rounded-full bg-file-line", width)} />
        ))}
      </FileSheet>
      <FileBadge
        label="Paper IFU"
        className="-bottom-[14px] left-1/2 -translate-x-1/2 border-info-strong/20 bg-chart-1"
      />
    </div>
  );
}

function ElectronicIfu() {
  return (
    <div className="absolute left-[276px] top-[170px]">
      <FileSheet className="relative">
        <span className="flex gap-[5px]">
          <span className="h-[5px] w-[20%] rounded-full bg-diff-updated/60" />
          <span className="h-[5px] w-[25%] rounded-full bg-file-line" />
          <span className="h-[5px] w-[17%] rounded-full bg-file-line" />
        </span>
        <span className="flex gap-[5px] pl-[10px]">
          <span className="h-[5px] w-[20%] rounded-full bg-diff-updated/45" />
          <span className="h-[5px] w-[34%] rounded-full bg-file-line" />
        </span>
        <span className="my-[2px] h-px shrink-0 bg-file-line" />
        {[0, 1, 2, 3, 4, 5].map((row) => (
          <span key={row} className="flex gap-[3px]">
            {[0, 1, 2].map((col) => (
              <span key={col} className="h-[5px] flex-1 rounded-[2px] bg-file-line" />
            ))}
          </span>
        ))}
      </FileSheet>
      <FileBadge label="eIFU" className="-left-[10px] bottom-[18px] border-diff-updated/20 bg-diff-updated" />
    </div>
  );
}

function EudamedBrowser() {
  return (
    <div className="absolute left-[456px] top-[70px] w-[340px] rounded-[20px] border border-separator bg-file-frame px-[7px] pb-[7px] shadow-[0_12px_28px_-12px_rgba(0,0,0,0.12)] [mask-image:linear-gradient(#000_80%,transparent)] dark:border-edge-2 dark:shadow-[0_12px_28px_-12px_rgba(0,0,0,0.5)]">
      <div className="flex items-center gap-[10px] p-[7px]">
        <div className="flex gap-[6px]">
          <span className="size-[9px] rounded-full bg-chart-7" />
          <span className="size-[9px] rounded-full bg-chart-3" />
          <span className="size-[9px] rounded-full bg-success" />
        </div>
        <div className="flex h-[24px] min-w-0 flex-1 items-center rounded-full bg-file-sheet px-[10px] font-ui text-[11px] leading-4 text-muted-foreground dark:bg-surface-2">
          ec.europa.eu/tools/eudamed
        </div>
      </div>
      <div className="flex h-[270px] flex-col gap-[12px] rounded-[15px] border border-separator bg-file-sheet p-[16px] shadow-[0_1px_3px_rgba(0,0,0,0.06)] dark:border-edge-2 dark:bg-surface-2">
        <div className="flex items-center justify-between">
          <span className="font-ui text-[12px] font-semibold leading-4 tracking-[0.04em] text-foreground">
            EUDAMED
          </span>
          <div className="flex gap-[8px]">
            {[0, 1, 2].map((item) => (
              <span key={item} className="h-[5px] w-[18px] rounded-full bg-file-line" />
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-[6px] pt-[4px]">
          <span className="font-ui text-[15px] font-medium leading-5 text-foreground">
            Device record
          </span>
          <span className="h-[5px] w-[46%] rounded-full bg-file-line" />
        </div>
        {["UDI-DI", "Device name"].map((label) => (
          <div key={label} className="flex items-center justify-between rounded-[10px] bg-file-frame px-[12px] py-[9px] dark:bg-surface-3">
            <span className="font-ui text-[11px] leading-4 text-muted-foreground">{label}</span>
            <span className="h-[5px] w-[42%] rounded-full bg-file-line" />
          </div>
        ))}
        <div className="flex items-center justify-between rounded-[10px] border border-diff-updated/30 bg-diff-updated-soft px-[12px] py-[8px]">
          <span className="font-ui text-[11px] font-medium leading-4 text-foreground">eIFU URL</span>
          <span className="font-ui text-[12px] font-medium leading-4 text-diff-updated">ifu.example.com/device</span>
        </div>
        <div className="flex items-center justify-between rounded-[10px] bg-file-frame px-[12px] py-[9px] dark:bg-surface-3">
          <span className="h-[5px] w-[24%] rounded-full bg-file-line" />
          <span className="h-[5px] w-[36%] rounded-full bg-file-line" />
        </div>
      </div>
    </div>
  );
}

export function EuEifuEudamedCover() {
  return (
    <div
      role="img"
      aria-label="A paper IFU is converted to an eIFU, then its URL is added to the device record in EUDAMED."
      className="flex size-full items-center justify-center"
    >
      <ScaledCanvas width={820} height={380} className="w-full">
        <svg
          width="820"
          height="380"
          viewBox="0 0 820 380"
          className="pointer-events-none absolute inset-0 text-foreground"
          fill="none"
        >
          {CONNECTORS.map((d) => (
            <path
              key={d}
              d={d}
              stroke="currentColor"
              strokeOpacity={0.22}
              strokeWidth={1.2}
              strokeLinecap="round"
              strokeDasharray="3 4"
            />
          ))}
        </svg>
        <PaperStack />
        <ElectronicIfu />
        <EudamedBrowser />
        <svg
          width="820"
          height="380"
          viewBox="0 0 820 380"
          className="pointer-events-none absolute inset-0 text-foreground"
          fill="none"
        >
          {PORTS.map(([x, y, right]) => (
            <path
              key={x}
              d={`M${x} ${y - 3.25}A3.25 3.25 0 0 ${right} ${x} ${y + 3.25}`}
              strokeWidth="1.2"
              className="fill-card stroke-foreground/35 dark:fill-surface-2"
            />
          ))}
        </svg>
      </ScaledCanvas>
    </div>
  );
}
