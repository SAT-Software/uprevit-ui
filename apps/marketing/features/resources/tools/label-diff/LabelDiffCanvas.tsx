"use client";

import * as React from "react";
import { Layers01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { cn } from "@uprevit/ui/lib/utils";
import type {
  CropRect,
  DiffRegion,
  DiffResult,
  DiffViewMode,
  LoadedProof,
} from "./types";

function ImageDataCanvas({
  imageData,
  className,
}: {
  imageData: ImageData;
  className?: string;
}) {
  const ref = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = ref.current;
    if (!canvas) {
      return;
    }
    canvas.width = imageData.width;
    canvas.height = imageData.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }
    ctx.putImageData(imageData, 0, 0);
  }, [imageData]);

  return (
    <canvas
      ref={ref}
      className={cn("block select-none", className)}
      style={{ width: imageData.width, height: imageData.height }}
    />
  );
}

function RegionOverlayBoxes({
  regions,
  selectedRegionId,
  pulseRegionId,
  zoom,
  interactive = true,
  onSelectRegion,
}: {
  regions: DiffRegion[];
  selectedRegionId: number | null;
  pulseRegionId: number | null;
  zoom: number;
  interactive?: boolean;
  onSelectRegion: (id: number) => void;
}) {
  const invScale = 1 / Math.max(0.25, zoom);

  return (
    <>
      {regions.map((region) => {
        const isSelected = selectedRegionId === region.id;
        const isPulsing = pulseRegionId === region.id;
        return (
          <button
            key={region.id}
            type="button"
            tabIndex={interactive ? 0 : -1}
            onPointerDown={(e) => {
              if (interactive) {
                e.stopPropagation();
              }
            }}
            onClick={(e) => {
              if (!interactive) {
                return;
              }
              e.stopPropagation();
              onSelectRegion(region.id);
            }}
            aria-label={`Focus change region ${region.id} (${region.locationLabel})`}
            style={{
              left: region.x,
              top: region.y,
              width: region.width,
              height: region.height,
              borderWidth: Math.max(1.5, (isSelected ? 2.5 : 1.75) * invScale),
            }}
            className={cn(
              "absolute rounded-[2px] border transition-shadow outline-none",
              interactive ? "cursor-pointer" : "pointer-events-none",
              isSelected
                ? "border-primary bg-primary/[0.08] shadow-[0_0_0_4px_rgba(127,34,254,0.22)]"
                : "border-destructive bg-transparent hover:bg-destructive/[0.06]",
              isPulsing && "animate-pulse",
            )}
          >
            <span
              style={{
                transform: `translate(-45%, -45%) scale(${invScale})`,
                transformOrigin: "top left",
              }}
              className={cn(
                "pointer-events-none absolute left-0 top-0 inline-flex size-5 items-center justify-center rounded-full font-mono text-[10px] font-semibold text-white shadow-sm",
                isSelected ? "bg-primary" : "bg-destructive",
              )}
            >
              {region.id}
            </span>
          </button>
        );
      })}
    </>
  );
}

export interface LabelDiffCanvasProps {
  proofA: LoadedProof | null;
  proofB: LoadedProof | null;
  diff: DiffResult | null;
  comparing: boolean;
  viewMode: DiffViewMode;
  zoom: number;
  pan: { x: number; y: number };
  onZoomChange: (nextZoom: number) => void;
  onPanChange: (nextPan: { x: number; y: number }) => void;
  selectedRegionId: number | null;
  pulseRegionId: number | null;
  onSelectRegion: (regionId: number) => void;
  isCropping: boolean;
  cropRect: CropRect | null;
  onCommitCrop: (rect: CropRect) => void;
  flickerShowB: boolean;
  onLoadSamples: () => void;
  stageRef: React.RefObject<HTMLDivElement | null>;
}

