"use client";

import * as React from "react";
import {
  ArrowDataTransferHorizontalIcon,
  ArrowLeft02Icon,
  ArrowRight02Icon,
  Cancel01Icon,
  Upload01Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { cn } from "@uprevit/ui/lib/utils";
import { TileRow } from "@/components/TileGrid";
import type { LoadedProof } from "./types";

function ProofThumb({ proof }: { proof: LoadedProof }) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const size = 44;
    canvas.width = size * 2;
    canvas.height = size * 2;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }

    const srcCanvas = document.createElement("canvas");
    srcCanvas.width = proof.width;
    srcCanvas.height = proof.height;
    const srcCtx = srcCanvas.getContext("2d");
    if (!srcCtx) {
      return;
    }
    srcCtx.putImageData(proof.imageData, 0, 0);

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const scale = Math.min(
      canvas.width / proof.width,
      canvas.height / proof.height,
    );
    const drawW = proof.width * scale;
    const drawH = proof.height * scale;
    const dx = (canvas.width - drawW) / 2;
    const dy = (canvas.height - drawH) / 2;
    ctx.drawImage(srcCanvas, dx, dy, drawW, drawH);
  }, [proof]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="size-11 shrink-0 rounded-xs border border-separator bg-file-frame object-contain"
    />
  );
}

interface DropSlotProps {
  role: "A" | "B";
  proof: LoadedProof | null;
  loading: boolean;
  onSelectFile: (file: File) => void;
  onClear: () => void;
  onChangePage: (page: number) => void;
}

function DropSlot({
  role,
  proof,
  loading,
  onSelectFile,
  onClear,
  onChangePage,
}: DropSlotProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = React.useState(false);

  const isRevA = role === "A";
  const labelText = isRevA ? "BASELINE · REV A" : "REVISED · REV B";
  const badgeText = isRevA ? "REV A" : "REV B";

  const handleFileList = (files: FileList | null) => {
    if (!files || files.length === 0) {
      return;
    }
    const file = files[0];
    if (file) {
      onSelectFile(file);
    }
  };

  return (
    <div className="rounded-tile bg-tile px-4 py-3.5 sm:px-5 lg:px-6 lg:py-4">
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,image/png,image/jpeg,image/webp,.pdf,.png,.jpg,.jpeg,.webp"
        className="sr-only"
        aria-label={`Upload ${labelText}`}
        onChange={(event) => {
          handleFileList(event.target.files);
          event.target.value = "";
        }}
      />

      {proof ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            handleFileList(e.dataTransfer.files);
          }}
          className={cn(
            "flex min-h-[76px] items-center justify-between gap-3 rounded-md border bg-card px-3.5 py-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors",
            dragging ? "border-primary bg-primary-soft/40" : "border-border",
          )}
        >
          <div className="flex min-w-0 items-center gap-3">
            <ProofThumb proof={proof} />
            <div className="flex min-w-0 flex-col gap-1">
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "inline-flex shrink-0 items-center rounded-xs px-1.5 py-0.5 font-mono text-[10px] font-medium",
                    isRevA
                      ? "bg-muted text-fg-secondary"
                      : "bg-primary-soft text-primary-700",
                  )}
                >
                  {badgeText}
                </span>
                <span
                  title={proof.fileName}
                  className="truncate font-ui text-body-s font-medium text-foreground"
                >
                  {proof.fileName}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-1.5 font-mono text-[11px] text-muted-foreground tabular-nums">
                <span>
                  {proof.width} × {proof.height} px
                </span>
                {proof.dpi && (
                  <>
                    <span>·</span>
                    <span>{proof.dpi} DPI</span>
                  </>
                )}
                <span>·</span>
                <span className="uppercase">{proof.kind}</span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {proof.pageCount > 1 && (
              <div className="inline-flex h-7 items-center rounded-sm border border-border bg-subtle">
                <button
                  type="button"
                  disabled={loading || proof.currentPage <= 1}
                  onClick={() => onChangePage(proof.currentPage - 1)}
                  aria-label={`Previous page for ${badgeText}`}
                  className="inline-flex size-7 cursor-pointer items-center justify-center text-fg-secondary transition-colors hover:bg-surface-hover hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Icon icon={ArrowLeft02Icon} size={12} strokeWidth={2} />
                </button>
                <span className="px-2 font-mono text-[11px] text-foreground tabular-nums">
                  {proof.currentPage}/{proof.pageCount}
                </span>
                <button
                  type="button"
                  disabled={loading || proof.currentPage >= proof.pageCount}
                  onClick={() => onChangePage(proof.currentPage + 1)}
                  aria-label={`Next page for ${badgeText}`}
                  className="inline-flex size-7 cursor-pointer items-center justify-center text-fg-secondary transition-colors hover:bg-surface-hover hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Icon icon={ArrowRight02Icon} size={12} strokeWidth={2} />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={loading}
              className="inline-flex h-7 cursor-pointer items-center rounded-sm border border-border bg-card px-2 font-ui text-[11.5px] font-medium text-fg-secondary transition-colors hover:bg-surface-hover hover:text-foreground disabled:opacity-50"
            >
              Replace
            </button>

            <button
              type="button"
              onClick={onClear}
              disabled={loading}
              aria-label={`Remove ${badgeText}`}
              title={`Remove ${badgeText}`}
              className="inline-flex size-7 cursor-pointer items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground disabled:opacity-50"
            >
              <Icon icon={Cancel01Icon} size={14} strokeWidth={2} />
            </button>
          </div>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            handleFileList(e.dataTransfer.files);
          }}
          className={cn(
            "flex min-h-[76px] cursor-pointer items-center justify-between gap-4 rounded-md border border-dashed px-4 py-3 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
            dragging
              ? "border-primary bg-primary-soft/60"
              : "border-stroke-strong bg-subtle/60 hover:border-primary/50 hover:bg-primary-soft/30",
          )}
        >
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-md border border-border bg-card text-muted-foreground">
              <Icon icon={Upload01Icon} size={16} strokeWidth={1.8} />
            </span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="font-mono text-[10px] uppercase tracking-label text-faint-foreground">
                {labelText}
              </span>
              <span className="truncate font-ui text-body-s font-medium text-foreground">
                {loading
                  ? "Rendering proof locally…"
                  : "Drop PDF, PNG, JPG, or WebP — or click to browse"}
              </span>
            </div>
          </div>

          <span className="inline-flex h-7 shrink-0 items-center rounded-sm border border-border bg-card px-2.5 font-ui text-[12px] font-medium text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            Browse
          </span>
        </div>
      )}
    </div>
  );
}

