import { diffWords } from "diff";
import type {
  CropRect,
  DiffOptions,
  DiffResult,
  DiffWorkerRequest,
  DiffWorkerResponse,
  LoadedProof,
  TextDiffSegment,
} from "./types";

export class LabelDiffEngine {
  private worker: Worker | null = null;
  private latestRequestId = 0;

  private ensureWorker(): Worker {
    if (!this.worker) {
      this.worker = new Worker(
        new URL("./label-diff.worker.ts", import.meta.url),
        { type: "module" },
      );
    }
    return this.worker;
  }

  public compare(
    proofA: LoadedProof,
    proofB: LoadedProof,
    options: DiffOptions,
  ): Promise<DiffResult | null> {
    const worker = this.ensureWorker();
    const requestId = ++this.latestRequestId;

    const copyA = proofA.imageData.data.slice().buffer;
    const copyB = proofB.imageData.data.slice().buffer;

    return new Promise<DiffResult | null>((resolve, reject) => {
      const handleMessage = (event: MessageEvent<DiffWorkerResponse>) => {
        const data = event.data;
        if (data.requestId !== requestId) {
          return;
        }
        cleanup();

        if (requestId !== this.latestRequestId) {
          resolve(null);
          return;
        }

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

        resolve({
          width: data.width,
          height: data.height,
          diffImageData,
          alignedBImageData,
          regions: data.regions,
          mismatchedPixels: data.mismatchedPixels,
          comparedPixels: data.comparedPixels,
          mismatchPercent: data.mismatchPercent,
          offsetX: data.offsetX,
          offsetY: data.offsetY,
          autoOffsetX: data.autoOffsetX,
          autoOffsetY: data.autoOffsetY,
          elapsedMs: data.elapsedMs,
          scaledRevB: data.scaledRevB,
        });
      };

      const handleError = (error: ErrorEvent) => {
        cleanup();
        reject(new Error(error.message || "Label comparison worker failed"));
      };

      const cleanup = () => {
        worker.removeEventListener("message", handleMessage);
        worker.removeEventListener("error", handleError);
      };

      worker.addEventListener("message", handleMessage);
      worker.addEventListener("error", handleError);

      const request: DiffWorkerRequest = {
        requestId,
        widthA: proofA.width,
        heightA: proofA.height,
        bufferA: copyA,
        widthB: proofB.width,
        heightB: proofB.height,
        bufferB: copyB,
        options,
      };

      worker.postMessage(request, [copyA, copyB]);
    });
  }

  public dispose(): void {
    if (this.worker) {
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
    diff.regions.length === 0
      ? "IDENTICAL (0 differences detected)"
      : `${diff.regions.length} DIFFERENCE REGION${diff.regions.length === 1 ? "" : "S"} DETECTED`;

  const lines: string[] = [
    "UPREVIT LABEL DIFF — VERIFICATION REPORT",
    "========================================",
    `Timestamp:       ${timestamp}`,
    `Status:          ${status}`,
    `Rev A Baseline:  ${proofA.fileName} (${proofA.width}x${proofA.height}px${proofA.pageCount > 1 ? `, Page ${proofA.currentPage}/${proofA.pageCount}` : ""})`,
    `Rev B Revised:   ${proofB.fileName} (${proofB.width}x${proofB.height}px${proofB.pageCount > 1 ? `, Page ${proofB.currentPage}/${proofB.pageCount}` : ""})${diff.scaledRevB ? " [Auto-scaled to Rev A]" : ""}`,
    `Alignment:       ${formatOffset(diff.offsetX, diff.offsetY)} (Auto-align: ${autoAlign ? "ON" : "OFF"})`,
    `Comparison Mode: ${grayscale ? "Grayscale luminance" : "Full color"} · Sensitivity ${Math.round(sensitivity * 100)}%`,
    `Active Region:   ${cropRect ? `Cropped (${Math.round(cropRect.width)}x${Math.round(cropRect.height)}px at ${Math.round(cropRect.x)},${Math.round(cropRect.y)})` : `Full proof (${diff.width}x${diff.height}px)`}`,
    `Changed Pixels:  ${diff.mismatchedPixels.toLocaleString()} / ${diff.comparedPixels.toLocaleString()} (${diff.mismatchPercent}%)`,
    `Engine Latency:  ${diff.elapsedMs} ms`,
    "",
  ];

  if (diff.regions.length > 0) {
    lines.push("Detected Visual Change Regions:");
    for (const region of diff.regions) {
      lines.push(
        `  #${region.id} [${region.locationLabel}] — Box ${region.width}x${region.height}px at (${region.x}, ${region.y}) · ${region.percentOfArea}% area (${region.pixelCount.toLocaleString()} px)`,
      );
    }
    lines.push("");
  }

  lines.push("Generated locally in browser via Uprevit Free Label Diff (zero files uploaded).");
  return lines.join("\n");
}

export function exportDiffPng(
  diff: DiffResult,
  proofAName: string,
  proofBName: string,
): void {
  const canvas = document.createElement("canvas");
  canvas.width = diff.width;
  canvas.height = diff.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return;
  }

  ctx.putImageData(diff.diffImageData, 0, 0);

  for (const region of diff.regions) {
    ctx.strokeStyle = "#E7000B";
    ctx.lineWidth = Math.max(2, Math.round(diff.width / 600));
    ctx.strokeRect(region.x, region.y, region.width, region.height);

    const badgeRadius = Math.max(11, Math.round(diff.width / 95));
    const bx = Math.max(badgeRadius + 2, region.x);
    const by = Math.max(badgeRadius + 2, region.y);

    ctx.beginPath();
    ctx.arc(bx, by, badgeRadius, 0, Math.PI * 2);
    ctx.fillStyle = "#E7000B";
    ctx.fill();

    ctx.fillStyle = "#FFFFFF";
    ctx.font = `700 ${Math.round(badgeRadius * 1.15)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(region.id), bx, by + 1);
  }

  const baseA = proofAName.replace(/\.[^.]+$/, "").slice(0, 28);
  const baseB = proofBName.replace(/\.[^.]+$/, "").slice(0, 28);
  const link = document.createElement("a");
  link.download = `label-diff-${baseA}-vs-${baseB}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}
