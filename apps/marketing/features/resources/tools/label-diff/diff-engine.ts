import { diffWords } from "diff";
import type {
  CropRect,
  DiffOptions,
  DiffRegion,
  DiffResult,
  DiffWorkerRequest,
  DiffWorkerResponse,
  LoadedProof,
  TextDiffSegment,
} from "./types";

interface QueuedJob {
  requestId: number;
  proofA: LoadedProof;
  proofB: LoadedProof;
  options: DiffOptions;
  resolve: (result: DiffResult | null) => void;
  reject: (err: Error) => void;
}

export class LabelDiffEngine {
  private worker: Worker | null = null;
  private latestRequestId = 0;
  private activeJob: QueuedJob | null = null;
  private pendingJob: QueuedJob | null = null;

  private ensureWorker(): Worker {
    if (!this.worker) {
      const worker = new Worker(
        new URL("./label-diff.worker.ts", import.meta.url),
        { type: "module" },
      );
      worker.addEventListener("message", this.handleWorkerMessage);
      worker.addEventListener("error", this.handleWorkerError);
      this.worker = worker;
    }
    return this.worker;
  }

  private handleWorkerMessage = (event: MessageEvent<DiffWorkerResponse>) => {
    const data = event.data;
    const job = this.activeJob;
    if (!job || data.requestId !== job.requestId) {
      return;
    }
    this.activeJob = null;

    if (job.requestId !== this.latestRequestId) {
      job.resolve(null);
    } else if (data.error) {
      job.reject(new Error(data.error));
    } else {
      const diffImageData = new ImageData(
        new Uint8ClampedArray(data.diffBuffer),
        data.width,
        data.height,
      );
      const alignedBImageData = new ImageData(
        new Uint8ClampedArray(data.alignedBBuffer),
        data.width,
        data.height,
      );

      job.resolve({
        width: data.width,
        height: data.height,
        diffImageData,
        alignedBImageData,
        regions: data.regions,
        totalRegions: data.totalRegions,
        minRegionPixels: data.minRegionPixels,
        mismatchedPixels: data.mismatchedPixels,
        comparedPixels: data.comparedPixels,
        mismatchPercent: data.mismatchPercent,
        offsetX: data.offsetX,
        offsetY: data.offsetY,
        autoOffsetX: data.autoOffsetX,
        autoOffsetY: data.autoOffsetY,
        elapsedMs: data.elapsedMs,
        scaledRevB: data.scaledRevB,
        aspectRatioWarning: data.aspectRatioWarning,
      });
    }

    this.flushPending();
  };

  private handleWorkerError = (error: ErrorEvent) => {
    const job = this.activeJob;
    this.activeJob = null;
    if (job) {
      job.reject(new Error(error.message || "Label comparison worker failed"));
    }
    this.flushPending();
  };

  private dispatchJob(job: QueuedJob): void {
    const worker = this.ensureWorker();
    this.activeJob = job;

    const copyA = job.proofA.imageData.data.slice().buffer;
    const copyB = job.proofB.imageData.data.slice().buffer;

    const request: DiffWorkerRequest = {
      requestId: job.requestId,
      widthA: job.proofA.width,
      heightA: job.proofA.height,
      bufferA: copyA,
      widthB: job.proofB.width,
      heightB: job.proofB.height,
      bufferB: copyB,
      options: job.options,
    };

    worker.postMessage(request, [copyA, copyB]);
  }

  private flushPending(): void {
    if (this.activeJob || !this.pendingJob) {
      return;
    }
    const next = this.pendingJob;
    this.pendingJob = null;
    if (next.requestId !== this.latestRequestId) {
      next.resolve(null);
      return;
    }
    this.dispatchJob(next);
  }

