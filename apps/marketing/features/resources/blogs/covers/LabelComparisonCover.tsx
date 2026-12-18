"use client";

import * as React from "react";
import { GitCompareIcon, Search01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { ScaledCanvas } from "@/features/marketing/landing-page/ScaledCanvas";

const DATA_MATRIX =
  "M0 0h3v3h-3ZM6 0h3v3h-3ZM12 0h3v3h-3ZM18 0h3v3h-3ZM0 3h3v3h-3ZM9 3h3v3h-3ZM15 3h3v3h-3ZM18 3h3v3h-3ZM0 6h3v3h-3ZM6 6h3v3h-3ZM12 6h3v3h-3ZM0 9h3v3h-3ZM3 9h3v3h-3ZM9 9h3v3h-3ZM15 9h3v3h-3ZM0 12h3v3h-3ZM12 12h3v3h-3ZM18 12h3v3h-3ZM0 15h3v3h-3ZM6 15h3v3h-3ZM9 15h3v3h-3ZM15 15h3v3h-3ZM0 18h21v3H0Z";

const CONNECTOR_LINES = [
  "M 360 190 L 390 190",
  "M 430 190 L 460 190",
] as const;

const PANEL_PORTS = [
  [360, 190],
  [460, 190],
] as const;

const HUB_PORTS = [
  [390, 190],
  [430, 190],
] as const;

function MiniLabel({
  version,
  count,
  address,
  focusedAddress,
}: {
  version: string;
  count: string;
  address: string;
  focusedAddress?: boolean;
}) {
  return (
    <div className="flex flex-1 flex-col justify-between rounded-[10px] border border-separator bg-file-frame/75 p-[9px] dark:border-edge-2 dark:bg-surface-3/70">
      <div className="flex items-center justify-between border-b border-separator pb-[6px] dark:border-edge-2">
        <span className="font-ui text-[9px] font-semibold leading-3 text-muted-foreground">
          {version}
        </span>
        <span className="font-ui text-[8px] leading-3 text-muted-foreground/80 tabular-nums">
          REF GLV-2040
        </span>
      </div>

      <div className="flex flex-col gap-[6px] py-[8px]">
        <div className="flex flex-col gap-[1px]">
          <span className="font-sans text-[11px] font-semibold leading-[14px] text-foreground">
            Nitrile Gloves
          </span>
          <span className="font-ui text-[8.5px] leading-[11px] text-muted-foreground">
            Size M · Non-sterile
          </span>
        </div>

        <div className="flex flex-col gap-[4px]">
          <div className="flex items-center justify-between rounded-[6px] bg-file-sheet px-[6px] py-[5px] dark:bg-surface-2">
            <span className="font-ui text-[8px] leading-3 text-muted-foreground">
              Count
            </span>
            <span className="font-ui text-[9px] font-medium leading-3 text-foreground/85 tabular-nums">
              {count}
            </span>
          </div>

          <div
            className={
              focusedAddress
                ? "flex items-center justify-between rounded-[6px] border border-foreground/20 bg-file-sheet px-[6px] py-[5px] shadow-[0_2px_8px_rgba(0,0,0,0.06)] dark:border-edge-4 dark:bg-surface-2"
                : "flex items-center justify-between rounded-[6px] bg-file-sheet px-[6px] py-[5px] dark:bg-surface-2"
            }
          >
            <span className="font-ui text-[8px] leading-3 text-muted-foreground">
              Addr
            </span>
            <span className="truncate font-ui text-[8.5px] font-medium leading-3 text-foreground/85">
              {address}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-separator pt-[6px] dark:border-edge-2">
        <span className="h-[4px] w-[40px] rounded-full bg-file-line" />
        <span className="font-ui text-[8px] font-medium leading-3 text-muted-foreground/80">
          MD · CE
        </span>
      </div>
    </div>
  );
}

function ManualPanel() {
  return (
    <div className="absolute left-[24px] top-[30px] flex h-[320px] w-[336px] rounded-[18px] border border-separator bg-file-frame p-[5px] shadow-[0_12px_28px_-12px_rgba(0,0,0,0.08)] dark:border-edge-2 dark:bg-surface-3 dark:shadow-[0_12px_28px_-12px_rgba(0,0,0,0.45)]">
      <div className="relative flex flex-1 flex-col justify-between overflow-hidden rounded-[13px] border border-separator bg-file-sheet p-[14px] dark:border-edge-2 dark:bg-surface-2">
        <div className="flex items-center justify-between">
          <span className="inline-flex h-[24px] items-center gap-[6px] rounded-full border border-separator bg-file-frame px-[9px] font-ui text-[11px] font-medium leading-4 text-foreground dark:border-edge-2 dark:bg-surface-3">
            <Icon
              icon={Search01Icon}
              size={12}
              strokeWidth={1.9}
              className="text-muted-foreground"
            />
            Manual
          </span>
          <span className="font-ui text-[10.5px] leading-4 text-muted-foreground">
            Checked by eye
          </span>
        </div>

        <div className="relative flex gap-[8px]">
          <MiniLabel
            version="Approved v1"
            count="100 gloves"
            address="410 Oak Ave"
          />
          <MiniLabel
            version="Proposed v2"
            count="50 gloves"
            address="820 Cedar"
            focusedAddress
          />

          <div className="pointer-events-none absolute -bottom-[10px] right-[8px] flex items-center gap-[5px] rounded-full border border-foreground/15 bg-file-sheet px-[8px] py-[4px] shadow-[0_6px_14px_-4px_rgba(0,0,0,0.18)] dark:border-edge-4 dark:bg-surface-3">
            <Icon
              icon={Search01Icon}
              size={11}
              strokeWidth={2}
              className="text-foreground"
            />
            <span className="font-ui text-[9.5px] font-medium leading-3 text-foreground">
              Address OK
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-separator pt-[10px] dark:border-edge-2">
          <span className="font-ui text-[10.5px] leading-4 text-muted-foreground">
            Field-by-field pass
          </span>
          <span className="inline-flex h-[22px] items-center gap-[5px] rounded-full border border-separator bg-file-frame px-[8px] font-ui text-[10px] font-medium leading-4 text-muted-foreground dark:border-edge-2 dark:bg-surface-3">
            <span className="size-[5px] rounded-full bg-warning" />
            Count easy to miss
          </span>
        </div>
      </div>
    </div>
  );
}

function AutomaticPanel() {
  return (
    <div className="absolute left-[460px] top-[30px] flex h-[320px] w-[336px] rounded-[18px] border border-separator bg-file-frame p-[5px] shadow-[0_12px_28px_-12px_rgba(0,0,0,0.08)] dark:border-edge-2 dark:bg-surface-3 dark:shadow-[0_12px_28px_-12px_rgba(0,0,0,0.45)]">
      <div className="relative flex flex-1 flex-col justify-between overflow-hidden rounded-[13px] border border-separator bg-file-sheet p-[14px] dark:border-edge-2 dark:bg-surface-2">
        <div className="flex items-center justify-between">
          <span className="inline-flex h-[24px] items-center gap-[6px] rounded-full border border-separator bg-file-frame px-[9px] font-ui text-[11px] font-medium leading-4 text-foreground dark:border-edge-2 dark:bg-surface-3">
            <Icon
              icon={GitCompareIcon}
              size={12}
              strokeWidth={1.9}
              className="text-primary-text"
            />
            Automatic
          </span>
          <span className="inline-flex items-center gap-[5px] rounded-full border border-separator bg-file-frame px-[8px] py-[2px] font-ui text-[10px] font-medium leading-4 text-muted-foreground dark:border-edge-2 dark:bg-surface-3">
            <span className="flex items-center gap-[3px]">
              <span className="size-[5px] rounded-full bg-destructive" />
              <span className="size-[5px] rounded-full bg-teal" />
            </span>
            2 diffs flagged
          </span>
        </div>

        <div className="flex flex-col gap-[7px] rounded-[11px] border border-separator bg-file-frame/65 p-[9px] dark:border-edge-2 dark:bg-surface-3/65">
          <div className="flex items-center justify-between px-[2px]">
            <span className="font-sans text-[11px] font-semibold leading-4 text-foreground">
              Nitrile Gloves · v1 → v2
            </span>
            <span className="font-ui text-[9px] leading-3 text-muted-foreground tabular-nums">
              REF GLV-2040
            </span>
          </div>

          <div className="flex items-center justify-between rounded-[8px] border border-separator border-l-2 border-l-destructive bg-file-sheet px-[10px] py-[8px] dark:border-edge-2 dark:border-l-destructive dark:bg-surface-2">
            <div className="flex flex-col gap-[2px]">
              <span className="font-ui text-[9px] leading-3 text-muted-foreground">
                Pack count
              </span>
              <div className="flex items-center gap-[5px] font-ui text-[10.5px] leading-4 tabular-nums">
                <span className="text-muted-foreground line-through">100</span>
                <span className="text-muted-foreground">→</span>
                <span className="rounded-[4px] bg-diff-removed-soft px-[5px] py-px font-semibold text-diff-removed">
                  50 gloves
                </span>
              </div>
            </div>
            <span className="inline-flex items-center gap-[4px] rounded-[6px] border border-separator bg-file-frame px-[6px] py-[2px] font-ui text-[9.5px] font-medium leading-[13px] text-foreground dark:border-edge-2 dark:bg-surface-3">
              <span className="size-[4.5px] rounded-full bg-destructive" />
              Unexpected
            </span>
          </div>

          <div className="flex items-center justify-between rounded-[8px] border border-separator border-l-2 border-l-teal bg-file-sheet px-[10px] py-[8px] dark:border-edge-2 dark:border-l-teal dark:bg-surface-2">
            <div className="flex flex-col gap-[2px]">
              <span className="font-ui text-[9px] leading-3 text-muted-foreground">
                Manufacturer
              </span>
              <div className="flex items-center gap-[5px] font-ui text-[10px] leading-4">
                <span className="text-muted-foreground line-through">
                  410 Oak
                </span>
                <span className="text-muted-foreground">→</span>
                <span className="rounded-[4px] bg-teal-soft px-[5px] py-px font-semibold text-teal">
                  820 Cedar Blvd
                </span>
              </div>
            </div>
            <span className="inline-flex items-center gap-[4px] rounded-[6px] border border-separator bg-file-frame px-[6px] py-[2px] font-ui text-[9.5px] font-medium leading-[13px] text-foreground dark:border-edge-2 dark:bg-surface-3">
              <span className="size-[4.5px] rounded-full bg-teal" />
              Requested
            </span>
          </div>

          <div className="flex items-center justify-between rounded-[8px] border border-separator/80 bg-file-sheet/80 px-[10px] py-[6px] dark:border-edge-2 dark:bg-surface-2/80">
            <div className="flex items-center gap-[7px]">
              <svg
                viewBox="0 0 21 21"
                className="size-[17px] shrink-0 fill-foreground/70"
                aria-hidden="true"
              >
                <path d={DATA_MATRIX} />
              </svg>
              <span className="font-ui text-[10px] leading-[14px] text-muted-foreground">
                UDI, LOT &amp; symbols
              </span>
            </div>
            <span className="font-ui text-[9.5px] font-medium leading-[13px] text-muted-foreground">
              Unchanged
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-separator pt-[10px] dark:border-edge-2">
          <span className="font-ui text-[10.5px] leading-4 text-muted-foreground">
            Full label scanned
          </span>
          <span className="inline-flex h-[22px] items-center gap-[5px] rounded-full border border-separator bg-file-frame px-[8px] font-ui text-[10px] font-medium leading-4 text-foreground dark:border-edge-2 dark:bg-surface-3">
            <span className="size-[5px] rounded-full bg-teal" />
            Ready for review
          </span>
        </div>
      </div>
    </div>
  );
}

export function LabelComparisonCover() {
  return (
    <div
      role="img"
      aria-label="Comparison of manual versus automatic medical device label review: manual checking by eye focuses on the requested address update while an unexpected pack count change from 100 to 50 gloves is easy to miss; automatic comparison scans the full label and flags both the unexpected count change and the requested address update."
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
          {CONNECTOR_LINES.map((d) => (
            <path
              key={d}
              d={d}
              stroke="currentColor"
              strokeOpacity={0.28}
              strokeWidth={1.3}
              strokeLinecap="round"
              strokeDasharray="2.5 3.5"
            />
          ))}
        </svg>

        <ManualPanel />

        <div className="absolute left-[390px] top-[170px] flex size-[40px] items-center justify-center rounded-full border border-separator bg-file-frame p-[3px] shadow-[0_6px_16px_-6px_rgba(0,0,0,0.12)] dark:border-edge-2 dark:bg-surface-3 dark:shadow-[0_6px_16px_-6px_rgba(0,0,0,0.45)]">
          <div className="flex size-full items-center justify-center rounded-full border border-separator bg-file-sheet text-foreground dark:border-edge-2 dark:bg-surface-2">
            <svg
              width="20"
              height="12"
              viewBox="0 0 20 12"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M1.5 2L4.7 10L7.9 2"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M11.6 1.5L8.9 10.5"
                stroke="currentColor"
                strokeOpacity="0.35"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              <path
                d="M18.2 3.4C17.8 2.4 16.9 2 15.8 2C14.4 2 13.5 2.7 13.5 3.8C13.5 5 14.5 5.4 15.9 5.8C17.4 6.2 18.4 6.7 18.4 8C18.4 9.3 17.3 10.1 15.8 10.1C14.5 10.1 13.6 9.6 13.1 8.6"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        <AutomaticPanel />

        <svg
          width="820"
          height="380"
          viewBox="0 0 820 380"
          className="pointer-events-none absolute inset-0 text-foreground"
          fill="none"
        >
          {PANEL_PORTS.map(([cx, cy]) => (
            <circle
              key={`panel-${cx}`}
              cx={cx}
              cy={cy}
              r={3.25}
              strokeWidth="1.2"
              className="fill-card stroke-foreground/40 dark:fill-surface-2"
            />
          ))}
          {HUB_PORTS.map(([cx, cy]) => (
            <circle
              key={`hub-${cx}`}
              cx={cx}
              cy={cy}
              r={2.5}
              strokeWidth="1.2"
              className="fill-card stroke-foreground/40 dark:fill-surface-2"
            />
          ))}
        </svg>
      </ScaledCanvas>
    </div>
  );
}
