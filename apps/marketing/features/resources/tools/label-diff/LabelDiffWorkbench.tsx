"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircleIcon,
  ArrowDown01Icon,
  ArrowLeft01Icon,
  ArrowLeft02Icon,
  ArrowRight01Icon,
  ArrowUp01Icon,
  CropIcon,
  EyeIcon,
  Layers01Icon,
  PauseIcon,
  PlayIcon,
  RefreshIcon,
  SlidersHorizontalIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { cn } from "@uprevit/ui/lib/utils";
import { TileRow, TileSpacerRow } from "@/components/TileGrid";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import {
  buildVerificationReport,
  exportDiffPng,
  formatOffset,
  LabelDiffEngine,
} from "./diff-engine";
import { LabelDiffCanvas } from "./LabelDiffCanvas";
import { LabelDiffDropzone } from "./LabelDiffDropzone";
import { LabelDiffInspector } from "./LabelDiffInspector";
import { loadProofFile, renderProofPdfPage } from "./pdf-loader";
import { createSampleLabelPair } from "./sample-labels";
import type { CropRect, DiffResult, DiffViewMode, LoadedProof } from "./types";

const VIEW_MODES: { value: DiffViewMode; label: string }[] = [
  { value: "diff", label: "Diff" },
  { value: "side-by-side", label: "Side-by-side" },
  { value: "overlay", label: "Overlay" },
  { value: "flicker", label: "Flicker" },
];

const PROOF_TIPS = [
  {
    title: "Digital proofs vs. phone photos",
    body: "Export directly from Illustrator, InDesign, or your artwork system. Angled camera photos introduce perspective warp and uneven lighting.",
  },
  {
    title: "Vector-outlined fonts",
    body: "Outlined print PDFs have no live text layer—pixel diff still flags every character, kerning, barcode, and symbol edit automatically.",
  },
  {
    title: "Title blocks & bleed marks",
    body: "Use Crop region to isolate the live label artwork and exclude printer slugs, revision tables, crop marks, or die lines from scoring.",
  },
  {
    title: "Multi-page IFU revisions",
    body: "Step through multi-page PDFs independently or with Sync enabled to compare matching pages even when page counts shift.",
  },
] as const;