  public compare(
    proofA: LoadedProof,
    proofB: LoadedProof,
    options: DiffOptions,
  ): Promise<DiffResult | null> {
    const requestId = ++this.latestRequestId;

    if (this.pendingJob) {
      this.pendingJob.resolve(null);
      this.pendingJob = null;
    }

    return new Promise<DiffResult | null>((resolve, reject) => {
      const job: QueuedJob = {
        requestId,
        proofA,
        proofB,
        options,
        resolve,
        reject,
      };
      if (this.activeJob) {
        this.pendingJob = job;
      } else {
        this.dispatchJob(job);
      }
    });
  }

  public dispose(): void {
    this.latestRequestId += 1;
    if (this.pendingJob) {
      this.pendingJob.resolve(null);
      this.pendingJob = null;
    }
    if (this.activeJob) {
      this.activeJob.resolve(null);
      this.activeJob = null;
    }
    if (this.worker) {
      this.worker.removeEventListener("message", this.handleWorkerMessage);
      this.worker.removeEventListener("error", this.handleWorkerError);
      this.worker.terminate();
      this.worker = null;
    }
  }
}

export function computeTextDiff(
  textA: string,
  textB: string,
): { segments: TextDiffSegment[]; changeCount: number } {
  const raw = diffWords(textA, textB);
  const segments: TextDiffSegment[] = raw.map((part) => ({
    value: part.value,
    added: part.added,
    removed: part.removed,
  }));

  let changeCount = 0;
  for (let i = 0; i < segments.length; i += 1) {
    const seg = segments[i];
    if (seg.removed) {
      changeCount += 1;
      if (i + 1 < segments.length && segments[i + 1].added) {
        i += 1;
      }
    } else if (seg.added) {
      changeCount += 1;
    }
  }

  return { segments, changeCount };
}

export function formatOffset(dx: number, dy: number): string {
  const fmt = (n: number) => (n > 0 ? `+${n}` : `${n}`);
  return `${fmt(dx)}px, ${fmt(dy)}px`;
}

export function buildVerificationReport(params: {
  proofA: LoadedProof;
  proofB: LoadedProof;
  diff: DiffResult;
  sensitivity: number;
  grayscale: boolean;
  autoAlign: boolean;
  cropRect: CropRect | null;
}): string {
  const { proofA, proofB, diff, sensitivity, grayscale, autoAlign, cropRect } =
    params;
  const timestamp = new Date().toISOString();
  const status =
    diff.mismatchedPixels === 0
      ? "IDENTICAL (0 changed pixels)"
      : diff.regions.length === 0
        ? `MINOR PIXEL CHANGES (${diff.mismatchedPixels.toLocaleString()} px changed below ${diff.minRegionPixels}px region threshold)`
        : `${diff.totalRegions} DIFFERENCE REGION${diff.totalRegions === 1 ? "" : "S"} DETECTED`;

  const lines: string[] = [
    "UPREVIT LABEL DIFF — VERIFICATION REPORT",
    "========================================",
    `Timestamp:       ${timestamp}`,
    `Status:          ${status}`,
    `Rev A Baseline:  ${proofA.fileName} (${proofA.width}x${proofA.height}px${proofA.pageCount > 1 ? `, Page ${proofA.currentPage}/${proofA.pageCount}` : ""})`,
    `Rev B Revised:   ${proofB.fileName} (${proofB.width}x${proofB.height}px${proofB.pageCount > 1 ? `, Page ${proofB.currentPage}/${proofB.pageCount}` : ""})${diff.scaledRevB ? (diff.aspectRatioWarning ? " [Auto-scaled to Rev A; aspect ratio differed >1%]" : " [Auto-scaled to Rev A]") : ""}`,
    `Alignment:       ${formatOffset(diff.offsetX, diff.offsetY)} (Auto-align: ${autoAlign ? "ON" : "OFF"})`,
    `Comparison Mode: ${grayscale ? "Grayscale luminance" : "Full color"} · Tolerance ${Math.round(sensitivity * 100)}%`,
    `Active Region:   ${cropRect ? `Cropped (${Math.round(cropRect.width)}x${Math.round(cropRect.height)}px at ${Math.round(cropRect.x)},${Math.round(cropRect.y)})` : `Full proof (${diff.width}x${diff.height}px)`}`,
    `Changed Pixels:  ${diff.mismatchedPixels.toLocaleString()} / ${diff.comparedPixels.toLocaleString()} (${diff.mismatchPercent}%)`,
    `Engine Latency:  ${diff.elapsedMs} ms`,
    "",
  ];

  if (diff.regions.length > 0) {
    lines.push(
      diff.totalRegions > diff.regions.length
        ? `Detected Visual Change Regions (top ${diff.regions.length} of ${diff.totalRegions}):`
        : "Detected Visual Change Regions:",
    );
    for (const region of diff.regions) {
      lines.push(
        `  #${region.id} [${region.locationLabel}] — Box ${region.width}x${region.height}px at (${region.x}, ${region.y}) · ${region.percentOfArea}% area (${region.pixelCount.toLocaleString()} px)`,
      );
    }
    lines.push("");
  } else if (diff.mismatchedPixels > 0) {
    lines.push(
      `Note: ${diff.mismatchedPixels.toLocaleString()} changed pixel(s) detected below the ${diff.minRegionPixels}px connected-region threshold (e.g. punctuation or thin strokes). Inspect the diff overlay directly.`,
    );
    lines.push("");
  }

  lines.push("Generated locally in browser via Uprevit Free Label Diff (zero files uploaded).");
  return lines.join("\n");
}

