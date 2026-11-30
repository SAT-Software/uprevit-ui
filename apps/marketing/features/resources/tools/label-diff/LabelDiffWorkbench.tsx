"use client";

import * as React from "react";
import Link from "next/link";
import { MotionConfig, motion } from "motion/react";
import type { IconSvgElement } from "@hugeicons/react";
import {
  AlertCircleIcon,
  ArrowDown01Icon,
  ArrowLeft01Icon,
  ArrowLeft02Icon,
  ArrowRight01Icon,
  ArrowUp01Icon,
  CropIcon,
  EyeIcon,
  Files01Icon,
  FileValidationIcon,
  FitToScreenIcon,
  ImageDownload02Icon,
  Layers01Icon,
  MoveIcon,
  PanelRightCloseIcon,
  PanelRightOpenIcon,
  PauseIcon,
  Pdf02Icon,
  PlayIcon,
  RefreshIcon,
  TextFontIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import { ButtonGroup } from "@uprevit/ui/components/ui/button-group";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@uprevit/ui/components/ui/popover";
import { Separator } from "@uprevit/ui/components/ui/separator";
import { Slider } from "@uprevit/ui/components/ui/slider";
import { Switch } from "@uprevit/ui/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@uprevit/ui/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { cn } from "@uprevit/ui/lib/utils";
import { TileRow, TileSpacerRow } from "@uprevit/ui/components/common/TileGrid";
import { track } from "@/lib/analytics";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import {
  exportDiffPng,
  formatOffset,
  LabelDiffEngine,
} from "./diff-engine";
import { exportDiffPdf } from "./export-pdf";
import { LabelDiffCanvas } from "./LabelDiffCanvas";
import {
  LabelDiffProofBar,
  LabelDiffSplitUploadStage,
} from "./LabelDiffDropzone";
import { LabelDiffInspector } from "./LabelDiffInspector";
import { loadProofFile, renderProofPdfPage } from "./pdf-loader";
import { createSampleLabelPair } from "./sample-labels";
import type { CropRect, DiffResult, DiffViewMode, LoadedProof } from "./types";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

const VIEW_MODES: { value: DiffViewMode; label: string }[] = [
  { value: "diff", label: "Diff" },
  { value: "side-by-side", label: "Side-by-side" },
  { value: "overlay", label: "Overlay" },
  { value: "flicker", label: "Flicker" },
];

const PROOF_TIPS: { title: string; body: string; icon: IconSvgElement }[] = [
  {
    title: "Digital proofs only",
    body: "Export directly from Illustrator or InDesign. Camera photos add perspective warp.",
    icon: FileValidationIcon,
  },
  {
    title: "Outlined vector fonts",
    body: "No live text layer needed—pixel diff catches every glyph, barcode, and symbol edit.",
    icon: TextFontIcon,
  },
  {
    title: "Crop out title blocks",
    body: "Isolate live label artwork and exclude slugs, crop marks, or die lines from scoring.",
    icon: CropIcon,
  },
  {
    title: "Multi-page IFUs",
    body: "Step through PDF pages independently or enable Sync to compare matching pages.",
    icon: Files01Icon,
  },
];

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
  const reportedProofPairRef = React.useRef<{
    a: LoadedProof | null;
    b: LoadedProof | null;
  }>({ a: null, b: null });

  const [proofA, setProofA] = React.useState<LoadedProof | null>(null);
  const [proofB, setProofB] = React.useState<LoadedProof | null>(null);
  const [loadingA, setLoadingA] = React.useState(false);
  const [loadingB, setLoadingB] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [syncPages, setSyncPages] = React.useState(true);
  const [exportingPdf, setExportingPdf] = React.useState(false);
  const [sidebarOpen, setSidebarOpen] = React.useState(true);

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

    const markProofPairReported = () => {
      const reported = reportedProofPairRef.current;
      if (reported.a === proofA && reported.b === proofB) return false;
      reportedProofPairRef.current = { a: proofA, b: proofB };
      return true;
    };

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
          if (markProofPairReported()) {
            track("label_diff_compared", {
              sample: proofA.id.startsWith("sample-"),
              file_kinds: `${proofA.kind},${proofB.kind}`,
              regions: result.regions.length,
            });
          }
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
          if (markProofPairReported()) track("label_diff_compare_failed");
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

  React.useEffect(() => {
    if (new URLSearchParams(window.location.search).get("sample") !== "1") {
      return;
    }
    const frame = window.requestAnimationFrame(handleLoadSamples);
    return () => window.cancelAnimationFrame(frame);
  }, [handleLoadSamples]);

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
          const dimensionsChanged =
            proofA !== null &&
            (nextA.width !== proofA.width || nextA.height !== proofA.height);
          setProofA(nextA);
          if (dimensionsChanged) {
            setCropRect(null);
            setIsCropping(false);
            window.requestAnimationFrame(() => {
              fitProofToStage(nextA.width, nextA.height, viewMode);
            });
          }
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
    [fitProofToStage, proofA, proofB, syncPages, viewMode],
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

  const handleStepRegion = React.useCallback(
    (direction: -1 | 1) => {
      if (!diff || diff.regions.length === 0) {
        return;
      }
      const currentIdx = selectedRegionId
        ? diff.regions.findIndex((r) => r.id === selectedRegionId)
        : -1;
      const nextIdx =
        currentIdx === -1
          ? direction === 1
            ? 0
            : diff.regions.length - 1
          : (currentIdx + direction + diff.regions.length) %
            diff.regions.length;
      const target = diff.regions[nextIdx];
      if (target) {
        handleSelectRegion(target.id);
      }
    },
    [diff, selectedRegionId, handleSelectRegion],
  );

  const handleDownloadPng = React.useCallback(() => {
    if (!diff || comparing || !proofA || !proofB) {
      return;
    }
    exportDiffPng(diff, proofA.fileName, proofB.fileName);
    track("label_diff_report_exported", { format: "png" });
  }, [diff, comparing, proofA, proofB]);

  const handleDownloadPdf = React.useCallback(async () => {
    if (!diff || comparing || !proofA || !proofB || exportingPdf) {
      return;
    }
    setExportingPdf(true);
    setErrorMessage(null);
    try {
      await exportDiffPdf({
        proofA,
        proofB,
        diff,
        sensitivity,
        grayscale,
        autoAlign,
        cropRect,
      });
      track("label_diff_report_exported", { format: "pdf" });
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Failed to generate verification PDF.",
      );
    } finally {
      setExportingPdf(false);
    }
  }, [
    diff,
    comparing,
    proofA,
    proofB,
    exportingPdf,
    sensitivity,
    grayscale,
    autoAlign,
    cropRect,
  ]);

  const handleToggleSidebar = React.useCallback(() => {
    setSidebarOpen((prev) => !prev);
    if (proofA) {
      window.requestAnimationFrame(() => {
        fitProofToStage(
          diff?.width ?? proofA.width,
          diff?.height ?? proofA.height,
          viewMode,
        );
      });
    }
  }, [diff, fitProofToStage, proofA, viewMode]);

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
  const canExport = Boolean(diff && !comparing);
  const hasManualNudge = manualOffsetX !== 0 || manualOffsetY !== 0;
  const activeRegionIndex =
    diff && selectedRegionId
      ? diff.regions.findIndex((r) => r.id === selectedRegionId)
      : -1;

  return (
    <MotionConfig reducedMotion="user">
      <TileRow
        as="section"
        aria-labelledby="label-diff-heading"
        centerClassName="px-5 py-6 sm:px-8 lg:px-10 lg:py-7"
      >
        <nav
          aria-label="Breadcrumb"
          className="mb-2.5 flex items-center gap-2 font-ui text-body-s text-muted-foreground"
        >
          <Link
            href="/resources/tools"
            data-attr="label-diff-back-to-tools"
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

        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-1.5">
            <h1
              id="label-diff-heading"
              className="font-sans text-[26px] font-medium leading-[1.15] tracking-[-0.035em] text-foreground lg:text-[32px]"
            >
              Label Diff
            </h1>
            <p className="max-w-[580px] text-pretty font-ui text-body-m leading-[21px] text-muted-foreground">
              Compare two digital label proofs pixel-for-pixel in your browser.
              Files stay on your device and are never uploaded.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleLoadSamples}
              data-attr="label-diff-load-sample"
              className="h-8 rounded-md bg-card px-3 font-ui text-[12.5px] shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
            >
              <Icon icon={Layers01Icon} size={14} strokeWidth={1.9} />
              Load sample labels
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={!canExport}
              onClick={handleDownloadPng}
              className="h-8 rounded-md bg-invert px-3 font-ui text-[12.5px] text-invert-foreground shadow-[0_1px_2px_rgba(0,0,0,0.08)] hover:bg-invert/90 hover:text-invert-foreground [&_svg]:text-invert-foreground/75 hover:[&_svg]:text-invert-foreground"
            >
              <Icon icon={ImageDownload02Icon} size={14} strokeWidth={1.9} />
              Download Diff PNG
            </Button>

            <Button
              type="button"
              variant="default"
              size="sm"
              disabled={!canExport || exportingPdf}
              onClick={() => void handleDownloadPdf()}
              className="h-8 rounded-md px-3 font-ui text-[12.5px] shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]"
            >
              <Icon icon={Pdf02Icon} size={14} strokeWidth={1.9} />
              {exportingPdf ? "Generating PDF…" : "Download Diff PDF"}
            </Button>
          </div>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mt-3.5 flex items-center gap-2 rounded-md border border-destructive/25 bg-destructive-soft px-3 py-2 font-ui text-body-s text-destructive-strong"
          >
            <Icon icon={AlertCircleIcon} size={15} strokeWidth={2} />
            <span>{errorMessage}</span>
          </div>
        )}
      </TileRow>

      <TileRow
        as="section"
        aria-label="Label comparison workbench"
        splitCenter
        centerClassName={cn(
          "grid grid-cols-1 gap-px lg:min-h-[640px]",
          sidebarOpen ? "lg:grid-cols-[minmax(0,1fr)_360px]" : "lg:grid-cols-1",
        )}
      >
        <div className="flex min-w-0 flex-col overflow-hidden rounded-tile bg-tile">
          <Tabs
            value={viewMode}
            onValueChange={(value) =>
              handleViewModeChange(value as DiffViewMode)
            }
            className="gap-0"
          >
            <div className="flex h-10 items-center justify-between gap-3 border-b border-border bg-card px-4">
              <TabsList
                variant="line"
                aria-label="Comparison view mode"
                className="font-ui"
              >
                {VIEW_MODES.map((mode) => (
                  <TabsTrigger
                    key={mode.value}
                    value={mode.value}
                    className="font-ui text-[13px]"
                  >
                    {mode.label}
                  </TabsTrigger>
                ))}
              </TabsList>

              <div className="flex items-center gap-1.5">
                {viewMode === "flicker" && hasBothProofs && (
                  <div className="flex items-center gap-1">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon-xs"
                          onClick={() => setFlickerPlayOverride(!flickerPlaying)}
                          aria-label={
                            flickerPlaying ? "Pause flicker" : "Play flicker"
                          }
                          className="rounded-md bg-card"
                        >
                          <Icon
                            icon={flickerPlaying ? PauseIcon : PlayIcon}
                            size={12}
                            strokeWidth={2}
                          />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent sideOffset={6}>
                        {flickerPlaying ? "Pause flicker" : "Play flicker"}
                      </TooltipContent>
                    </Tooltip>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setFlickerIntervalMs((prev) =>
                          prev === 500 ? 1000 : 500,
                        )
                      }
                      className="h-7 rounded-md bg-card px-2 font-ui text-[12px] tabular-nums"
                    >
                      {flickerIntervalMs === 500 ? "0.5s" : "1.0s"}
                    </Button>
                  </div>
                )}

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handleToggleSidebar}
                      aria-expanded={sidebarOpen}
                      aria-label={
                        sidebarOpen
                          ? "Collapse inspector sidebar"
                          : "Expand inspector sidebar"
                      }
                      className={cn(
                        "h-7 gap-1.5 rounded-md px-2 font-ui text-[12px] text-muted-foreground hover:text-foreground active:scale-[0.97]",
                        !sidebarOpen &&
                          "border border-border bg-subtle text-foreground",
                      )}
                    >
                      <Icon
                        icon={
                          sidebarOpen
                            ? PanelRightCloseIcon
                            : PanelRightOpenIcon
                        }
                        size={14}
                        strokeWidth={1.9}
                      />
                      {!sidebarOpen && (
                        <span>
                          Inspector
                          {diff && diff.totalRegions > 0
                            ? ` (${diff.totalRegions})`
                            : ""}
                        </span>
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent sideOffset={6}>
                    {sidebarOpen ? "Collapse inspector" : "Show inspector"}
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>
          </Tabs>

          {proofA && proofB ? (
            <>
              <LabelDiffProofBar
                proofA={proofA}
                proofB={proofB}
                loadingA={loadingA}
                loadingB={loadingB}
                syncPages={syncPages}
                onToggleSyncPages={() => setSyncPages((prev) => !prev)}
                onUploadA={(file) => void handleUpload("A", file)}
                onUploadB={(file) => void handleUpload("B", file)}
                onPageA={(page) => void handleChangePage("A", page)}
                onPageB={(page) => void handleChangePage("B", page)}
                onSwap={handleSwap}
                onClearBoth={handleClearBoth}
              />

              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-separator bg-subtle/60 px-4 py-2">
                <div className="flex flex-wrap items-center gap-2">
                  <label
                    htmlFor="label-diff-auto-align"
                    className="inline-flex h-7 cursor-pointer items-center gap-2 rounded-md border border-border bg-card px-2.5 font-ui text-[12px] font-medium text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.02)] select-none"
                  >
                    <Switch
                      id="label-diff-auto-align"
                      checked={autoAlign}
                      onCheckedChange={setAutoAlign}
                      className="data-[state=checked]:bg-foreground"
                    />
                    <span>Auto-align</span>
                  </label>

                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className={cn(
                          "h-7 rounded-md border px-2.5 font-ui text-[12px] tabular-nums shadow-[0_1px_2px_rgba(0,0,0,0.02)] active:scale-[0.97]",
                          hasManualNudge
                            ? "border-stroke-strong bg-surface-selected text-foreground hover:bg-surface-selected/80"
                            : "border-border bg-card text-fg-secondary hover:bg-surface-hover hover:text-foreground",
                        )}
                      >
                        <Icon icon={MoveIcon} size={13} strokeWidth={1.9} />
                        <span>
                          {diff
                            ? `Offset ${formatOffset(diff.offsetX, diff.offsetY)}`
                            : "Nudge"}
                        </span>
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent align="start" className="w-56 p-3.5">
                      <div className="flex items-center justify-between">
                        <span className="font-ui text-[12.5px] font-medium text-foreground">
                          Manual alignment
                        </span>
                        {hasManualNudge && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setManualOffsetX(0);
                              setManualOffsetY(0);
                            }}
                            className="h-6 px-2 font-ui text-[11.5px] text-muted-foreground hover:text-foreground"
                          >
                            Reset
                          </Button>
                        )}
                      </div>
                      <p className="mt-1 font-ui text-[11.5px] text-muted-foreground tabular-nums">
                        Nudge Rev B by 1 px · Manual{" "}
                        {formatOffset(manualOffsetX, manualOffsetY)}
                      </p>
                      <div
                        role="group"
                        aria-label="Manual 1 pixel alignment nudge"
                        className="mt-3 grid grid-cols-3 place-items-center gap-1.5"
                      >
                        <span />
                        <Button
                          type="button"
                          variant="outline"
                          size="icon-xs"
                          onClick={() => setManualOffsetY((y) => y - 1)}
                          aria-label="Nudge Rev B up 1px"
                          className="rounded-md bg-card"
                        >
                          <Icon icon={ArrowUp01Icon} size={14} strokeWidth={2} />
                        </Button>
                        <span />
                        <Button
                          type="button"
                          variant="outline"
                          size="icon-xs"
                          onClick={() => setManualOffsetX((x) => x - 1)}
                          aria-label="Nudge Rev B left 1px"
                          className="rounded-md bg-card"
                        >
                          <Icon
                            icon={ArrowLeft01Icon}
                            size={14}
                            strokeWidth={2}
                          />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          disabled={!hasManualNudge}
                          onClick={() => {
                            setManualOffsetX(0);
                            setManualOffsetY(0);
                          }}
                          aria-label="Reset manual nudge"
                          className="rounded-md"
                        >
                          <Icon icon={RefreshIcon} size={13} strokeWidth={2} />
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon-xs"
                          onClick={() => setManualOffsetX((x) => x + 1)}
                          aria-label="Nudge Rev B right 1px"
                          className="rounded-md bg-card"
                        >
                          <Icon
                            icon={ArrowRight01Icon}
                            size={14}
                            strokeWidth={2}
                          />
                        </Button>
                        <span />
                        <Button
                          type="button"
                          variant="outline"
                          size="icon-xs"
                          onClick={() => setManualOffsetY((y) => y + 1)}
                          aria-label="Nudge Rev B down 1px"
                          className="rounded-md bg-card"
                        >
                          <Icon
                            icon={ArrowDown01Icon}
                            size={14}
                            strokeWidth={2}
                          />
                        </Button>
                        <span />
                      </div>
                    </PopoverContent>
                  </Popover>

                  <Separator
                    orientation="vertical"
                    className="hidden h-4 sm:block"
                  />

                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={viewMode === "side-by-side"}
                      onClick={() => setIsCropping((prev) => !prev)}
                      aria-pressed={isCropping}
                      className={cn(
                        "h-7 rounded-md border px-2.5 font-ui text-[12px] shadow-[0_1px_2px_rgba(0,0,0,0.02)] active:scale-[0.97]",
                        isCropping
                          ? "border-invert bg-invert text-invert-foreground hover:bg-invert/90 hover:text-invert-foreground [&_svg]:text-invert-foreground"
                          : cropRect
                            ? "border-stroke-strong bg-surface-selected text-foreground hover:bg-surface-selected/80"
                            : "border-border bg-card text-fg-secondary hover:bg-surface-hover hover:text-foreground",
                      )}
                    >
                      <Icon icon={CropIcon} size={13} strokeWidth={1.9} />
                      {isCropping ? "Drawing crop…" : "Crop region"}
                    </Button>

                    {cropRect && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setCropRect(null);
                          setIsCropping(false);
                        }}
                        className="h-7 rounded-md px-2 font-ui text-[12px] text-muted-foreground hover:text-foreground"
                      >
                        Reset crop
                      </Button>
                    )}
                  </div>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setGrayscale((prev) => !prev)}
                        aria-pressed={grayscale}
                        className={cn(
                          "h-7 rounded-md border px-2.5 font-ui text-[12px] shadow-[0_1px_2px_rgba(0,0,0,0.02)] active:scale-[0.97]",
                          grayscale
                            ? "border-stroke-strong bg-surface-selected text-foreground hover:bg-surface-selected/80"
                            : "border-border bg-card text-fg-secondary hover:bg-surface-hover hover:text-foreground",
                        )}
                      >
                        <Icon icon={EyeIcon} size={13} strokeWidth={1.9} />
                        Grayscale
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent sideOffset={6}>
                      Compare luminance only to ignore minor CMYK/RGB ink shifts
                    </TooltipContent>
                  </Tooltip>
                </div>

                <div className="flex items-center gap-2.5">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="cursor-default font-ui text-[12px] font-medium text-muted-foreground">
                        Tolerance
                      </span>
                    </TooltipTrigger>
                    <TooltipContent sideOffset={6}>
                      Color sensitivity (5% catches subtle tint shifts; 35%
                      ignores JPEG/print noise)
                    </TooltipContent>
                  </Tooltip>

                  <Slider
                    min={5}
                    max={35}
                    step={1}
                    value={[Math.round(sensitivity * 100)]}
                    onValueChange={(values) => {
                      const next = values[0];
                      if (typeof next === "number") {
                        setSensitivity(Number((next / 100).toFixed(2)));
                      }
                    }}
                    aria-label="Pixel comparison color tolerance threshold"
                    className="w-28 cursor-pointer"
                    trackClassName="h-1.5 bg-foreground/12"
                    rangeClassName="bg-foreground"
                    thumbClassName="size-3.5 border-foreground/35 bg-card shadow-xs hover:border-foreground"
                  />

                  <span className="w-8 text-right font-ui text-[12px] font-medium text-foreground tabular-nums">
                    {Math.round(sensitivity * 100)}%
                  </span>
                </div>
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
                stageRef={stageRef}
              />

              <div className="flex h-10 items-center justify-between gap-2 border-t border-separator bg-card px-4">
                <div className="flex items-center gap-1.5">
                  {isCropping ? (
                    <>
                      <span className="font-ui text-[12px] text-muted-foreground">
                        Drag on the proof to set crop area
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setIsCropping(false)}
                        className="h-6 rounded-md px-2 font-ui text-[12px] text-foreground"
                      >
                        Cancel
                      </Button>
                    </>
                  ) : diff && diff.regions.length > 0 ? (
                    <div className="flex items-center gap-1">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            onClick={() => handleStepRegion(-1)}
                            aria-label="Previous difference"
                            className="rounded-md text-muted-foreground hover:text-foreground"
                          >
                            <Icon
                              icon={ArrowLeft01Icon}
                              size={14}
                              strokeWidth={2}
                            />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent sideOffset={6}>
                          Previous difference
                        </TooltipContent>
                      </Tooltip>

                      <span className="min-w-[52px] text-center font-ui text-[12px] font-medium text-muted-foreground tabular-nums">
                        {activeRegionIndex >= 0
                          ? `${activeRegionIndex + 1} / ${diff.regions.length}`
                          : `${diff.regions.length} ${diff.regions.length === 1 ? "region" : "regions"}`}
                      </span>

                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            onClick={() => handleStepRegion(1)}
                            aria-label="Next difference"
                            className="rounded-md text-muted-foreground hover:text-foreground"
                          >
                            <Icon
                              icon={ArrowRight01Icon}
                              size={14}
                              strokeWidth={2}
                            />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent sideOffset={6}>
                          Next difference
                        </TooltipContent>
                      </Tooltip>
                    </div>
                  ) : null}
                </div>

                <div className="flex items-center gap-1.5">
                  <ButtonGroup aria-label="Zoom controls">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon-xs"
                          onClick={() =>
                            setZoom((z) =>
                              Math.max(0.2, Number((z / 1.25).toFixed(3))),
                            )
                          }
                          aria-label="Zoom out"
                          className="rounded-md bg-card text-fg-secondary hover:text-foreground"
                        >
                          <Icon icon={ZoomOutIcon} size={14} strokeWidth={1.9} />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent sideOffset={6}>Zoom out</TooltipContent>
                    </Tooltip>

                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setZoom(1);
                            setPan({ x: 0, y: 0 });
                          }}
                          className="h-7 min-w-[50px] rounded-md bg-card px-2 font-ui text-[12px] font-medium text-foreground tabular-nums"
                        >
                          {Math.round(zoom * 100)}%
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent sideOffset={6}>
                        Reset zoom to 100%
                      </TooltipContent>
                    </Tooltip>

                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon-xs"
                          onClick={() =>
                            setZoom((z) =>
                              Math.min(4, Number((z * 1.25).toFixed(3))),
                            )
                          }
                          aria-label="Zoom in"
                          className="rounded-md bg-card text-fg-secondary hover:text-foreground"
                        >
                          <Icon icon={ZoomInIcon} size={14} strokeWidth={1.9} />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent sideOffset={6}>Zoom in</TooltipContent>
                    </Tooltip>
                  </ButtonGroup>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon-xs"
                        onClick={() => {
                          fitProofToStage(
                            diff?.width ?? proofA.width,
                            diff?.height ?? proofA.height,
                            viewMode,
                          );
                        }}
                        aria-label="Fit to screen"
                        className="rounded-md bg-card text-fg-secondary hover:text-foreground"
                      >
                        <Icon
                          icon={FitToScreenIcon}
                          size={14}
                          strokeWidth={1.9}
                        />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent sideOffset={6}>
                      Fit to screen
                    </TooltipContent>
                  </Tooltip>
                </div>
              </div>
            </>
          ) : (
            <LabelDiffSplitUploadStage
              proofA={proofA}
              proofB={proofB}
              loadingA={loadingA}
              loadingB={loadingB}
              onUploadA={(file) => void handleUpload("A", file)}
              onUploadB={(file) => void handleUpload("B", file)}
              onClearA={handleClearA}
              onClearB={handleClearB}
              onPageA={(page) => void handleChangePage("A", page)}
              onPageB={(page) => void handleChangePage("B", page)}
              onSwap={handleSwap}
              onLoadSamples={handleLoadSamples}
              stageRef={stageRef}
            />
          )}
        </div>

        {sidebarOpen && (
          <LabelDiffInspector
            proofA={proofA}
            proofB={proofB}
            diff={diff}
            comparing={comparing}
            selectedRegionId={selectedRegionId}
            onSelectRegion={handleSelectRegion}
          />
        )}
      </TileRow>

      <TileSpacerRow />

      <TileRow
        as="section"
        aria-label="Supported proofs and comparison tips"
        splitCenter
        centerClassName="grid grid-cols-1 gap-px sm:grid-cols-2 lg:grid-cols-4"
      >
        {PROOF_TIPS.map((tip, index) => (
          <motion.div
            key={tip.title}
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{
              duration: 0.45,
              ease: EASE_OUT,
              delay: index * 0.06,
            }}
            className="group flex items-start gap-3.5 rounded-tile bg-tile px-5 py-6 sm:px-6 sm:py-7 lg:px-6 lg:py-7"
          >
            <span className="flex shrink-0 rounded-xl border border-separator bg-file-frame p-[3px] shadow-[0_1px_2px_rgba(0,0,0,0.05)] dark:border-edge-2 dark:bg-surface-3">
              <span className="flex size-9 items-center justify-center rounded-[9px] bg-card shadow-[0_1px_3px_rgba(0,0,0,0.1),0_1px_2px_-1px_rgba(0,0,0,0.1)] dark:bg-surface-2">
                <Icon
                  icon={tip.icon}
                  size={18}
                  strokeWidth={1.8}
                  className="shrink-0 text-muted-foreground transition-colors duration-200 ease-out [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-foreground"
                />
              </span>
            </span>
            <div className="flex min-w-0 flex-col gap-1.5">
              <h2 className="text-balance font-ui text-[16px] font-medium leading-[1.375] text-foreground">
                {tip.title}
              </h2>
              <p className="text-pretty font-ui text-[14px] leading-[1.55] text-muted-foreground">
                {tip.body}
              </p>
            </div>
          </motion.div>
        ))}
      </TileRow>

      <TileSpacerRow />
    </MotionConfig>
  );
}
