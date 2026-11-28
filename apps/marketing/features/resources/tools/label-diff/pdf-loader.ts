import type { LoadedProof } from "./types";

const MAX_RENDER_DIMENSION = 2400;
const DEFAULT_PDF_DPI = 200;

const ACCEPTED_MIME_TYPES = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
]);

const ACCEPTED_EXTENSIONS = [".pdf", ".png", ".jpg", ".jpeg", ".webp"];

export function isSupportedProofFile(file: File): boolean {
  if (ACCEPTED_MIME_TYPES.has(file.type)) {
    return true;
  }
  const lower = file.name.toLowerCase();
  return ACCEPTED_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

function isPdfFile(file: File): boolean {
  return (
    file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")
  );
}

interface RawTextItem {
  str: string;
  x: number;
  y: number;
  height: number;
}

function extractOrderedPdfText(items: readonly unknown[]): string {
  const positioned: RawTextItem[] = [];

  for (const raw of items) {
    if (
      typeof raw === "object" &&
      raw !== null &&
      "str" in raw &&
      "transform" in raw
    ) {
      const candidate = raw as {
        str?: unknown;
        transform?: unknown;
        height?: unknown;
      };
      if (
        typeof candidate.str === "string" &&
        candidate.str.trim().length > 0 &&
        Array.isArray(candidate.transform) &&
        candidate.transform.length >= 6
      ) {
        const x = Number(candidate.transform[4]) || 0;
        const y = Number(candidate.transform[5]) || 0;
        const height =
          typeof candidate.height === "number" && candidate.height > 0
            ? candidate.height
            : Math.abs(Number(candidate.transform[3])) || 10;
        positioned.push({ str: candidate.str, x, y, height });
      }
    }
  }

  if (positioned.length === 0) {
    return "";
  }

  positioned.sort((a, b) => {
    const lineTolerance = Math.max(a.height, b.height) * 0.55;
    if (Math.abs(a.y - b.y) > lineTolerance) {
      return b.y - a.y;
    }
    return a.x - b.x;
  });

  const lines: string[] = [];
  let currentLine: string[] = [];
  let currentY = positioned[0].y;
  let currentLineHeight = positioned[0].height;

  for (const item of positioned) {
    const tolerance = Math.max(currentLineHeight, item.height) * 0.55;
    if (Math.abs(item.y - currentY) > tolerance && currentLine.length > 0) {
      lines.push(currentLine.join(" ").replace(/\s+/g, " ").trim());
      currentLine = [];
      currentY = item.y;
      currentLineHeight = item.height;
    }
    currentLine.push(item.str);
  }

  if (currentLine.length > 0) {
    lines.push(currentLine.join(" ").replace(/\s+/g, " ").trim());
  }

  return lines.filter(Boolean).join("\n");
}

async function renderPdfBytesPage(
  bytes: ArrayBuffer,
  fileName: string,
  pageNumber: number,
  existingId?: string,
): Promise<LoadedProof> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdfjs/pdf.worker.min.mjs";

  const loadingTask = pdfjs.getDocument({
    data: new Uint8Array(bytes.slice(0)),
    cMapUrl: "/pdfjs/cmaps/",
    cMapPacked: true,
    standardFontDataUrl: "/pdfjs/standard_fonts/",
    wasmUrl: "/pdfjs/wasm/",
    iccUrl: "/pdfjs/iccs/",
  });

  const pdfDoc = await loadingTask.promise;
  try {
    const pageCount = pdfDoc.numPages;
    const safePage = Math.max(1, Math.min(pageCount, pageNumber));
    const page = await pdfDoc.getPage(safePage);

    const baseViewport = page.getViewport({ scale: 1 });
    const targetScale = DEFAULT_PDF_DPI / 72;
    const maxBaseDim = Math.max(baseViewport.width, baseViewport.height);
    const maxScale =
      maxBaseDim > 0 ? MAX_RENDER_DIMENSION / maxBaseDim : targetScale;
    const scale = Math.min(targetScale, maxScale);
    const effectiveDpi = Math.max(72, Math.round(scale * 72));
    const viewport = page.getViewport({ scale });

    const width = Math.max(1, Math.round(viewport.width));
    const height = Math.max(1, Math.round(viewport.height));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) {
      throw new Error("Unable to create 2D context for PDF rendering");
    }

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, width, height);

    await page.render({
      canvas,
      canvasContext: ctx,
      viewport,
      intent: "print",
    }).promise;

    const imageData = ctx.getImageData(0, 0, width, height);
    const previewUrl = canvas.toDataURL("image/png");

    const rawText = await page.getTextContent();
    const textContent = extractOrderedPdfText(rawText.items);
    const hasSelectableText = textContent.replace(/\s+/g, "").length > 0;

    return {
      id: existingId ?? `${fileName}-${Date.now()}`,
      fileName,
      kind: "pdf",
      mimeType: "application/pdf",
      width,
      height,
      dpi: effectiveDpi,
      pageCount,
      currentPage: safePage,
      imageData,
      previewUrl,
      textContent,
      hasSelectableText,
      pdfBytes: bytes,
    };
  } finally {
    await loadingTask.destroy();
  }
}

async function loadImageFile(file: File): Promise<LoadedProof> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () =>
        reject(new Error(`Unable to decode image "${file.name}"`));
      element.src = objectUrl;
    });

    const naturalW = img.naturalWidth || img.width;
    const naturalH = img.naturalHeight || img.height;
    const maxDim = Math.max(naturalW, naturalH);
    const scale =
      maxDim > MAX_RENDER_DIMENSION ? MAX_RENDER_DIMENSION / maxDim : 1;

    const width = Math.max(1, Math.round(naturalW * scale));
    const height = Math.max(1, Math.round(naturalH * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) {
      throw new Error("Unable to create 2D context for image loading");
    }

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, width, height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, width, height);

    const imageData = ctx.getImageData(0, 0, width, height);
    const previewUrl = canvas.toDataURL("image/png");

    return {
      id: `${file.name}-${Date.now()}`,
      fileName: file.name,
      kind: "image",
      mimeType: file.type || "image/png",
      width,
      height,
      dpi: null,
      pageCount: 1,
      currentPage: 1,
      imageData,
      previewUrl,
      textContent: "",
      hasSelectableText: false,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function loadProofFile(
  file: File,
  pageNumber = 1,
): Promise<LoadedProof> {
  if (!isSupportedProofFile(file)) {
    throw new Error(
      "Unsupported file format. Please upload a PDF, PNG, JPG, or WebP proof.",
    );
  }

  if (isPdfFile(file)) {
    const bytes = await file.arrayBuffer();
    return renderPdfBytesPage(bytes, file.name, pageNumber);
  }

  return loadImageFile(file);
}

export async function renderProofPdfPage(
  proof: LoadedProof,
  pageNumber: number,
): Promise<LoadedProof> {
  if (proof.kind !== "pdf" || !proof.pdfBytes) {
    return proof;
  }
  return renderPdfBytesPage(
    proof.pdfBytes,
    proof.fileName,
    pageNumber,
    proof.id,
  );
}
