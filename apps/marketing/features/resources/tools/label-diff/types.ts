export type FileKind = "pdf" | "image";

export type DiffViewMode = "diff" | "side-by-side" | "overlay" | "flicker";

export interface CropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface LoadedProof {
  id: string;
  fileName: string;
  kind: FileKind;
  mimeType: string;
  width: number;
  height: number;
  dpi: number | null;
  pageCount: number;
  currentPage: number;
  imageData: ImageData;
  previewUrl: string;
  textContent: string;
  hasSelectableText: boolean;
  pdfBytes?: ArrayBuffer;
  isSample?: boolean;
}

export interface DiffRegion {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  pixelCount: number;
  percentOfArea: number;
  locationLabel: string;
}

export interface DiffOptions {
  autoAlign: boolean;
  manualOffsetX: number;
  manualOffsetY: number;
  sensitivity: number;
  grayscale: boolean;
  cropRect: CropRect | null;
}

export interface DiffWorkerRequest {
  requestId: number;
  widthA: number;
  heightA: number;
  bufferA: ArrayBuffer;
  widthB: number;
  heightB: number;
  bufferB: ArrayBuffer;
  options: DiffOptions;
}

export interface DiffWorkerResponse {
  requestId: number;
  width: number;
  height: number;
  diffBuffer: ArrayBuffer;
  alignedBBuffer: ArrayBuffer;
  regions: DiffRegion[];
  mismatchedPixels: number;
  comparedPixels: number;
  mismatchPercent: number;
  offsetX: number;
  offsetY: number;
  autoOffsetX: number;
  autoOffsetY: number;
  elapsedMs: number;
  scaledRevB: boolean;
}

export interface DiffResult {
  width: number;
  height: number;
  diffImageData: ImageData;
  alignedBImageData: ImageData;
  regions: DiffRegion[];
  mismatchedPixels: number;
  comparedPixels: number;
  mismatchPercent: number;
  offsetX: number;
  offsetY: number;
  autoOffsetX: number;
  autoOffsetY: number;
  elapsedMs: number;
  scaledRevB: boolean;
}

export interface TextDiffSegment {
  value: string;
  added?: boolean;
  removed?: boolean;
}
