"use client";

import * as React from "react";
import { GitCompareIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { cn } from "@uprevit/ui/lib/utils";
import { ScaledCanvas } from "@/features/marketing/landing-page/ScaledCanvas";

const LEFT_CONNECTORS = [
  "M 354 162 C 370 162 370 182 386 182",
  "M 354 216 C 370 216 370 196 386 196",
] as const;

const RIGHT_CONNECTORS = [
  { d: "M 434 182 C 450 182 450 162 466 162", className: "stroke-destructive/50" },
  { d: "M 434 196 C 450 196 450 216 466 216", className: "stroke-teal/55" },
] as const;

const PORTS = [
  [354, 162, 1],
  [354, 216, 1],
  [466, 162, 0],
  [466, 216, 0],
] as const;

const DATA_MATRIX =
  "M0 0h3v3h-3ZM6 0h3v3h-3ZM12 0h3v3h-3ZM18 0h3v3h-3ZM24 0h3v3h-3ZM0 3h3v3h-3ZM9 3h3v3h-3ZM15 3h3v3h-3ZM21 3h3v3h-3ZM24 3h3v3h-3ZM0 6h3v3h-3ZM6 6h3v3h-3ZM12 6h3v3h-3ZM18 6h3v3h-3ZM0 9h3v3h-3ZM3 9h3v3h-3ZM9 9h3v3h-3ZM15 9h3v3h-3ZM24 9h3v3h-3ZM0 12h3v3h-3ZM12 12h3v3h-3ZM18 12h3v3h-3ZM21 12h3v3h-3ZM0 15h3v3h-3ZM6 15h3v3h-3ZM9 15h3v3h-3ZM15 15h3v3h-3ZM24 15h3v3h-3ZM0 18h3v3h-3ZM3 18h3v3h-3ZM12 18h3v3h-3ZM18 18h3v3h-3ZM21 18h3v3h-3ZM0 21h3v3h-3ZM9 21h3v3h-3ZM15 21h3v3h-3ZM24 21h3v3h-3ZM0 24h27v3H0Z";

function SymbolTag({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex h-[18px] items-center rounded-[4px] border border-separator bg-file-frame px-[5px] font-ui text-[9px] font-semibold tracking-[0.03em] text-muted-foreground dark:border-edge-2 dark:bg-surface-3">
      {children}
    </span>
  );
}

function LabelCard({
  variant,
  className,
}: {
  variant: "approved" | "proposed";
  className?: string;
}) {
  const isProposed = variant === "proposed";

  return (
    <div
      className={cn(
        "absolute top-[40px] flex h-[300px] w-[306px] rounded-[18px] border border-separator bg-file-frame p-[5px] shadow-[0_12px_28px_-12px_rgba(0,0,0,0.10)] dark:border-edge-2 dark:bg-surface-3 dark:shadow-[0_12px_28px_-12px_rgba(0,0,0,0.45)]",
        className,
      )}
    >
      <div className="flex flex-1 flex-col justify-between rounded-[13px] border border-separator bg-file-sheet p-[16px] shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:border-edge-2 dark:bg-surface-2 dark:shadow-none">
        <div className="flex items-center justify-between">
          <span
            className={cn(
              "inline-flex h-[22px] items-center gap-1.5 rounded-full border px-[8px] font-ui text-[10.5px] font-medium leading-4",
              isProposed
                ? "border-primary/25 bg-primary-soft text-primary-text"
                : "border-separator bg-file-frame text-muted-foreground dark:border-edge-2 dark:bg-surface-3",
            )}
          >
            <span
              className={cn(
                "size-[5px] rounded-full",
                isProposed ? "bg-primary" : "bg-stage-released",
              )}
            />
            {isProposed ? "Proposed · v2" : "Approved · v1"}
          </span>
          <span className="font-ui text-[10.5px] font-medium leading-4 tracking-[0.02em] text-muted-foreground tabular-nums">
            REF GLV-2040
          </span>
        </div>

        <div className="flex flex-col gap-[2px]">
          <span className="font-sans text-[14.5px] font-semibold leading-[18px] tracking-[-0.015em] text-foreground">
            Nitrile Exam Gloves
          </span>
          <span className="font-ui text-[10.5px] leading-[14px] text-muted-foreground">
            Powder-free · Non-sterile · Size M
          </span>
        </div>

        <div className="flex flex-col gap-[8px]">
          <div
            className={cn(
              "flex h-[46px] items-center justify-between rounded-[10px] border px-[11px]",
              isProposed
                ? "border-destructive/35 bg-diff-removed-soft"
                : "border-separator/80 bg-file-frame/80 dark:border-edge-2 dark:bg-surface-3/80",
            )}
          >
            <div className="flex flex-col">
              <span className="font-ui text-[9.5px] leading-[13px] text-muted-foreground">
                Pack count
              </span>
              <span
                className={cn(
                  "font-ui text-[12.5px] font-semibold leading-[16px] tabular-nums",
                  isProposed ? "text-diff-removed" : "text-foreground",
                )}
              >
                {isProposed ? "50 gloves" : "100 gloves"}
              </span>
            </div>
            {isProposed ? (
              <span className="rounded-[6px] border border-destructive/25 bg-file-sheet px-[6px] py-[2px] font-ui text-[9.5px] font-medium leading-[13px] text-diff-removed dark:bg-surface-2">
                Unexpected
              </span>
            ) : (
              <span className="h-[5px] w-[42px] rounded-full bg-file-line" />
            )}
          </div>

          <div
            className={cn(
              "flex h-[46px] items-center justify-between rounded-[10px] border px-[11px]",
              isProposed
                ? "border-teal/35 bg-teal-soft"
                : "border-separator/80 bg-file-frame/80 dark:border-edge-2 dark:bg-surface-3/80",
            )}
          >
            <div className="flex min-w-0 flex-col">
              <span className="font-ui text-[9.5px] leading-[13px] text-muted-foreground">
                Manufacturer
              </span>
              <span
                className={cn(
                  "truncate font-ui text-[11.5px] font-medium leading-[16px]",
                  isProposed ? "text-teal" : "text-foreground",
                )}
              >
                {isProposed ? "820 Cedar Blvd, Austin" : "410 Oak Ave, Austin"}
              </span>
            </div>
            {isProposed ? (
              <span className="shrink-0 rounded-[6px] border border-teal/25 bg-file-sheet px-[6px] py-[2px] font-ui text-[9.5px] font-medium leading-[13px] text-teal dark:bg-surface-2">
                Requested
              </span>
            ) : (
              <span className="h-[5px] w-[36px] shrink-0 rounded-full bg-file-line" />
            )}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-separator pt-[10px] dark:border-edge-2">
          <div className="flex items-center gap-[8px]">
            <svg
              viewBox="0 0 27 27"
              className="size-[26px] shrink-0 fill-foreground/75"
              aria-hidden="true"
            >
              <path d={DATA_MATRIX} />
            </svg>
            <div className="flex flex-col">
              <span className="font-ui text-[9px] font-medium leading-[12px] text-muted-foreground">
                UDI (01) 08714729002040
              </span>
              <span className="font-ui text-[9px] leading-[12px] text-muted-foreground/80 tabular-nums">
                LOT 26K108 · EXP 2029-12
              </span>
            </div>
          </div>
          <div className="flex items-center gap-[4px]">
            <SymbolTag>MD</SymbolTag>
            <SymbolTag>CE</SymbolTag>
          </div>
        </div>
      </div>
    </div>
  );
}

export function LabelComparisonCover() {
  return (
    <div
      role="img"
      aria-label="Side-by-side comparison of an approved v1 medical glove label and a proposed v2 label, flagging both the requested manufacturer address update and an unexpected pack count change from 100 gloves to 50 gloves."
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
          {LEFT_CONNECTORS.map((d) => (
            <path
              key={d}
              d={d}
              stroke="currentColor"
              strokeOpacity={0.22}
              strokeWidth={1.25}
              strokeLinecap="round"
              strokeDasharray="3 4"
            />
          ))}
          {RIGHT_CONNECTORS.map(({ d, className }) => (
            <path
              key={d}
              d={d}
              strokeWidth={1.35}
              strokeLinecap="round"
              strokeDasharray="3 4"
              className={className}
            />
          ))}
        </svg>

        <LabelCard variant="approved" className="left-[48px]" />

        <div className="absolute left-[386px] top-[165px] flex size-[48px] items-center justify-center rounded-[14px] border border-separator bg-file-frame p-[4px] shadow-[0_8px_20px_-8px_rgba(0,0,0,0.12)] dark:border-edge-2 dark:bg-surface-3 dark:shadow-[0_8px_20px_-8px_rgba(0,0,0,0.5)]">
          <div className="flex size-full items-center justify-center rounded-[10px] border border-separator bg-file-sheet text-foreground dark:border-edge-2 dark:bg-surface-2">
            <Icon icon={GitCompareIcon} size={18} strokeWidth={1.8} />
          </div>
        </div>

        <div className="absolute left-[410px] top-[222px] -translate-x-1/2">
          <span className="inline-flex items-center gap-[5px] whitespace-nowrap rounded-full border border-separator bg-file-sheet px-[9px] py-[3px] font-ui text-[10px] font-medium leading-[14px] text-foreground shadow-[0_2px_6px_rgba(0,0,0,0.06)] dark:border-edge-2 dark:bg-surface-2">
            <span className="flex items-center gap-[3px]">
              <span className="size-[5px] rounded-full bg-destructive" />
              <span className="size-[5px] rounded-full bg-teal" />
            </span>
            2 diffs
          </span>
        </div>

        <LabelCard variant="proposed" className="left-[466px]" />

        <svg
          width="820"
          height="380"
          viewBox="0 0 820 380"
          className="pointer-events-none absolute inset-0 text-foreground"
          fill="none"
        >
          {PORTS.map(([x, y, right]) => (
            <path
              key={`${x}-${y}`}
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
