"use client";

import * as React from "react";
import {
  ArrowDataTransferHorizontalIcon,
  ArrowLeft02Icon,
  ArrowRight02Icon,
  Delete02Icon,
  Layers01Icon,
  Upload01Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { cn } from "@uprevit/ui/lib/utils";
import type { LoadedProof } from "./types";

const ACCEPTED_FILE_TYPES =
  "application/pdf,image/png,image/jpeg,image/webp,.pdf,.png,.jpg,.jpeg,.webp";

function formatProofMeta(proof: LoadedProof): string {
  const parts = [
    `${proof.width} × ${proof.height} px`,
    proof.dpi ? `${proof.dpi} DPI` : null,
    proof.kind === "pdf" ? "PDF" : "Image",
  ].filter(Boolean);
  return parts.join(" · ");
}

interface SplitDropPaneProps {
  role: "A" | "B";
  proof: LoadedProof | null;
  loading: boolean;
  onSelectFile: (file: File) => void;
  onClear: () => void;
  onChangePage: (page: number) => void;
}

function SplitDropPane({
  role,
  proof,
  loading,
  onSelectFile,
  onClear,
  onChangePage,
}: SplitDropPaneProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = React.useState(false);

  const isRevA = role === "A";
  const badgeText = isRevA ? "Rev A" : "Rev B";
  const roleSubtitle = isRevA ? "Baseline" : "Revised";
  const heading = isRevA ? "Upload baseline proof" : "Upload revised proof";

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
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setDragging(false);
        }
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        handleFileList(e.dataTransfer.files);
      }}
      className="relative flex min-h-[260px] flex-1 flex-col items-center justify-center p-5 sm:p-7 lg:min-h-[470px] lg:p-9"
    >
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_FILE_TYPES}
        className="sr-only"
        aria-label={`Upload ${badgeText} ${roleSubtitle} proof`}
        onChange={(event) => {
          handleFileList(event.target.files);
          event.target.value = "";
        }}
      />

      {proof ? (
        <div
          className={cn(
            "flex w-full max-w-[340px] flex-col items-center rounded-xl border bg-card p-5 text-center shadow-xs transition-[border-color,background-color,transform] duration-150",
            dragging ? "scale-[0.992] border-foreground/40 bg-subtle" : "border-border",
          )}
        >
          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                "inline-flex items-center rounded-[5px] px-1.5 py-0.5 font-ui text-[11px] font-medium leading-3.5",
                isRevA
                  ? "bg-muted text-muted-foreground"
                  : "bg-surface-selected text-foreground",
              )}
            >
              {badgeText}
            </span>
            <span className="font-ui text-[12px] text-muted-foreground">
              {roleSubtitle}
            </span>
          </div>

          <div className="mt-3.5 flex h-[168px] w-full items-center justify-center overflow-hidden rounded-lg border border-separator bg-file-frame p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={proof.thumbnailUrl}
              alt={`${badgeText} preview`}
              className="max-h-full max-w-full rounded-[3px] object-contain shadow-2xs"
            />
          </div>

          <p
            title={proof.fileName}
            className="mt-3 max-w-full truncate font-ui text-[13.5px] font-medium text-foreground"
          >
            {proof.fileName}
          </p>
          <p className="mt-0.5 font-ui text-[12px] text-muted-foreground tabular-nums">
            {formatProofMeta(proof)}
          </p>

          {proof.pageCount > 1 && (
            <div className="mt-3 inline-flex h-7 items-center rounded-md border border-border bg-subtle px-0.5">
              <Button
                type="button"
                variant="ghost"
                size="icon-2xs"
                disabled={loading || proof.currentPage <= 1}
                onClick={() => onChangePage(proof.currentPage - 1)}
                aria-label={`Previous page for ${badgeText}`}
                className="size-6 rounded-sm text-muted-foreground hover:text-foreground"
              >
                <Icon icon={ArrowLeft02Icon} size={12} strokeWidth={2} />
              </Button>
              <span className="px-2 font-ui text-[11.5px] font-medium text-foreground tabular-nums">
                Page {proof.currentPage} / {proof.pageCount}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon-2xs"
                disabled={loading || proof.currentPage >= proof.pageCount}
                onClick={() => onChangePage(proof.currentPage + 1)}
                aria-label={`Next page for ${badgeText}`}
                className="size-6 rounded-sm text-muted-foreground hover:text-foreground"
              >
                <Icon icon={ArrowRight02Icon} size={12} strokeWidth={2} />
              </Button>
            </div>
          )}

          <div className="mt-4 flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={loading}
              onClick={() => inputRef.current?.click()}
              className="h-7 rounded-md bg-card px-3 font-ui text-[12px] active:scale-[0.97]"
            >
              Replace file
            </Button>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="destructive"
                  size="icon-xs"
                  disabled={loading}
                  onClick={onClear}
                  aria-label={`Remove ${badgeText}`}
                  className="rounded-md active:scale-[0.97]"
                >
                  <Icon icon={Delete02Icon} size={13} strokeWidth={1.9} />
                </Button>
              </TooltipTrigger>
              <TooltipContent sideOffset={6}>Remove {badgeText}</TooltipContent>
            </Tooltip>
          </div>
        </div>
      ) : (
        <div
          onClick={(e) => {
            if (
              e.target instanceof Element &&
              e.target.closest("button")
            ) {
              return;
            }
            inputRef.current?.click();
          }}
          className={cn(
            "group flex w-full max-w-[340px] cursor-pointer flex-col items-center rounded-xl border border-dashed px-6 py-8 text-center transition-[border-color,background-color,box-shadow,transform] duration-150",
            dragging
              ? "scale-[0.992] border-foreground/45 bg-card shadow-sm"
              : "border-stroke-strong bg-card/85 hover:border-foreground/30 hover:bg-card hover:shadow-xs",
          )}
        >
          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                "inline-flex items-center rounded-[5px] px-1.5 py-0.5 font-ui text-[11px] font-medium leading-3.5",
                isRevA
                  ? "bg-muted text-muted-foreground"
                  : "bg-surface-selected text-foreground",
              )}
            >
              {badgeText}
            </span>
            <span className="font-ui text-[12px] text-muted-foreground">
              {roleSubtitle}
            </span>
          </div>

          <span className="mt-4 flex rounded-xl border border-separator bg-file-frame p-[3px] shadow-[0_1px_2px_rgba(0,0,0,0.05)] dark:border-edge-2 dark:bg-surface-3">
            <span className="flex size-10 items-center justify-center rounded-[9px] bg-card text-muted-foreground shadow-[0_1px_3px_rgba(0,0,0,0.08)] transition-colors duration-150 group-hover:text-foreground dark:bg-surface-2">
              <Icon icon={Upload01Icon} size={18} strokeWidth={1.8} />
            </span>
          </span>

          <h2 className="mt-4 font-sans text-[17px] font-medium leading-[1.25] tracking-[-0.02em] text-foreground">
            {loading ? "Rendering proof locally…" : heading}
          </h2>
          <p className="mt-1 max-w-[230px] font-ui text-body-s leading-[19px] text-muted-foreground">
            Drop a PDF, PNG, JPG, or WebP here to compare locally
          </p>

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={loading}
            onClick={() => inputRef.current?.click()}
            className="mt-5 h-8 rounded-md bg-card px-3.5 font-ui text-[12.5px] shadow-[0_1px_2px_rgba(0,0,0,0.03)] active:scale-[0.97]"
          >
            Choose file
          </Button>
        </div>
      )}
    </div>
  );
}

