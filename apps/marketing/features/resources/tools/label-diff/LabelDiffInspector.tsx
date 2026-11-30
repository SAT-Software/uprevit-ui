"use client";

import * as React from "react";
import {
  AlertCircleIcon,
  Target02Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { ScrollArea } from "@uprevit/ui/components/ui/scroll-area";
import { Tabs, TabsList, TabsTrigger } from "@uprevit/ui/components/ui/tabs";
import { cn } from "@uprevit/ui/lib/utils";
import { StatusBadge } from "@/features/marketing/landing-page/StatusBadge";
import { computeTextDiff, formatOffset } from "./diff-engine";
import type { DiffResult, LoadedProof } from "./types";

export interface LabelDiffInspectorProps {
  proofA: LoadedProof | null;
  proofB: LoadedProof | null;
  diff: DiffResult | null;
  comparing: boolean;
  selectedRegionId: number | null;
  onSelectRegion: (regionId: number) => void;
}

export function LabelDiffInspector({
  proofA,
  proofB,
  diff,
  comparing,
  selectedRegionId,
  onSelectRegion,
}: LabelDiffInspectorProps) {
  const [activeTab, setActiveTab] = React.useState<"visual" | "text">("visual");

  const bothHaveText = Boolean(
    proofA?.hasSelectableText && proofB?.hasSelectableText,
  );

  const textDiff = React.useMemo(() => {
    if (!bothHaveText || !proofA || !proofB) {
      return null;
    }
    return computeTextDiff(proofA.textContent, proofB.textContent);
  }, [bothHaveText, proofA, proofB]);

  const regionCount = diff?.totalRegions ?? 0;
  const isIdentical = Boolean(diff && diff.mismatchedPixels === 0);
  const hasMinorChangesOnly = Boolean(
    diff && diff.mismatchedPixels > 0 && diff.regions.length === 0,
  );

  return (
    <aside className="flex min-h-0 flex-col overflow-hidden rounded-tile bg-tile">
      <div className="border-b border-separator bg-card p-4">
        <div className="flex items-center justify-between gap-2">
          {!diff ? (
            <StatusBadge tone="neutral" size="md">
              {comparing ? "Analyzing proofs…" : "Waiting for proofs"}
            </StatusBadge>
          ) : isIdentical ? (
            <StatusBadge tone="released" size="md">
              Identical
            </StatusBadge>
          ) : hasMinorChangesOnly ? (
            <StatusBadge tone="review" size="md">
              Minor pixel changes
            </StatusBadge>
          ) : (
            <StatusBadge tone="destructive" size="md">
              {regionCount} {regionCount === 1 ? "difference" : "differences"}{" "}
              found
            </StatusBadge>
          )}

          {diff && (
            <span className="font-ui text-[12px] text-muted-foreground tabular-nums">
              {diff.elapsedMs} ms
            </span>
          )}
        </div>

        <div className="mt-3 grid grid-cols-3 divide-x divide-separator rounded-lg border border-separator bg-subtle/60">
          <div className="flex flex-col gap-0.5 px-3 py-2">
            <span className="font-ui text-[11px] font-medium text-muted-foreground">
              Regions
            </span>
            <span className="font-ui text-[15px] font-semibold leading-5 text-foreground tabular-nums">
              {diff ? regionCount : "—"}
            </span>
          </div>
          <div className="flex flex-col gap-0.5 px-3 py-2">
            <span className="font-ui text-[11px] font-medium text-muted-foreground">
              Changed
            </span>
            <span className="font-ui text-[15px] font-semibold leading-5 text-foreground tabular-nums">
              {diff ? `${diff.mismatchPercent.toFixed(2)}%` : "—"}
            </span>
          </div>
          <div className="flex flex-col gap-0.5 px-3 py-2">
            <span className="font-ui text-[11px] font-medium text-muted-foreground">
              Offset
            </span>
            <span
              title={
                diff ? formatOffset(diff.offsetX, diff.offsetY) : undefined
              }
              className="truncate font-ui text-[13px] font-semibold leading-5 text-foreground tabular-nums"
            >
              {diff
                ? `${diff.offsetX >= 0 ? "+" : ""}${diff.offsetX}, ${diff.offsetY >= 0 ? "+" : ""}${diff.offsetY} px`
                : "—"}
            </span>
          </div>
        </div>

        {diff?.scaledRevB && (
          <p
            className={cn(
              "mt-2.5 rounded-md border px-2.5 py-2 font-ui text-[12px] leading-[17px]",
              diff.aspectRatioWarning
                ? "border-warning/30 bg-warning-soft text-foreground"
                : "border-separator bg-subtle text-muted-foreground",
            )}
          >
            {diff.aspectRatioWarning
              ? `Rev B had a different aspect ratio (>1%) and was stretched to Rev A (${diff.width} × ${diff.height} px). Verify label dimensions.`
              : `Rev B had different pixel dimensions and was auto-normalized to Rev A (${diff.width} × ${diff.height} px).`}
          </p>
        )}
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(value as "visual" | "text")}
        className="gap-0"
      >
        <div className="flex h-10 items-center border-b border-border bg-card px-3">
          <TabsList
            variant="line"
            aria-label="Inspection panels"
            className="font-ui"
          >
            <TabsTrigger value="visual" className="gap-1.5 font-ui text-[13px]">
              <span>Visual changes</span>
              <span className="rounded-[5px] bg-muted px-1.5 py-0.5 font-ui text-[11px] font-medium leading-3 text-muted-foreground tabular-nums">
                {diff ? regionCount : 0}
              </span>
            </TabsTrigger>

            <TabsTrigger value="text" className="gap-1.5 font-ui text-[13px]">
              <span>Text diff</span>
              {proofA && proofB && (
                <span className="rounded-[5px] bg-muted px-1.5 py-0.5 font-ui text-[11px] font-medium leading-3 text-muted-foreground tabular-nums">
                  {textDiff ? textDiff.changeCount : "Raster"}
                </span>
              )}
            </TabsTrigger>
          </TabsList>
        </div>
      </Tabs>

      <ScrollArea className="min-h-[280px] flex-1 lg:max-h-[540px]">
        <div className="p-2.5">
          {activeTab === "visual" ? (
            !diff ? (
              <div className="flex min-h-[240px] flex-col items-center justify-center rounded-lg border border-dashed border-separator bg-subtle/40 px-5 py-8 text-center">
                <p className="font-ui text-body-s font-medium text-foreground">
                  {comparing
                    ? "Running pixel comparison…"
                    : "No comparison results yet"}
                </p>
                <p className="mt-1 max-w-[230px] font-ui text-[12.5px] leading-[18px] text-muted-foreground">
                  {comparing
                    ? "Aligning proofs and clustering changed pixels locally in your browser."
                    : "Load Rev A and Rev B proofs or click Load sample labels to inspect detected regions."}
                </p>
              </div>
            ) : isIdentical ? (
              <div className="flex flex-col items-center justify-center rounded-lg border border-success/20 bg-success-soft/50 px-5 py-8 text-center">
                <span className="flex size-8 items-center justify-center rounded-full bg-success/15 text-success-strong">
                  <Icon icon={Tick02Icon} size={16} strokeWidth={2.2} />
                </span>
                <p className="mt-2.5 font-ui text-body-s font-medium text-foreground">
                  No visual differences detected
                </p>
                <p className="mt-1 max-w-[240px] font-ui text-[12.5px] leading-[18px] text-muted-foreground">
                  0 changed pixels within your current tolerance setting. Lower
                  tolerance to inspect finer details.
                </p>
              </div>
            ) : hasMinorChangesOnly ? (
              <div className="flex items-start gap-2.5 rounded-lg border border-warning/30 bg-warning-soft/60 p-3.5">
                <Icon
                  icon={AlertCircleIcon}
                  size={16}
                  strokeWidth={1.9}
                  className="mt-0.5 shrink-0 text-warning"
                />
                <div className="flex flex-col gap-1">
                  <p className="font-ui text-[13px] font-medium leading-4 text-foreground">
                    {diff.mismatchedPixels.toLocaleString()} changed{" "}
                    {diff.mismatchedPixels === 1 ? "pixel" : "pixels"} detected
                  </p>
                  <p className="font-ui text-[12px] leading-[17px] text-muted-foreground">
                    Changes were smaller than the {diff.minRegionPixels} px
                    region threshold (such as punctuation, a decimal point, or
                    thin strokes). Inspect the diff overlay at higher zoom.
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-1">
                {diff.totalRegions > diff.regions.length && (
                  <p className="mb-1 rounded-md border border-warning/30 bg-warning-soft/60 px-2.5 py-2 font-ui text-[12px] leading-[17px] text-foreground">
                    Showing top {diff.regions.length} largest regions of{" "}
                    {diff.totalRegions.toLocaleString()} detected. Increase
                    tolerance or check alignment to reduce noise.
                  </p>
                )}
                {diff.regions.map((region) => {
                  const isSelected = selectedRegionId === region.id;
                  return (
                    <button
                      key={region.id}
                      type="button"
                      onClick={() => onSelectRegion(region.id)}
                      aria-current={isSelected ? "true" : undefined}
                      className={cn(
                        "group flex w-full cursor-pointer items-center gap-3 rounded-lg border px-2.5 py-2.5 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        isSelected
                          ? "border-border bg-foreground/[0.06]"
                          : "border-transparent bg-transparent hover:bg-surface-hover",
                      )}
                    >
                      <span
                        className={cn(
                          "inline-flex size-6 shrink-0 items-center justify-center rounded-md font-ui text-[12px] font-semibold tabular-nums transition-colors",
                          isSelected
                            ? "bg-foreground text-background"
                            : "bg-destructive-soft text-destructive-strong ring-1 ring-inset ring-destructive/15",
                        )}
                      >
                        {region.id}
                      </span>

                      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="truncate font-ui text-[13px] font-medium leading-4 text-foreground">
                          {region.locationLabel}
                        </span>
                        <span className="font-ui text-[12px] leading-4 text-muted-foreground tabular-nums">
                          {region.width} × {region.height} px ·{" "}
                          {region.percentOfArea.toFixed(2)}% area
                        </span>
                      </div>

                      <Icon
                        icon={Target02Icon}
                        size={14}
                        strokeWidth={1.8}
                        className={cn(
                          "shrink-0 transition-opacity",
                          isSelected
                            ? "text-foreground opacity-100"
                            : "text-muted-foreground opacity-0 group-hover:opacity-100",
                        )}
                      />
                    </button>
                  );
                })}
              </div>
            )
          ) : !proofA || !proofB ? (
            <div className="flex min-h-[240px] flex-col items-center justify-center rounded-lg border border-dashed border-separator bg-subtle/40 px-5 py-8 text-center">
              <p className="font-ui text-body-s font-medium text-foreground">
                Upload two proofs to compare text
              </p>
              <p className="mt-1 max-w-[240px] font-ui text-[12.5px] leading-[18px] text-muted-foreground">
                Selectable text layers from print PDFs are extracted and diffed
                automatically.
              </p>
            </div>
          ) : !textDiff ? (
            <div className="flex items-start gap-2.5 rounded-lg border border-separator bg-subtle/60 p-3.5">
              <Icon
                icon={AlertCircleIcon}
                size={16}
                strokeWidth={1.9}
                className="mt-0.5 shrink-0 text-muted-foreground"
              />
              <div className="flex flex-col gap-1">
                <p className="font-ui text-[13px] font-medium leading-4 text-foreground">
                  No selectable text layer detected
                </p>
                <p className="font-ui text-[12px] leading-[17px] text-muted-foreground">
                  These proofs contain outlined vector fonts or raster imagery.
                  Visual pixel comparison is active and captures every glyph,
                  barcode, and symbol edit.
                </p>
              </div>
            </div>
          ) : textDiff.changeCount === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-success/20 bg-success-soft/50 px-5 py-8 text-center">
              <span className="flex size-8 items-center justify-center rounded-full bg-success/15 text-success-strong">
                <Icon icon={Tick02Icon} size={16} strokeWidth={2.2} />
              </span>
              <p className="mt-2.5 font-ui text-body-s font-medium text-foreground">
                Text layers are identical
              </p>
              <p className="mt-1 font-ui text-[12.5px] text-muted-foreground">
                No word-level changes found in the extracted PDF text.
              </p>
            </div>
          ) : (
            <div className="rounded-lg border border-separator bg-card p-3 font-ui text-[13px] leading-[1.65] whitespace-pre-wrap break-words text-fg-secondary">
              {textDiff.segments.map((segment, index) => {
                if (segment.removed) {
                  return (
                    <del
                      key={index}
                      className="mx-0.5 rounded-xs border border-destructive/20 bg-diff-removed-soft px-1 py-0.5 text-diff-removed line-through"
                    >
                      {segment.value}
                    </del>
                  );
                }
                if (segment.added) {
                  return (
                    <ins
                      key={index}
                      className="mx-0.5 rounded-xs border border-info/20 bg-diff-added-soft px-1 py-0.5 text-diff-added no-underline"
                    >
                      {segment.value}
                    </ins>
                  );
                }
                return <span key={index}>{segment.value}</span>;
              })}
            </div>
          )}
        </div>
      </ScrollArea>
    </aside>
  );
}