export function renderAnnotatedProofCanvas(
  imageData: ImageData,
  regions: DiffRegion[],
  options?: { calloutScale?: number },
): HTMLCanvasElement | null {
  const canvas = document.createElement("canvas");
  canvas.width = imageData.width;
  canvas.height = imageData.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return null;
  }

  ctx.putImageData(imageData, 0, 0);

  const calloutScale = options?.calloutScale ?? 1;
  const lineWidth = Math.max(
    2,
    Math.round((imageData.width / 550) * calloutScale),
  );
  const badgeRadius = Math.max(
    11,
    Math.round((imageData.width / 92) * calloutScale),
  );

  for (const region of regions) {
    ctx.fillStyle = "rgba(231, 0, 11, 0.06)";
    ctx.fillRect(region.x, region.y, region.width, region.height);

    ctx.strokeStyle = "#E7000B";
    ctx.lineWidth = lineWidth;
    ctx.strokeRect(region.x, region.y, region.width, region.height);

    const bx = Math.min(
      imageData.width - badgeRadius - 2,
      Math.max(badgeRadius + 2, region.x),
    );
    const by = Math.min(
      imageData.height - badgeRadius - 2,
      Math.max(badgeRadius + 2, region.y),
    );

    ctx.beginPath();
    ctx.arc(bx, by, badgeRadius, 0, Math.PI * 2);
    ctx.fillStyle = "#E7000B";
    ctx.fill();

    ctx.fillStyle = "#FFFFFF";
    ctx.font = `700 ${Math.round(badgeRadius * 1.15)}px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(region.id), bx, by + 0.5);
  }

  return canvas;
}

export function renderAnnotatedDiffCanvas(
  diff: DiffResult,
): HTMLCanvasElement | null {
  return renderAnnotatedProofCanvas(diff.diffImageData, diff.regions);
}

export function exportDiffPng(
  diff: DiffResult,
  proofAName: string,
  proofBName: string,
): void {
  const canvas = renderAnnotatedDiffCanvas(diff);
  if (!canvas) {
    return;
  }

  const baseA = proofAName.replace(/\.[^.]+$/, "").slice(0, 28);
  const baseB = proofBName.replace(/\.[^.]+$/, "").slice(0, 28);
  const fileName = `label-diff-${baseA}-vs-${baseB}.png`;

  canvas.toBlob((blob) => {
    const link = document.createElement("a");
    link.download = fileName;
    if (blob) {
      const url = URL.createObjectURL(blob);
      link.href = url;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } else {
      link.href = canvas.toDataURL("image/png");
      link.click();
    }
  }, "image/png");
}
