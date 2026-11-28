"use client";

import * as React from "react";
import {
  AlertCircleIcon,
  Copy01Icon,
  Download01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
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
  onDownloadPng: () => void;
  onCopyReport: () => Promise<boolean>;
}

export function LabelDiffInspector({
  proofA,
  proofB,
  diff,
  comparing,
  selectedRegionId,
  onSelectRegion,
  onDownloadPng,
  onCopyReport,
}: LabelDiffInspectorProps) {
  const [activeTab, setActiveTab] = React.useState<"visual" | "text">("visual");
  const [copied, setCopied] = React.useState(false);
  const copyTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const bothHaveText = Boolean(
    proofA?.hasSelectableText && proofB?.hasSelectableText,
  );

  const textDiff = React.useMemo(() => {
    if (!bothHaveText || !proofA || !proofB) {
      return null;
    }
    return computeTextDiff(proofA.textContent, proofB.textContent);
  }, [bothHaveText, proofA, proofB]);

  const handleCopy = async () => {
    const ok = await onCopyReport();
    if (!ok) {
      setCopied(false);
      return;
    }
    setCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
  };

  const regionCount = diff?.totalRegions ?? 0;
  const isIdentical = Boolean(diff && diff.mismatchedPixels === 0);
  const hasMinorChangesOnly = Boolean(
    diff && diff.mismatchedPixels > 0 && diff.regions.length === 0,
  );
  const canExport = Boolean(diff && !comparing);

  return (
    <aside className="flex flex-col overflow-hidden rounded-tile bg-tile">
      <div className="border-b border-separator bg-card/60 p-4">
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
            <span className="font-mono text-[11px] text-faint-foreground tabular-nums">
              {diff.elapsedMs} ms
            </span>
          )}
        </div>

        <div className="mt-3 grid grid-cols-3 divide-x divide-separator rounded-md border border-separator bg-subtle">
          <div className="flex flex-col gap-0.5 px-2.5 py-2">
            <span className="font-mono text-[10px] uppercase tracking-label text-faint-foreground">
              Regions
            </span>
            <span className="font-sans text-[18px] font-medium leading-6 text-foreground tabular-nums">
              {diff ? regionCount : "—"}
            </span>
          </div>
          <div className="flex flex-col gap-0.5 px-2.5 py-2">
            <span className="font-mono text-[10px] uppercase tracking-label text-faint-foreground">
              Changed px
            </span>
            <span className="font-sans text-[18px] font-medium leading-6 text-foreground tabular-nums">
              {diff ? `${diff.mismatchPercent.toFixed(2)}%` : "—"}
            </span>
          </div>
          <div className="flex flex-col gap-0.5 px-2.5 py-2">
            <span className="font-mono text-[10px] uppercase tracking-label text-faint-foreground">
              Offset
            </span>
            <span
              title={diff ? formatOffset(diff.offsetX, diff.offsetY) : undefined}
              className="truncate font-mono text-[12px] font-medium leading-6 text-foreground tabular-nums"
            >
              {diff ? `${diff.offsetX >= 0 ? "+" : ""}${diff.offsetX}, ${diff.offsetY >= 0 ? "+" : ""}${diff.offsetY}px` : "—"}
            </span>
          </div>
        </div>

        {diff?.scaledRevB && (
          <p
            className={cn(
              "mt-2.5 rounded-sm border px-2.5 py-1.5 font-ui text-[11.5px] leading-4",
              diff.aspectRatioWarning
                ? "border-warning/30 bg-warning-soft text-foreground"
                : "border-separator bg-muted/60 text-muted-foreground",
            )}
          >
            {diff.aspectRatioWarning
              ? `Rev B had a different aspect ratio (>1%) and was stretched to Rev A (${diff.width} × ${diff.height} px). Verify label dimensions.`
              : `Rev B had different pixel dimensions and was auto-normalized to Rev A (${diff.width} × ${diff.height} px).`}
          </p>
        )}
      </div>

      <div
        role="group"
        aria-label="Inspection panels"
        className="flex items-center gap-5 border-b border-separator bg-card px-4 pt-2.5"
      >
        <button
          type="button"
          aria-pressed={activeTab === "visual"}
          onClick={() => setActiveTab("visual")}
          className={cn(
            "inline-flex cursor-pointer items-center gap-1.5 border-b-2 pb-2.5 font-ui text-[12.5px] transition-colors",
            activeTab === "visual"
              ? "border-primary font-medium text-foreground"
              : "border-transparent text-muted-foreground hover:text-foreground",
          )}
        >
          <span>Visual Changes</span>
          <span className="rounded-xs bg-muted px-1.5 py-0.5 font-mono text-[10.5px] text-fg-secondary tabular-nums">
            {diff ? regionCount : 0}
          </span>
        </button>

        <button
          type="button"
          aria-pressed={activeTab === "text"}
          onClick={() => setActiveTab("text")}
          className={cn(
            "inline-flex cursor-pointer items-center gap-1.5 border-b-2 pb-2.5 font-ui text-[12.5px] transition-colors",
            activeTab === "text"
              ? "border-primary font-medium text-foreground"
              : "border-transparent text-muted-foreground hover:text-foreground",
          )}
        >
          <span>Text Diff</span>
          {proofA && proofB && (
            <span className="rounded-xs bg-muted px-1.5 py-0.5 font-mono text-[10.5px] text-fg-secondary tabular-nums">
              {textDiff ? textDiff.changeCount : "Raster"}
            </span>
          )}
        </button>
      </div>

      <div className="min-h-[260px] flex-1 space-y-2 overflow-y-auto p-3 lg:max-h-[450px]">
        {activeTab === "visual" ? (
          !diff ? (
            <div className="flex h-full min-h-[200px] flex-col items-center justify-center rounded-md border border-dashed border-separator bg-subtle/40 px-4 py-8 text-center">
              <p className="font-ui text-body-s font-medium text-fg-secondary">
                {comparing ? "Running pixel comparison…" : "No comparison results yet"}
              </p>
              <p className="mt-1 max-w-[230px] font-ui text-[12px] leading-4 text-muted-foreground">
                {comparing
                  ? "Aligning proofs and clustering changed pixels locally in your browser."
                  : "Load Rev A and Rev B proofs or click Load sample labels to inspect detected regions."}
              </p>
            </div>
          ) : isIdentical ? (
            <div className="flex flex-col items-center justify-center rounded-md border border-success/20 bg-success-soft/50 px-4 py-8 text-center">
              <span className="flex size-8 items-center justify-center rounded-full bg-success/15 text-success-strong">
                <Icon icon={Tick02Icon} size={16} strokeWidth={2.2} />
              </span>
              <p className="mt-2.5 font-ui text-body-s font-medium text-foreground">
                No visual differences detected
              </p>
              <p className="mt-1 max-w-[240px] font-ui text-[12px] leading-4 text-muted-foreground">
                0 changed pixels within your current tolerance setting. Lower
                tolerance to inspect finer sub-pixel details.
              </p>
            </div>
          ) : hasMinorChangesOnly ? (
            <div className="flex items-start gap-2.5 rounded-md border border-warning/30 bg-warning-soft/60 p-3.5">
              <Icon
                icon={AlertCircleIcon}
                size={16}
                strokeWidth={1.9}
                className="mt-0.5 shrink-0 text-warning"
              />
              <div className="flex flex-col gap-1">
                <p className="font-ui text-[12.5px] font-medium leading-4 text-foreground">
                  {diff.mismatchedPixels.toLocaleString()} changed{" "}
                  {diff.mismatchedPixels === 1 ? "pixel" : "pixels"} detected
                </p>
                <p className="font-ui text-[12px] leading-[17px] text-muted-foreground">
                  Changes were smaller than the {diff.minRegionPixels}px region
                  box threshold (such as punctuation, a decimal point, or thin
                  strokes). Inspect the diff overlay directly at higher zoom.
                </p>
              </div>
            </div>
          ) : (
            <>
              {diff.totalRegions > diff.regions.length && (
                <p className="rounded-sm border border-warning/30 bg-warning-soft/60 px-2.5 py-1.5 font-ui text-[11.5px] leading-4 text-foreground">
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
                  className={cn(
                    "w-full cursor-pointer rounded-md border p-3 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isSelected
                      ? "border-primary bg-primary-soft/50 ring-1 ring-primary/20"
                      : "border-separator bg-card hover:border-stroke-strong hover:bg-surface-hover/60",
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className={cn(
                          "inline-flex size-5 shrink-0 items-center justify-center rounded-full font-mono text-[10.5px] font-semibold",
                          isSelected
                            ? "bg-primary text-primary-foreground"
                            : "bg-destructive/10 text-destructive-strong",
                        )}
                      >
                        {region.id}
                      </span>
                      <span className="truncate font-ui text-[13px] font-medium text-foreground">
                        Region {region.id} · {region.locationLabel}
                      </span>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">
                      {region.percentOfArea.toFixed(2)}% px
                    </span>
                  </div>

                  <div className="mt-1.5 flex items-center justify-between pl-7 font-mono text-[11px] text-muted-foreground tabular-nums">
                    <span>
                      Box {region.width} × {region.height} px
                    </span>
                    <span className="text-faint-foreground">
                      {isSelected ? "Focused" : "Click to zoom"}
                    </span>
                  </div>
                </button>
              );
            })}
            </>
          )
        ) : !proofA || !proofB ? (
          <div className="flex h-full min-h-[200px] flex-col items-center justify-center rounded-md border border-dashed border-separator bg-subtle/40 px-4 py-8 text-center">
            <p className="font-ui text-body-s font-medium text-fg-secondary">
              Upload two proofs to compare text
            </p>
            <p className="mt-1 max-w-[240px] font-ui text-[12px] leading-4 text-muted-foreground">
              Selectable text layers from print PDFs are extracted and diffed
              automatically.
            </p>
          </div>
        ) : !textDiff ? (
          <div className="flex items-start gap-2.5 rounded-md border border-separator bg-subtle p-3.5">
            <Icon
              icon={AlertCircleIcon}
              size={16}
              strokeWidth={1.9}
              className="mt-0.5 shrink-0 text-warning"
            />
            <div className="flex flex-col gap-1">
              <p className="font-ui text-[12.5px] font-medium leading-4 text-foreground">
                No selectable text layer detected
              </p>
              <p className="font-ui text-[12px] leading-[17px] text-muted-foreground">
                No selectable text layer detected (outlined vector fonts or
                raster image) — visual pixel comparison is active and captures
                every glyph, barcode, and symbol change.
              </p>
            </div>
          </div>
        ) : textDiff.changeCount === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-md border border-success/20 bg-success-soft/50 px-4 py-8 text-center">
            <p className="font-ui text-body-s font-medium text-foreground">
              Text layers are identical
            </p>
            <p className="mt-1 font-ui text-[12px] text-muted-foreground">
              No word-level changes found in the extracted PDF text.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            <div className="rounded-md border border-separator bg-card p-3 font-mono text-[11.5px] leading-[1.65] whitespace-pre-wrap break-words text-fg-secondary">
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
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2 border-t border-separator bg-card p-3.5">
        <button
          type="button"
          disabled={!canExport}
          onClick={onDownloadPng}
          className="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-2 rounded-sm border border-primary-700 bg-primary px-3.5 font-ui text-[13px] font-medium text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] outline-none transition-[background-color,box-shadow,transform] duration-150 hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Icon icon={Download01Icon} size={14} strokeWidth={2} />
          Download Diff PNG
        </button>

        <button
          type="button"
          disabled={!canExport}
          onClick={handleCopy}
          className="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-2 rounded-sm border border-stroke-strong bg-card px-3.5 font-ui text-[13px] font-medium text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] outline-none transition-[background-color,transform] duration-150 hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Icon
            icon={copied ? Tick02Icon : Copy01Icon}
            size={14}
            strokeWidth={2}
            className={copied ? "text-success" : undefined}
          />
          {copied ? "Verification report copied" : "Copy Verification Report"}
        </button>
      </div>
    </aside>
  );
}