export interface LabelDiffSplitUploadStageProps {
  proofA: LoadedProof | null;
  proofB: LoadedProof | null;
  loadingA: boolean;
  loadingB: boolean;
  onUploadA: (file: File) => void;
  onUploadB: (file: File) => void;
  onClearA: () => void;
  onClearB: () => void;
  onPageA: (page: number) => void;
  onPageB: (page: number) => void;
  onSwap: () => void;
  onLoadSamples: () => void;
  stageRef: React.RefObject<HTMLDivElement | null>;
}

export function LabelDiffSplitUploadStage({
  proofA,
  proofB,
  loadingA,
  loadingB,
  onUploadA,
  onUploadB,
  onClearA,
  onClearB,
  onPageA,
  onPageB,
  onSwap,
  onLoadSamples,
  stageRef,
}: LabelDiffSplitUploadStageProps) {
  const hasOneProof = Boolean(proofA || proofB);

  return (
    <div
      ref={stageRef}
      className="relative flex min-h-[520px] flex-1 flex-col overflow-hidden bg-file-frame lg:min-h-[580px]"
    >
      <div
        aria-hidden="true"
        className="tile-dots pointer-events-none absolute inset-0 opacity-50"
      />

      <div className="relative z-10 grid flex-1 grid-cols-1 divide-y divide-separator md:grid-cols-2 md:divide-x md:divide-y-0">
        <SplitDropPane
          role="A"
          proof={proofA}
          loading={loadingA}
          onSelectFile={onUploadA}
          onClear={onClearA}
          onChangePage={onPageA}
        />

        <div className="pointer-events-none absolute left-1/2 top-1/2 z-20 hidden -translate-x-1/2 -translate-y-1/2 md:block">
          {hasOneProof ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="icon-xs"
                  onClick={onSwap}
                  aria-label="Swap Rev A and Rev B"
                  className="pointer-events-auto size-8 rounded-full bg-card text-fg-secondary shadow-xs hover:text-foreground active:scale-[0.95]"
                >
                  <Icon
                    icon={ArrowDataTransferHorizontalIcon}
                    size={14}
                    strokeWidth={1.9}
                  />
                </Button>
              </TooltipTrigger>
              <TooltipContent sideOffset={6}>Swap Rev A and Rev B</TooltipContent>
            </Tooltip>
          ) : (
            <span className="inline-flex size-8 items-center justify-center rounded-full border border-border bg-card font-ui text-[11px] font-medium text-muted-foreground shadow-2xs">
              vs
            </span>
          )}
        </div>

        <SplitDropPane
          role="B"
          proof={proofB}
          loading={loadingB}
          onSelectFile={onUploadB}
          onClear={onClearB}
          onChangePage={onPageB}
        />
      </div>

      <div className="relative z-10 flex flex-wrap items-center justify-center gap-2 border-t border-separator bg-card/90 px-4 py-2.5 backdrop-blur-xs">
        <span className="font-ui text-[12.5px] text-muted-foreground">
          {hasOneProof
            ? "Add the second label proof to start comparing, or try sample artwork."
            : "No proofs handy? Test the workbench with sample medical device labels."}
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onLoadSamples}
          className="h-7 rounded-md bg-card px-2.5 font-ui text-[12px] active:scale-[0.97]"
        >
          <Icon icon={Layers01Icon} size={13} strokeWidth={1.9} />
          Load sample labels
        </Button>
      </div>
    </div>
  );
}