export function LabelDiffCanvas({
  proofA,
  proofB,
  diff,
  comparing,
  viewMode,
  zoom,
  pan,
  onZoomChange,
  onPanChange,
  selectedRegionId,
  pulseRegionId,
  onSelectRegion,
  isCropping,
  cropRect,
  onCommitCrop,
  flickerShowB,
  onLoadSamples,
  stageRef,
}: LabelDiffCanvasProps) {
  const [curtainPct, setCurtainPct] = React.useState(50);
  const [isDraggingPan, setIsDraggingPan] = React.useState(false);
  const [draftCrop, setDraftCrop] = React.useState<CropRect | null>(null);

  const panStartRef = React.useRef<{
    clientX: number;
    clientY: number;
    panX: number;
    panY: number;
  } | null>(null);

  const cropStartRef = React.useRef<{ x: number; y: number } | null>(null);
  const proofContainerRef = React.useRef<HTMLDivElement>(null);
  const draggingCurtainRef = React.useRef(false);

  const width = diff?.width ?? proofA?.width ?? 0;
  const height = diff?.height ?? proofA?.height ?? 0;

  const clientToProofCoords = React.useCallback(
    (clientX: number, clientY: number) => {
      const container = proofContainerRef.current;
      if (!container || width === 0 || height === 0) {
        return null;
      }
      const rect = container.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * width;
      const y = ((clientY - rect.top) / rect.height) * height;
      return {
        x: Math.max(0, Math.min(width, x)),
        y: Math.max(0, Math.min(height, y)),
      };
    },
    [width, height],
  );

  React.useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !proofA || !proofB) {
      return;
    }
    const handleNativeWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) {
        return;
      }
      event.preventDefault();
      const factor = event.deltaY < 0 ? 1.12 : 0.89;
      const next = Math.max(
        0.2,
        Math.min(4, Number((zoom * factor).toFixed(3))),
      );
      onZoomChange(next);
    };
    stage.addEventListener("wheel", handleNativeWheel, { passive: false });
    return () => {
      stage.removeEventListener("wheel", handleNativeWheel);
    };
  }, [stageRef, proofA, proofB, zoom, onZoomChange]);

  const handleStagePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!proofA || !proofB || draggingCurtainRef.current) {
      return;
    }

    if (isCropping && viewMode !== "side-by-side") {
      const pt = clientToProofCoords(event.clientX, event.clientY);
      if (!pt) {
        return;
      }
      cropStartRef.current = pt;
      setDraftCrop({ x: pt.x, y: pt.y, width: 0, height: 0 });
      event.currentTarget.setPointerCapture(event.pointerId);
      return;
    }

    if (
      event.target instanceof Element &&
      event.target.closest("button")
    ) {
      return;
    }

    panStartRef.current = {
      clientX: event.clientX,
      clientY: event.clientY,
      panX: pan.x,
      panY: pan.y,
    };
    setIsDraggingPan(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleStagePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (draggingCurtainRef.current) {
      const container = proofContainerRef.current;
      if (!container) {
        return;
      }
      const rect = container.getBoundingClientRect();
      const pct = ((event.clientX - rect.left) / rect.width) * 100;
      setCurtainPct(Math.max(0, Math.min(100, pct)));
      return;
    }

    if (cropStartRef.current) {
      const pt = clientToProofCoords(event.clientX, event.clientY);
      if (!pt) {
        return;
      }
      const start = cropStartRef.current;
      setDraftCrop({
        x: Math.min(start.x, pt.x),
        y: Math.min(start.y, pt.y),
        width: Math.abs(pt.x - start.x),
        height: Math.abs(pt.y - start.y),
      });
      return;
    }

    if (panStartRef.current) {
      const dx = event.clientX - panStartRef.current.clientX;
      const dy = event.clientY - panStartRef.current.clientY;
      onPanChange({
        x: panStartRef.current.panX + dx,
        y: panStartRef.current.panY + dy,
      });
    }
  };

  const handleStagePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (draggingCurtainRef.current) {
      draggingCurtainRef.current = false;
      return;
    }

    if (cropStartRef.current) {
      cropStartRef.current = null;
      if (draftCrop && draftCrop.width >= 24 && draftCrop.height >= 24) {
        onCommitCrop({
          x: Math.round(draftCrop.x),
          y: Math.round(draftCrop.y),
          width: Math.round(draftCrop.width),
          height: Math.round(draftCrop.height),
        });
      }
      setDraftCrop(null);
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
      return;
    }

    if (panStartRef.current) {
      panStartRef.current = null;
      setIsDraggingPan(false);
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    }
  };

  const activeCrop = draftCrop ?? cropRect;
  const showCropFrame = Boolean(activeCrop && (isCropping || cropRect));

  if (!proofA || !proofB) {
    return (
      <div
        ref={stageRef}
        className="relative flex min-h-[500px] flex-1 items-center justify-center overflow-hidden bg-file-frame p-6 lg:min-h-[540px]"
      >
        <div
          aria-hidden="true"
          className="tile-dots pointer-events-none absolute inset-0 opacity-50"
        />
        <div className="relative z-10 flex max-w-[380px] flex-col items-center rounded-lg border border-border bg-card p-6 text-center shadow-xs">
          <span className="flex rounded-xl border border-separator bg-file-frame p-[3px] shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
            <span className="flex size-10 items-center justify-center rounded-[9px] bg-card shadow-[0_1px_3px_rgba(0,0,0,0.1)]">
              <Icon
                icon={Layers01Icon}
                size={19}
                strokeWidth={1.8}
                className="text-muted-foreground"
              />
            </span>
          </span>
          <h2 className="mt-4 font-sans text-[18px] font-medium tracking-[-0.02em] text-foreground">
            {proofA || proofB
              ? "Add the second label proof to compare"
              : "Drop two label proofs above to begin"}
          </h2>
          <p className="mt-1.5 font-ui text-body-s leading-[19px] text-muted-foreground">
            Compare print-ready PDFs or raster label exports locally with
            automatic offset alignment and pixel-level inspection.
          </p>
          <button
            type="button"
            onClick={onLoadSamples}
            className="mt-5 inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-sm border border-stroke-strong bg-card px-3.5 font-ui text-[13px] font-medium text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors hover:bg-surface-hover active:scale-[0.98]"
          >
            <Icon icon={Layers01Icon} size={14} strokeWidth={1.9} />
            Load sample labels
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={stageRef}
      onPointerDown={handleStagePointerDown}
      onPointerMove={handleStagePointerMove}
      onPointerUp={handleStagePointerUp}
      onPointerCancel={handleStagePointerUp}
      className={cn(
        "relative flex min-h-[500px] flex-1 select-none items-center justify-center overflow-hidden bg-file-frame lg:min-h-[540px]",
        isCropping && viewMode !== "side-by-side"
          ? "cursor-crosshair"
          : isDraggingPan
            ? "cursor-grabbing"
            : "cursor-grab",
      )}
    >
      <div
        aria-hidden="true"
        className="tile-dots pointer-events-none absolute inset-0 opacity-50"
      />

      {comparing && (
        <div className="pointer-events-none absolute right-3 top-3 z-30 inline-flex items-center gap-1.5 rounded-sm border border-border bg-card/95 px-2.5 py-1 font-mono text-[11px] text-foreground shadow-xs backdrop-blur-xs">
          <span className="size-1.5 animate-pulse rounded-full bg-primary" />
          Comparing…
        </div>
      )}

      {isCropping && (
        <div className="pointer-events-none absolute left-1/2 top-3 z-30 -translate-x-1/2 rounded-sm border border-primary/30 bg-primary-soft px-3 py-1 font-ui text-[12px] font-medium text-primary-700 shadow-xs">
          Drag a rectangle over the label to exclude title blocks or bleed marks
        </div>
      )}

      {viewMode === "side-by-side" ? (
        <div className="relative z-10 grid h-full min-h-[500px] w-full grid-cols-2 divide-x divide-border lg:min-h-[540px]">
          <div className="relative flex items-center justify-center overflow-hidden">
            <span className="pointer-events-none absolute left-3 top-3 z-20 rounded-xs bg-invert/85 px-2 py-0.5 font-mono text-[10px] font-medium text-invert-foreground backdrop-blur-xs">
              REV A · BASELINE
            </span>
            <div
              style={{
                width,
                height,
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                transformOrigin: "center center",
              }}
              className="relative shrink-0 bg-card shadow-md ring-1 ring-border"
            >
              <ImageDataCanvas imageData={proofA.imageData} />
              {diff && (
                <RegionOverlayBoxes
                  regions={diff.regions}
                  selectedRegionId={selectedRegionId}
                  pulseRegionId={pulseRegionId}
                  zoom={zoom}
                  onSelectRegion={onSelectRegion}
                />
              )}
            </div>
          </div>

          <div className="relative flex items-center justify-center overflow-hidden">
            <span className="pointer-events-none absolute left-3 top-3 z-20 rounded-xs bg-primary/90 px-2 py-0.5 font-mono text-[10px] font-medium text-primary-foreground backdrop-blur-xs">
              REV B · ALIGNED
            </span>
            <div
              style={{
                width,
                height,
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                transformOrigin: "center center",
              }}
              className="relative shrink-0 bg-card shadow-md ring-1 ring-border"
            >
              <ImageDataCanvas
                imageData={diff ? diff.alignedBImageData : proofB.imageData}
              />
              {diff && (
                <RegionOverlayBoxes
                  regions={diff.regions}
                  selectedRegionId={selectedRegionId}
                  pulseRegionId={pulseRegionId}
                  zoom={zoom}
                  onSelectRegion={onSelectRegion}
                />
              )}
            </div>
          </div>
        </div>
      ) : (
        <>
          {viewMode === "flicker" && (
            <div className="pointer-events-none absolute left-3 top-3 z-20 inline-flex items-center gap-1.5 rounded-xs bg-invert/85 px-2.5 py-1 font-mono text-[10.5px] font-medium text-invert-foreground backdrop-blur-xs">
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  flickerShowB ? "bg-primary-300" : "bg-white",
                )}
              />
              Showing: {flickerShowB ? "Rev B (Aligned)" : "Rev A (Baseline)"}
            </div>
          )}

          {viewMode === "overlay" && (
            <>
              <span className="pointer-events-none absolute left-3 top-3 z-20 rounded-xs bg-invert/85 px-2 py-0.5 font-mono text-[10px] font-medium text-invert-foreground backdrop-blur-xs">
                REV A · LEFT
              </span>
              <span className="pointer-events-none absolute right-3 top-3 z-20 rounded-xs bg-primary/90 px-2 py-0.5 font-mono text-[10px] font-medium text-primary-foreground backdrop-blur-xs">
                REV B · RIGHT
              </span>
            </>
          )}

          <div
            ref={proofContainerRef}
            style={{
              width,
              height,
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: "center center",
            }}
            className="relative z-10 shrink-0 bg-card shadow-md ring-1 ring-border"
          >
            {viewMode === "diff" && diff && (
              <>
                <ImageDataCanvas imageData={diff.diffImageData} />
                <RegionOverlayBoxes
                  regions={diff.regions}
                  selectedRegionId={selectedRegionId}
                  pulseRegionId={pulseRegionId}
                  zoom={zoom}
                  interactive={!isCropping}
                  onSelectRegion={onSelectRegion}
                />
              </>
            )}

            {viewMode === "diff" && !diff && (
              <ImageDataCanvas imageData={proofA.imageData} />
            )}

            {viewMode === "overlay" && (
              <>
                <ImageDataCanvas imageData={proofA.imageData} />
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    clipPath: `inset(0 0 0 ${curtainPct}%)`,
                  }}
                >
                  <ImageDataCanvas
                    imageData={diff ? diff.alignedBImageData : proofB.imageData}
                  />
                </div>
                <div
                  role="slider"
                  aria-label="Overlay comparison split position"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(curtainPct)}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowLeft") {
                      setCurtainPct((p) => Math.max(0, p - 2));
                    } else if (e.key === "ArrowRight") {
                      setCurtainPct((p) => Math.min(100, p + 2));
                    }
                  }}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    draggingCurtainRef.current = true;
                    stageRef.current?.setPointerCapture(e.pointerId);
                  }}
                  style={{ left: `${curtainPct}%` }}
                  className="absolute inset-y-0 z-20 -ml-3 flex w-6 cursor-ew-resize items-center justify-center"
                >
                  <span className="h-full w-0.5 bg-primary shadow-[0_0_8px_rgba(127,34,254,0.45)]" />
                  <span
                    style={{
                      transform: `scale(${1 / Math.max(0.25, zoom)})`,
                    }}
                    className="absolute inline-flex size-8 items-center justify-center rounded-full border border-primary bg-card font-mono text-[10px] font-bold text-primary shadow-md"
                  >
                    ⇄
                  </span>
                </div>
              </>
            )}

            {viewMode === "flicker" && (
              <ImageDataCanvas
                imageData={
                  flickerShowB && diff
                    ? diff.alignedBImageData
                    : flickerShowB
                      ? proofB.imageData
                      : proofA.imageData
                }
              />
            )}

            {showCropFrame && activeCrop && (
              <div className="pointer-events-none absolute inset-0 z-20">
                <div
                  style={{
                    left: activeCrop.x,
                    top: activeCrop.y,
                    width: activeCrop.width,
                    height: activeCrop.height,
                    boxShadow: "0 0 0 9999px rgba(23, 23, 23, 0.25)",
                    borderWidth: Math.max(1.5, 2 / Math.max(0.25, zoom)),
                  }}
                  className="absolute border-dashed border-primary bg-transparent"
                />
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