export interface LabelDiffDropzoneProps {
  proofA: LoadedProof | null;
  proofB: LoadedProof | null;
  loadingA: boolean;
  loadingB: boolean;
  syncPages: boolean;
  onToggleSyncPages: () => void;
  onUploadA: (file: File) => void;
  onUploadB: (file: File) => void;
  onClearA: () => void;
  onClearB: () => void;
  onPageA: (page: number) => void;
  onPageB: (page: number) => void;
  onSwap: () => void;
  onClearBoth: () => void;
}

export function LabelDiffDropzone({
  proofA,
  proofB,
  loadingA,
  loadingB,
  syncPages,
  onToggleSyncPages,
  onUploadA,
  onUploadB,
  onClearA,
  onClearB,
  onPageA,
  onPageB,
  onSwap,
  onClearBoth,
}: LabelDiffDropzoneProps) {
  const hasAny = Boolean(proofA || proofB);
  const bothMultiPage =
    Boolean(proofA && proofA.pageCount > 1) &&
    Boolean(proofB && proofB.pageCount > 1);

  return (
    <TileRow
      splitCenter
      centerClassName="grid grid-cols-1 gap-px lg:grid-cols-[minmax(0,1fr)_52px_minmax(0,1fr)]"
    >
      <DropSlot
        role="A"
        proof={proofA}
        loading={loadingA}
        onSelectFile={onUploadA}
        onClear={onClearA}
        onChangePage={onPageA}
      />

      <div className="flex flex-row items-center justify-center gap-1.5 rounded-tile bg-tile p-2 lg:flex-col">
        <button
          type="button"
          disabled={!hasAny}
          onClick={onSwap}
          title="Swap Rev A and Rev B"
          aria-label="Swap Rev A and Rev B"
          className="inline-flex size-8 cursor-pointer items-center justify-center rounded-sm border border-border bg-card text-fg-secondary shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors hover:bg-surface-hover hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Icon
            icon={ArrowDataTransferHorizontalIcon}
            size={14}
            strokeWidth={1.9}
          />
        </button>

        {bothMultiPage && (
          <button
            type="button"
            onClick={onToggleSyncPages}
            title={
              syncPages
                ? "Page stepping synced between Rev A and Rev B"
                : "Page stepping independent"
            }
            aria-label="Toggle synced page stepping"
            className={cn(
              "inline-flex h-6 cursor-pointer items-center justify-center rounded-xs border px-1 font-mono text-[9.5px] font-medium transition-colors",
              syncPages
                ? "border-primary/30 bg-primary-soft text-primary-700"
                : "border-border bg-card text-muted-foreground hover:bg-surface-hover",
            )}
          >
            Sync
          </button>
        )}

        <button
          type="button"
          disabled={!hasAny}
          onClick={onClearBoth}
          title="Clear both files"
          aria-label="Clear both files"
          className="inline-flex size-8 cursor-pointer items-center justify-center rounded-sm border border-transparent text-muted-foreground transition-colors hover:bg-destructive-soft hover:text-destructive-strong disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Icon icon={Cancel01Icon} size={14} strokeWidth={2} />
        </button>
      </div>

      <DropSlot
        role="B"
        proof={proofB}
        loading={loadingB}
        onSelectFile={onUploadB}
        onClear={onClearB}
        onChangePage={onPageB}
      />
    </TileRow>
  );
}