export default function LabelDiffWorkbench() {
  const reduceMotion = usePrefersReducedMotion();
  const engineRef = React.useRef<LabelDiffEngine | null>(null);
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const pulseTimerRef = React.useRef<number | null>(null);
  const loadIdARef = React.useRef(0);
  const loadIdBRef = React.useRef(0);
  const prevProofPairRef = React.useRef<{
    a: LoadedProof | null;
    b: LoadedProof | null;
  }>({ a: null, b: null });

  const [proofA, setProofA] = React.useState<LoadedProof | null>(null);
  const [proofB, setProofB] = React.useState<LoadedProof | null>(null);
  const [loadingA, setLoadingA] = React.useState(false);
  const [loadingB, setLoadingB] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [syncPages, setSyncPages] = React.useState(true);

  const [viewMode, setViewMode] = React.useState<DiffViewMode>("diff");
  const [autoAlign, setAutoAlign] = React.useState(true);
  const [manualOffsetX, setManualOffsetX] = React.useState(0);
  const [manualOffsetY, setManualOffsetY] = React.useState(0);
  const [sensitivity, setSensitivity] = React.useState(0.12);
  const [grayscale, setGrayscale] = React.useState(false);
  const [isCropping, setIsCropping] = React.useState(false);
  const [cropRect, setCropRect] = React.useState<CropRect | null>(null);

  const [zoom, setZoom] = React.useState(0.75);
  const [pan, setPan] = React.useState({ x: 0, y: 0 });
  const [diffRecord, setDiffRecord] = React.useState<{
    key: string;
    result: DiffResult;
  } | null>(null);
  const [failedCompareKey, setFailedCompareKey] = React.useState<string | null>(
    null,
  );
  const [selectedRegionId, setSelectedRegionId] = React.useState<number | null>(
    null,
  );
  const [pulseRegionId, setPulseRegionId] = React.useState<number | null>(null);

  const [flickerPlayOverride, setFlickerPlayOverride] = React.useState<
    boolean | null
  >(null);
  const flickerPlaying = flickerPlayOverride ?? !reduceMotion;
  const [flickerIntervalMs, setFlickerIntervalMs] = React.useState<500 | 1000>(
    500,
  );
  const [flickerShowB, setFlickerShowB] = React.useState(false);

  const compareKey = React.useMemo(() => {
    if (!proofA || !proofB) {
      return null;
    }
    const cropKey = cropRect
      ? `${Math.round(cropRect.x)},${Math.round(cropRect.y)},${Math.round(cropRect.width)},${Math.round(cropRect.height)}`
      : "full";
    return [
      proofA.id,
      proofA.currentPage,
      proofB.id,
      proofB.currentPage,
      autoAlign ? 1 : 0,
      manualOffsetX,
      manualOffsetY,
      sensitivity,
      grayscale ? 1 : 0,
      cropKey,
    ].join("|");
  }, [
    proofA,
    proofB,
    autoAlign,
    manualOffsetX,
    manualOffsetY,
    sensitivity,
    grayscale,
    cropRect,
  ]);

  const diff =
    compareKey !== null && diffRecord?.key === compareKey
      ? diffRecord.result
      : null;
  const comparing = Boolean(
    compareKey !== null && !diff && failedCompareKey !== compareKey,
  );

  React.useEffect(() => {
    const engine = new LabelDiffEngine();
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
      if (pulseTimerRef.current !== null) {
        window.clearTimeout(pulseTimerRef.current);
      }
    };
  }, []);

  const fitProofToStage = React.useCallback(
    (targetWidth: number, targetHeight: number, mode: DiffViewMode) => {
      const stage = stageRef.current;
      if (!stage || targetWidth <= 0 || targetHeight <= 0) {
        return;
      }
      const rect = stage.getBoundingClientRect();
      const availW = Math.max(
        200,
        (mode === "side-by-side" ? rect.width / 2 : rect.width) - 48,
      );
      const availH = Math.max(200, rect.height - 48);
      const nextZoom = Math.min(
        1,
        Math.max(0.2, Math.min(availW / targetWidth, availH / targetHeight)),
      );
      setZoom(Number(nextZoom.toFixed(3)));
      setPan({ x: 0, y: 0 });
    },
    [],
  );

  React.useEffect(() => {
    if (!proofA || !proofB || !compareKey) {
      prevProofPairRef.current = { a: proofA, b: proofB };
      return;
    }

    const proofsChanged =
      prevProofPairRef.current.a !== proofA ||
      prevProofPairRef.current.b !== proofB;
    prevProofPairRef.current = { a: proofA, b: proofB };

    let cancelled = false;
    const engine = engineRef.current;
    if (!engine) {
      return;
    }

    const delayMs = proofsChanged ? 0 : 150;
    const debounceTimer = window.setTimeout(() => {
      if (cancelled) {
        return;
      }
      engine
        .compare(proofA, proofB, {
          autoAlign,
          manualOffsetX,
          manualOffsetY,
          sensitivity,
          grayscale,
          cropRect,
        })
        .then((result) => {
          if (cancelled || !result) {
            return;
          }
          setFailedCompareKey(null);
          setErrorMessage(null);
          setDiffRecord({ key: compareKey, result });
          setSelectedRegionId((prev) =>
            prev && result.regions.some((r) => r.id === prev) ? prev : null,
          );
        })
        .catch((err: unknown) => {
          if (cancelled) {
            return;
          }
          setFailedCompareKey(compareKey);
          setErrorMessage(
            err instanceof Error ? err.message : "Failed to compare proofs.",
          );
        });
    }, delayMs);

    return () => {
      cancelled = true;
      window.clearTimeout(debounceTimer);
    };
  }, [
    compareKey,
    proofA,
    proofB,
    autoAlign,
    manualOffsetX,
    manualOffsetY,
    sensitivity,
    grayscale,
    cropRect,
  ]);

  React.useEffect(() => {
    if (viewMode !== "flicker" || !flickerPlaying || !proofA || !proofB) {
      return;
    }
    const timer = window.setInterval(() => {
      setFlickerShowB((prev) => !prev);
    }, flickerIntervalMs);
    return () => window.clearInterval(timer);
  }, [viewMode, flickerPlaying, flickerIntervalMs, proofA, proofB]);

  const handleLoadSamples = React.useCallback(() => {
    loadIdARef.current += 1;
    loadIdBRef.current += 1;
    setLoadingA(false);
    setLoadingB(false);
    setErrorMessage(null);
    setFailedCompareKey(null);
    const { revA, revB } = createSampleLabelPair();
    setProofA(revA);
    setProofB(revB);
    setCropRect(null);
    setIsCropping(false);
    setManualOffsetX(0);
    setManualOffsetY(0);
    setAutoAlign(true);
    setSelectedRegionId(null);
    setViewMode("diff");
    window.requestAnimationFrame(() => {
      fitProofToStage(revA.width, revA.height, "diff");
    });
  }, [fitProofToStage]);

  const handleUpload = React.useCallback(
    async (slot: "A" | "B", file: File) => {
      setErrorMessage(null);
      const loadId =
        slot === "A" ? ++loadIdARef.current : ++loadIdBRef.current;

      if (slot === "A") {
        setLoadingA(true);
      } else {
        setLoadingB(true);
      }

      try {
        const loaded = await loadProofFile(file, 1);
        const currentId =
          slot === "A" ? loadIdARef.current : loadIdBRef.current;
        if (loadId !== currentId) {
          return;
        }
        setSelectedRegionId(null);
        if (slot === "A") {
          setProofA(loaded);
          setCropRect(null);
          setIsCropping(false);
          setManualOffsetX(0);
          setManualOffsetY(0);
          window.requestAnimationFrame(() => {
            fitProofToStage(loaded.width, loaded.height, viewMode);
          });
        } else {
          setProofB(loaded);
          setManualOffsetX(0);
          setManualOffsetY(0);
          if (proofA) {
            window.requestAnimationFrame(() => {
              fitProofToStage(proofA.width, proofA.height, viewMode);
            });
          } else {
            window.requestAnimationFrame(() => {
              fitProofToStage(loaded.width, loaded.height, viewMode);
            });
          }
        }
      } catch (err: unknown) {
        const currentId =
          slot === "A" ? loadIdARef.current : loadIdBRef.current;
        if (loadId !== currentId) {
          return;
        }
        setErrorMessage(
          err instanceof Error ? err.message : "Could not read proof file.",
        );
      } finally {
        if (slot === "A" && loadId === loadIdARef.current) {
          setLoadingA(false);
        } else if (slot === "B" && loadId === loadIdBRef.current) {
          setLoadingB(false);
        }
      }
    },
    [fitProofToStage, proofA, viewMode],
  );

  const handleChangePage = React.useCallback(
    async (slot: "A" | "B", nextPage: number) => {
      setErrorMessage(null);
      const bothMultiPage =
        Boolean(proofA && proofA.pageCount > 1) &&
        Boolean(proofB && proofB.pageCount > 1);
      const shouldSync = syncPages && bothMultiPage;
      const updateA =
        Boolean(proofA && proofA.kind === "pdf") &&
        (slot === "A" || shouldSync);
      const updateB =
        Boolean(proofB && proofB.kind === "pdf") &&
        (slot === "B" || shouldSync);

      const loadIdA = updateA ? ++loadIdARef.current : loadIdARef.current;
      const loadIdB = updateB ? ++loadIdBRef.current : loadIdBRef.current;

      if (updateA) {
        setLoadingA(true);
      }
      if (updateB) {
        setLoadingB(true);
      }

      try {
        const [nextA, nextB] = await Promise.all([
          updateA && proofA
            ? renderProofPdfPage(
                proofA,
                Math.max(1, Math.min(proofA.pageCount, nextPage)),
              )
            : Promise.resolve(null),
          updateB && proofB
            ? renderProofPdfPage(
                proofB,
                Math.max(1, Math.min(proofB.pageCount, nextPage)),
              )
            : Promise.resolve(null),
        ]);
        const applyA = Boolean(nextA && loadIdA === loadIdARef.current);
        const applyB = Boolean(nextB && loadIdB === loadIdBRef.current);
        if (applyA || applyB) {
          setSelectedRegionId(null);
        }
        if (applyA && nextA) {
          setProofA(nextA);
        }
        if (applyB && nextB) {
          setProofB(nextB);
        }
      } catch (err: unknown) {
        if (
          (updateA && loadIdA === loadIdARef.current) ||
          (updateB && loadIdB === loadIdBRef.current)
        ) {
          setErrorMessage(
            err instanceof Error ? err.message : "Failed to render PDF page.",
          );
        }
      } finally {
        if (updateA && loadIdA === loadIdARef.current) {
          setLoadingA(false);
        }
        if (updateB && loadIdB === loadIdBRef.current) {
          setLoadingB(false);
        }
      }
    },
    [proofA, proofB, syncPages],
  );

  const handleSwap = React.useCallback(() => {
    loadIdARef.current += 1;
    loadIdBRef.current += 1;
    setLoadingA(false);
    setLoadingB(false);
    setDiffRecord(null);
    setFailedCompareKey(null);
    setProofA(proofB);
    setProofB(proofA);
    setCropRect(null);
    setIsCropping(false);
    setManualOffsetX(0);
    setManualOffsetY(0);
    setSelectedRegionId(null);
  }, [proofA, proofB]);

  const handleClearA = React.useCallback(() => {
    loadIdARef.current += 1;
    setLoadingA(false);
    setProofA(null);
    setDiffRecord(null);
    setFailedCompareKey(null);
    setCropRect(null);
    setIsCropping(false);
    setSelectedRegionId(null);
  }, []);

  const handleClearB = React.useCallback(() => {
    loadIdBRef.current += 1;
    setLoadingB(false);
    setProofB(null);
    setDiffRecord(null);
    setFailedCompareKey(null);
    setSelectedRegionId(null);
  }, []);

  const handleClearBoth = React.useCallback(() => {
    loadIdARef.current += 1;
    loadIdBRef.current += 1;
    setLoadingA(false);
    setLoadingB(false);
    setProofA(null);
    setProofB(null);
    setDiffRecord(null);
    setFailedCompareKey(null);
    setCropRect(null);
    setIsCropping(false);
    setManualOffsetX(0);
    setManualOffsetY(0);
    setSelectedRegionId(null);
    setErrorMessage(null);
  }, []);

  const handleSelectRegion = React.useCallback(
    (regionId: number) => {
      setSelectedRegionId(regionId);
      setPulseRegionId(regionId);
      if (pulseTimerRef.current !== null) {
        window.clearTimeout(pulseTimerRef.current);
      }
      pulseTimerRef.current = window.setTimeout(() => {
        setPulseRegionId(null);
      }, 1400);

      if (!diff || !stageRef.current) {
        return;
      }
      const region = diff.regions.find((r) => r.id === regionId);
      if (!region) {
        return;
      }

      const stageRect = stageRef.current.getBoundingClientRect();
      const paneW =
        viewMode === "side-by-side" ? stageRect.width / 2 : stageRect.width;
      const paneH = stageRect.height;

      const targetZoom = Math.max(
        1,
        Math.min(
          2.6,
          Math.min(
            (paneW * 0.48) / Math.max(80, region.width),
            (paneH * 0.48) / Math.max(60, region.height),
          ),
        ),
      );

      const regionCx = region.x + region.width / 2;
      const regionCy = region.y + region.height / 2;
      const offsetXFromCenter = diff.width / 2 - regionCx;
      const offsetYFromCenter = diff.height / 2 - regionCy;

      setZoom(Number(targetZoom.toFixed(3)));
      setPan({
        x: Math.round(offsetXFromCenter * targetZoom),
        y: Math.round(offsetYFromCenter * targetZoom),
      });
    },
    [diff, viewMode],
  );

  const handleDownloadPng = React.useCallback(() => {
    if (!diff || comparing || !proofA || !proofB) {
      return;
    }
    exportDiffPng(diff, proofA.fileName, proofB.fileName);
  }, [diff, comparing, proofA, proofB]);

  const handleCopyReport = React.useCallback(async (): Promise<boolean> => {
    if (!diff || comparing || !proofA || !proofB || !navigator.clipboard?.writeText) {
      return false;
    }
    const report = buildVerificationReport({
      proofA,
      proofB,
      diff,
      sensitivity,
      grayscale,
      autoAlign,
      cropRect,
    });
    try {
      await navigator.clipboard.writeText(report);
      return true;
    } catch {
      return false;
    }
  }, [diff, comparing, proofA, proofB, sensitivity, grayscale, autoAlign, cropRect]);

  const handleViewModeChange = (nextMode: DiffViewMode) => {
    setViewMode(nextMode);
    if (nextMode === "side-by-side") {
      setIsCropping(false);
    }
    if (proofA) {
      window.requestAnimationFrame(() => {
        fitProofToStage(
          diff?.width ?? proofA.width,
          diff?.height ?? proofA.height,
          nextMode,
        );
      });
    }
  };

  const hasBothProofs = Boolean(proofA && proofB);
  const hasManualNudge = manualOffsetX !== 0 || manualOffsetY !== 0;

  return (
    <>
      <TileRow
        as="section"
        aria-labelledby="label-diff-heading"
        centerClassName="px-5 py-5 sm:px-8 lg:px-10 lg:py-6"
      >
        <nav
          aria-label="Breadcrumb"
          className="mb-2.5 flex items-center gap-2 font-ui text-body-s text-muted-foreground"
        >
          <Link
            href="/resources/tools"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
          >
            <Icon icon={ArrowLeft02Icon} size={14} strokeWidth={1.9} />
            Free tools
          </Link>
          <span aria-hidden="true" className="text-faint-foreground">
            /
          </span>
          <span className="font-medium text-foreground">Label Diff</span>
        </nav>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <h1
              id="label-diff-heading"
              className="font-sans text-[26px] font-medium leading-[1.15] tracking-[-0.035em] text-foreground lg:text-[32px]"
            >
              Label Diff
            </h1>
            <span className="inline-flex h-7 items-center gap-1.5 rounded-sm bg-success-soft px-2.5 font-ui text-[12px] font-medium text-success-strong ring-1 ring-inset ring-success/20">
              <span
                aria-hidden="true"
                className="size-1.5 shrink-0 rounded-full bg-success"
              />
              Runs 100% locally in your browser — files are never uploaded
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleLoadSamples}
              className="inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-sm border border-stroke-strong bg-card px-3 font-ui text-[12.5px] font-medium text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] outline-none transition-[background-color,transform] duration-150 hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]"
            >
              <Icon icon={Layers01Icon} size={14} strokeWidth={1.9} />
              Load sample labels
            </button>
          </div>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mt-3 flex items-center gap-2 rounded-sm border border-destructive/25 bg-destructive-soft px-3 py-2 font-ui text-body-s text-destructive-strong"
          >
            <Icon icon={AlertCircleIcon} size={15} strokeWidth={2} />
            <span>{errorMessage}</span>
          </div>
        )}
      </TileRow>

      <LabelDiffDropzone
        proofA={proofA}
        proofB={proofB}
        loadingA={loadingA}
        loadingB={loadingB}
        syncPages={syncPages}
        onToggleSyncPages={() => setSyncPages((prev) => !prev)}
        onUploadA={(file) => void handleUpload("A", file)}
        onUploadB={(file) => void handleUpload("B", file)}
        onClearA={handleClearA}
        onClearB={handleClearB}
        onPageA={(page) => void handleChangePage("A", page)}
        onPageB={(page) => void handleChangePage("B", page)}
        onSwap={handleSwap}
        onClearBoth={handleClearBoth}
      />

      <TileRow
        as="section"
        aria-label="Label comparison workbench"
        splitCenter
        centerClassName="grid grid-cols-1 gap-px lg:min-h-[640px] lg:grid-cols-[minmax(0,1fr)_366px]"
      >
        <div className="flex min-w-0 flex-col overflow-hidden rounded-tile bg-tile">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-separator bg-card px-4 py-2">
            <div className="flex flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label="Comparison view mode"
                className="inline-flex items-center gap-0.5 rounded-md border border-stroke-primary bg-muted p-0.5"
              >
                {VIEW_MODES.map((mode) => (
                  <button
                    key={mode.value}
                    type="button"
                    aria-pressed={viewMode === mode.value}
                    onClick={() => handleViewModeChange(mode.value)}
                    className={cn(
                      "cursor-pointer rounded-[4px] px-2.5 py-1 font-ui text-[12px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      viewMode === mode.value
                        ? "bg-card text-foreground shadow-2xs"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>

              {viewMode === "flicker" && (
                <div className="inline-flex items-center gap-1 rounded-sm border border-border bg-subtle px-1.5 py-0.5">
                  <button
                    type="button"
                    onClick={() => setFlickerPlayOverride(!flickerPlaying)}
                    aria-label={
                      flickerPlaying ? "Pause flicker" : "Play flicker"
                    }
                    className="inline-flex size-6 cursor-pointer items-center justify-center rounded-xs text-foreground hover:bg-surface-hover"
                  >
                    <Icon
                      icon={flickerPlaying ? PauseIcon : PlayIcon}
                      size={12}
                      strokeWidth={2}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setFlickerIntervalMs((prev) =>
                        prev === 500 ? 1000 : 500,
                      )
                    }
                    className="cursor-pointer rounded-xs px-1.5 py-0.5 font-mono text-[11px] text-fg-secondary hover:bg-surface-hover tabular-nums"
                  >
                    {flickerIntervalMs === 500 ? "0.5s" : "1.0s"}
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={!hasBothProofs}
                onClick={() =>
                  setZoom((z) => Math.max(0.2, Number((z / 1.25).toFixed(3))))
                }
                aria-label="Zoom out"
                title="Zoom out"
                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-sm border border-border bg-card text-fg-secondary transition-colors hover:bg-surface-hover hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Icon icon={ZoomOutIcon} size={14} strokeWidth={1.9} />
              </button>

              <button
                type="button"
                disabled={!hasBothProofs}
                onClick={() => {
                  setZoom(1);
                  setPan({ x: 0, y: 0 });
                }}
                title="Reset to 100%"
                className="inline-flex h-7 min-w-[52px] cursor-pointer items-center justify-center rounded-sm border border-transparent px-1.5 font-mono text-[11px] font-medium text-foreground hover:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-40 tabular-nums"
              >
                {Math.round(zoom * 100)}%
              </button>

              <button
                type="button"
                disabled={!hasBothProofs}
                onClick={() =>
                  setZoom((z) => Math.min(4, Number((z * 1.25).toFixed(3))))
                }
                aria-label="Zoom in"
                title="Zoom in"
                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-sm border border-border bg-card text-fg-secondary transition-colors hover:bg-surface-hover hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Icon icon={ZoomInIcon} size={14} strokeWidth={1.9} />
              </button>

              <button
                type="button"
                disabled={!hasBothProofs}
                onClick={() => {
                  if (proofA) {
                    fitProofToStage(
                      diff?.width ?? proofA.width,
                      diff?.height ?? proofA.height,
                      viewMode,
                    );
                  }
                }}
                className="inline-flex h-7 cursor-pointer items-center justify-center rounded-sm border border-border bg-card px-2 font-ui text-[11.5px] font-medium text-fg-secondary transition-colors hover:bg-surface-hover hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
              >
                Fit
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2 border-b border-separator bg-subtle/80 px-4 py-2">
            <button
              type="button"
              onClick={() => setAutoAlign((prev) => !prev)}
              aria-pressed={autoAlign}
              className={cn(
                "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-sm border px-2.5 font-ui text-[12px] font-medium transition-colors",
                autoAlign
                  ? "border-primary/30 bg-primary-soft text-primary-700"
                  : "border-border bg-card text-fg-secondary hover:bg-surface-hover",
              )}
            >
              Auto-align
            </button>

            {diff && (
              <span className="inline-flex h-6 items-center rounded-xs border border-separator bg-card px-2 font-mono text-[11px] text-muted-foreground tabular-nums">
                Aligned: {formatOffset(diff.offsetX, diff.offsetY)}
              </span>
            )}

            <div
              role="group"
              className="inline-flex items-center gap-0.5"
              aria-label="Manual 1 pixel alignment nudge"
            >
              <button
                type="button"
                disabled={!hasBothProofs}
                onClick={() => setManualOffsetX((x) => x - 1)}
                title="Nudge Rev B left 1px"
                aria-label="Nudge Rev B left 1px"
                className="inline-flex size-6 cursor-pointer items-center justify-center rounded-xs border border-border bg-card text-fg-secondary hover:bg-surface-hover hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Icon icon={ArrowLeft01Icon} size={13} strokeWidth={2} />
              </button>
              <button
                type="button"
                disabled={!hasBothProofs}
                onClick={() => setManualOffsetX((x) => x + 1)}
                title="Nudge Rev B right 1px"
                aria-label="Nudge Rev B right 1px"
                className="inline-flex size-6 cursor-pointer items-center justify-center rounded-xs border border-border bg-card text-fg-secondary hover:bg-surface-hover hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Icon icon={ArrowRight01Icon} size={13} strokeWidth={2} />
              </button>
              <button
                type="button"
                disabled={!hasBothProofs}
                onClick={() => setManualOffsetY((y) => y - 1)}
                title="Nudge Rev B up 1px"
                aria-label="Nudge Rev B up 1px"
                className="inline-flex size-6 cursor-pointer items-center justify-center rounded-xs border border-border bg-card text-fg-secondary hover:bg-surface-hover hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Icon icon={ArrowUp01Icon} size={13} strokeWidth={2} />
              </button>
              <button
                type="button"
                disabled={!hasBothProofs}
                onClick={() => setManualOffsetY((y) => y + 1)}
                title="Nudge Rev B down 1px"
                aria-label="Nudge Rev B down 1px"
                className="inline-flex size-6 cursor-pointer items-center justify-center rounded-xs border border-border bg-card text-fg-secondary hover:bg-surface-hover hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Icon icon={ArrowDown01Icon} size={13} strokeWidth={2} />
              </button>

              {hasManualNudge && (
                <button
                  type="button"
                  onClick={() => {
                    setManualOffsetX(0);
                    setManualOffsetY(0);
                  }}
                  title="Reset manual nudge"
                  aria-label="Reset manual nudge"
                  className="ml-0.5 inline-flex size-6 cursor-pointer items-center justify-center rounded-xs border border-border bg-card text-muted-foreground hover:bg-surface-hover hover:text-foreground"
                >
                  <Icon icon={RefreshIcon} size={12} strokeWidth={2} />
                </button>
              )}
            </div>

            <span aria-hidden="true" className="hidden h-4 w-px bg-border sm:inline-block" />

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={!hasBothProofs || viewMode === "side-by-side"}
                onClick={() => setIsCropping((prev) => !prev)}
                aria-pressed={isCropping}
                className={cn(
                  "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-sm border px-2.5 font-ui text-[12px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40",
                  isCropping || cropRect
                    ? "border-primary/30 bg-primary-soft text-primary-700"
                    : "border-border bg-card text-fg-secondary hover:bg-surface-hover",
                )}
              >
                <Icon icon={CropIcon} size={13} strokeWidth={1.9} />
                Crop region
              </button>

              {cropRect && (
                <button
                  type="button"
                  onClick={() => {
                    setCropRect(null);
                    setIsCropping(false);
                  }}
                  className="cursor-pointer font-ui text-[11.5px] font-medium text-muted-foreground underline decoration-border underline-offset-2 hover:text-foreground"
                >
                  Reset crop
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setGrayscale((prev) => !prev)}
              aria-pressed={grayscale}
              title="Ignore minor CMYK/RGB ink tint shifts by comparing luminance only"
              className={cn(
                "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-sm border px-2.5 font-ui text-[12px] font-medium transition-colors",
                grayscale
                  ? "border-primary/30 bg-primary-soft text-primary-700"
                  : "border-border bg-card text-fg-secondary hover:bg-surface-hover",
              )}
            >
              <Icon icon={EyeIcon} size={13} strokeWidth={1.9} />
              Grayscale
            </button>

            <label className="ml-auto flex items-center gap-2">
              <Icon
                icon={SlidersHorizontalIcon}
                size={13}
                strokeWidth={1.9}
                className="text-muted-foreground"
              />
              <span className="font-ui text-[11.5px] text-muted-foreground">
                Tolerance
              </span>
              <input
                type="range"
                min={0.05}
                max={0.35}
                step={0.01}
                value={sensitivity}
                onChange={(e) => setSensitivity(Number(e.target.value))}
                aria-label="Pixel comparison color tolerance threshold"
                className="w-20 cursor-pointer accent-primary"
              />
              <span className="w-8 text-right font-mono text-[11px] text-foreground tabular-nums">
                {Math.round(sensitivity * 100)}%
              </span>
            </label>
          </div>

          <LabelDiffCanvas
            proofA={proofA}
            proofB={proofB}
            diff={diff}
            comparing={comparing}
            viewMode={viewMode}
            zoom={zoom}
            pan={pan}
            onZoomChange={setZoom}
            onPanChange={setPan}
            selectedRegionId={selectedRegionId}
            pulseRegionId={pulseRegionId}
            onSelectRegion={handleSelectRegion}
            isCropping={isCropping}
            cropRect={cropRect}
            onCommitCrop={(rect) => {
              setCropRect(rect);
              setIsCropping(false);
            }}
            flickerShowB={flickerShowB}
            onLoadSamples={handleLoadSamples}
            stageRef={stageRef}
          />

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-separator bg-card px-4 py-2 font-mono text-[11px] text-faint-foreground">
            <span>
              {isCropping
                ? "Drag across the proof to define a comparison box"
                : "Ctrl+scroll to zoom · Drag to pan · Click a numbered region to focus"}
            </span>
            <span className="tabular-nums">
              {cropRect
                ? `Cropped: ${Math.round(cropRect.width)} × ${Math.round(cropRect.height)} px`
                : diff
                  ? `Active region: Full proof (${diff.width} × ${diff.height} px)`
                  : "Active region: Full proof"}
            </span>
          </div>
        </div>

        <LabelDiffInspector
          proofA={proofA}
          proofB={proofB}
          diff={diff}
          comparing={comparing}
          selectedRegionId={selectedRegionId}
          onSelectRegion={handleSelectRegion}
          onDownloadPng={handleDownloadPng}
          onCopyReport={handleCopyReport}
        />
      </TileRow>

      <TileRow
        as="section"
        aria-label="Supported proofs and comparison tips"
        splitCenter
        centerClassName="grid grid-cols-1 gap-px sm:grid-cols-2 lg:grid-cols-4"
      >
        {PROOF_TIPS.map((tip) => (
          <div
            key={tip.title}
            className="flex flex-col gap-1.5 rounded-tile bg-tile px-5 py-6 sm:px-6"
          >
            <h2 className="font-ui text-[14px] font-medium leading-[1.35] text-foreground">
              {tip.title}
            </h2>
            <p className="font-ui text-body-s leading-[19px] text-muted-foreground">
              {tip.body}
            </p>
          </div>
        ))}
      </TileRow>

      <TileSpacerRow />
    </>
  );
}
