"use client";

import * as React from "react";
import { ArrowDataTransferHorizontalIcon } from "@hugeicons/core-free-icons";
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
                ? "border-foreground bg-foreground/[0.08] shadow-[0_0_0_4px_rgba(23,23,23,0.18)]"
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
                "pointer-events-none absolute left-0 top-0 inline-flex size-5 items-center justify-center rounded-full font-ui text-[10.5px] font-semibold tabular-nums shadow-sm",
                isSelected
                  ? "bg-foreground text-background"
                  : "bg-destructive text-white",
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
  proofA: LoadedProof;
  proofB: LoadedProof;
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

  const handleStagePointerDown = (
    event: React.PointerEvent<HTMLDivElement>,
  ) => {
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

    if (event.target instanceof Element && event.target.closest("button")) {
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

  const handleStagePointerMove = (
    event: React.PointerEvent<HTMLDivElement>,
  ) => {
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
        <div className="pointer-events-none absolute right-3 top-3 z-30 inline-flex items-center gap-1.5 rounded-md border border-border bg-card/95 px-2.5 py-1 font-ui text-[12px] font-medium text-foreground shadow-xs backdrop-blur-xs">
          <span className="size-1.5 animate-pulse rounded-full bg-foreground" />
          Comparing…
        </div>
      )}

      {isCropping && (
        <div className="pointer-events-none absolute left-1/2 top-3 z-30 -translate-x-1/2 rounded-md border border-border bg-card/95 px-3 py-1 font-ui text-[12px] font-medium text-foreground shadow-xs backdrop-blur-xs">
          Drag a rectangle over the label to exclude title blocks or bleed marks
        </div>
      )}

      {viewMode === "side-by-side" ? (
        <div className="relative z-10 grid h-full min-h-[500px] w-full grid-cols-2 divide-x divide-border lg:min-h-[540px]">
          <div className="relative flex items-center justify-center overflow-hidden">
            <span className="pointer-events-none absolute left-3 top-3 z-20 rounded-md border border-border bg-card/90 px-2 py-0.5 font-ui text-[11px] font-medium text-foreground shadow-2xs backdrop-blur-xs">
              Rev A · Baseline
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
            <span className="pointer-events-none absolute left-3 top-3 z-20 rounded-md bg-invert/90 px-2 py-0.5 font-ui text-[11px] font-medium text-invert-foreground shadow-2xs backdrop-blur-xs">
              Rev B · Aligned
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
            <div className="pointer-events-none absolute left-3 top-3 z-20 inline-flex items-center gap-1.5 rounded-md border border-border bg-card/95 px-2.5 py-1 font-ui text-[11.5px] font-medium text-foreground shadow-2xs backdrop-blur-xs">
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  flickerShowB ? "bg-foreground" : "bg-muted-foreground",
                )}
              />
              Showing: {flickerShowB ? "Rev B (Aligned)" : "Rev A (Baseline)"}
            </div>
          )}

          {viewMode === "overlay" && (
            <>
              <span className="pointer-events-none absolute left-3 top-3 z-20 rounded-md border border-border bg-card/90 px-2 py-0.5 font-ui text-[11px] font-medium text-foreground shadow-2xs backdrop-blur-xs">
                Rev A · Left
              </span>
              <span className="pointer-events-none absolute right-3 top-3 z-20 rounded-md bg-invert/90 px-2 py-0.5 font-ui text-[11px] font-medium text-invert-foreground shadow-2xs backdrop-blur-xs">
                Rev B · Right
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
                  <span className="h-full w-0.5 bg-foreground shadow-[0_0_8px_rgba(23,23,23,0.3)]" />
                  <span
                    style={{
                      transform: `scale(${1 / Math.max(0.25, zoom)})`,
                    }}
                    className="absolute inline-flex size-8 items-center justify-center rounded-full border border-foreground bg-card text-foreground shadow-md"
                  >
                    <Icon
                      icon={ArrowDataTransferHorizontalIcon}
                      size={14}
                      strokeWidth={2}
                    />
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
                  className="absolute border-dashed border-foreground bg-transparent"
                />
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