interface ProofBarChipProps {
  role: "A" | "B";
  proof: LoadedProof;
  loading: boolean;
  onSelectFile: (file: File) => void;
  onChangePage: (page: number) => void;
}

function ProofBarChip({
  role,
  proof,
  loading,
  onSelectFile,
  onChangePage,
}: ProofBarChipProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = React.useState(false);

  const isRevA = role === "A";
  const badgeText = isRevA ? "Rev A" : "Rev B";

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
        "flex min-w-0 flex-1 items-center justify-between gap-2 rounded-lg border px-2 py-1 transition-colors",
        dragging
          ? "border-foreground/40 bg-surface-selected"
          : "border-separator bg-subtle/70 hover:border-border",
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_FILE_TYPES}
        className="sr-only"
        aria-label={`Replace ${badgeText} proof`}
        onChange={(event) => {
          handleFileList(event.target.files);
          event.target.value = "";
        }}
      />

      <div className="flex min-w-0 items-center gap-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={proof.thumbnailUrl}
          alt=""
          aria-hidden="true"
          width={24}
          height={24}
          className="size-6 shrink-0 rounded-[4px] border border-separator bg-file-frame object-contain"
        />
        <span
          className={cn(
            "inline-flex shrink-0 items-center rounded-[5px] px-1.5 py-0.5 font-ui text-[11px] font-medium leading-3",
            isRevA
              ? "bg-muted text-muted-foreground"
              : "bg-surface-selected text-foreground",
          )}
        >
          {badgeText}
        </span>

        <Tooltip>
          <TooltipTrigger asChild>
            <span className="truncate font-ui text-[12.5px] font-medium text-foreground">
              {proof.fileName}
            </span>
          </TooltipTrigger>
          <TooltipContent sideOffset={6}>
            <div className="flex flex-col gap-0.5">
              <span>{proof.fileName}</span>
              <span className="opacity-75 tabular-nums">
                {formatProofMeta(proof)}
              </span>
            </div>
          </TooltipContent>
        </Tooltip>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        {proof.pageCount > 1 && (
          <div className="inline-flex h-6 items-center rounded-md border border-border bg-card px-0.5">
            <Button
              type="button"
              variant="ghost"
              size="icon-2xs"
              disabled={loading || proof.currentPage <= 1}
              onClick={() => onChangePage(proof.currentPage - 1)}
              aria-label={`Previous page for ${badgeText}`}
              className="size-5 rounded-sm text-muted-foreground hover:text-foreground"
            >
              <Icon icon={ArrowLeft02Icon} size={11} strokeWidth={2} />
            </Button>
            <span className="px-1 font-ui text-[11px] font-medium text-foreground tabular-nums">
              {proof.currentPage}/{proof.pageCount}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon-2xs"
              disabled={loading || proof.currentPage >= proof.pageCount}
              onClick={() => onChangePage(proof.currentPage + 1)}
              aria-label={`Next page for ${badgeText}`}
              className="size-5 rounded-sm text-muted-foreground hover:text-foreground"
            >
              <Icon icon={ArrowRight02Icon} size={11} strokeWidth={2} />
            </Button>
          </div>
        )}

        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={loading}
          onClick={() => inputRef.current?.click()}
          className="h-6 rounded-md px-2 font-ui text-[11.5px] text-muted-foreground hover:text-foreground"
        >
          Replace
        </Button>
      </div>
    </div>
  );
}

export interface LabelDiffProofBarProps {
  proofA: LoadedProof;
  proofB: LoadedProof;
  loadingA: boolean;
  loadingB: boolean;
  syncPages: boolean;
  onToggleSyncPages: () => void;
  onUploadA: (file: File) => void;
  onUploadB: (file: File) => void;
  onPageA: (page: number) => void;
  onPageB: (page: number) => void;
  onSwap: () => void;
  onClearBoth: () => void;
}

export function LabelDiffProofBar({
  proofA,
  proofB,
  loadingA,
  loadingB,
  syncPages,
  onToggleSyncPages,
  onUploadA,
  onUploadB,
  onPageA,
  onPageB,
  onSwap,
  onClearBoth,
}: LabelDiffProofBarProps) {
  const bothMultiPage = proofA.pageCount > 1 && proofB.pageCount > 1;

  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-separator bg-card px-4 py-2">
      <div className="grid min-w-0 flex-1 grid-cols-1 items-center gap-1.5 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <ProofBarChip
          role="A"
          proof={proofA}
          loading={loadingA}
          onSelectFile={onUploadA}
          onChangePage={onPageA}
        />

        <div className="flex items-center justify-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon-xs"
                onClick={onSwap}
                aria-label="Swap Rev A and Rev B"
                className="rounded-md bg-card text-fg-secondary hover:text-foreground active:scale-[0.95]"
              >
                <Icon
                  icon={ArrowDataTransferHorizontalIcon}
                  size={13}
                  strokeWidth={1.9}
                />
              </Button>
            </TooltipTrigger>
            <TooltipContent sideOffset={6}>Swap Rev A and Rev B</TooltipContent>
          </Tooltip>

          {bothMultiPage && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={onToggleSyncPages}
                  aria-pressed={syncPages}
                  aria-label="Toggle synced page stepping"
                  className={cn(
                    "h-7 rounded-md border px-2 font-ui text-[11.5px] font-medium",
                    syncPages
                      ? "border-stroke-strong bg-surface-selected text-foreground hover:bg-surface-selected/80"
                      : "border-border bg-card text-muted-foreground hover:bg-surface-hover hover:text-foreground",
                  )}
                >
                  Sync
                </Button>
              </TooltipTrigger>
              <TooltipContent sideOffset={6}>
                {syncPages
                  ? "Page stepping synced between Rev A and Rev B"
                  : "Page stepping independent"}
              </TooltipContent>
            </Tooltip>
          )}
        </div>

        <ProofBarChip
          role="B"
          proof={proofB}
          loading={loadingB}
          onSelectFile={onUploadB}
          onChangePage={onPageB}
        />
      </div>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            type="button"
            variant="destructive"
            size="icon-xs"
            onClick={onClearBoth}
            aria-label="Clear both files"
            className="shrink-0 rounded-md active:scale-[0.95]"
          >
            <Icon icon={Delete02Icon} size={13} strokeWidth={1.9} />
          </Button>
        </TooltipTrigger>
        <TooltipContent sideOffset={6}>Clear both files</TooltipContent>
      </Tooltip>
    </div>
  );
}
