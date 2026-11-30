import type { PDFFont, PDFImage, PDFPage, RGB } from "pdf-lib";
import {
  computeTextDiff,
  formatOffset,
  renderAnnotatedDiffCanvas,
  renderAnnotatedProofCanvas,
} from "./diff-engine";
import type { CropRect, DiffResult, LoadedProof } from "./types";

export interface ExportDiffPdfParams {
  proofA: LoadedProof;
  proofB: LoadedProof;
  diff: DiffResult;
  sensitivity: number;
  grayscale: boolean;
  autoAlign: boolean;
  cropRect: CropRect | null;
}

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN = 36;
const CONTENT_W = PAGE_W - MARGIN * 2;
const FOOTER_Y = 26;
const CONTENT_BOTTOM = 54;

const UPREVIT_LOCKUP_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="140" viewBox="0 0 104 28" fill="none">
  <defs>
    <linearGradient id="uprevitTileBg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#2A2A2A"/>
      <stop offset="55%" stop-color="#1A1A1A"/>
      <stop offset="100%" stop-color="#111111"/>
    </linearGradient>
  </defs>
  <rect x="0.5" y="1.5" width="25" height="25" rx="6.2" fill="url(#uprevitTileBg)" stroke="#000000" stroke-width="0.9"/>
  <rect x="1.2" y="2.2" width="23.6" height="23.6" rx="5.5" fill="none" stroke="#FFFFFF" stroke-opacity="0.12" stroke-width="0.6"/>
  <svg x="5.2" y="7.7" width="15.6" height="13.05" viewBox="0 0 57.4 48">
    <path d="M7.23 18.03V35.78C7.23 37.56 7.67 38.93 8.54 39.88C9.41 40.84 10.7 41.32 12.39 41.32C14.08 41.32 15.37 40.84 16.28 39.88C17.18 38.93 17.63 37.56 17.63 35.78V18.03H24.86V35.74C24.86 38.39 24.29 40.63 23.17 42.46C22.04 44.29 20.52 45.68 18.6 46.61C16.71 47.54 14.6 48 12.26 48C9.92 48 7.82 47.55 5.96 46.65C4.13 45.72 2.68 44.34 1.61 42.5C0.54 40.65 0 38.39 0 35.74V18.03H7.23Z" fill="#FFFFFF"/>
    <path d="M33.85 47.1H26.9V26.77C26.9 26.03 26.95 25.29 27.09 24.56C28.55 17.32 33.05 15.36 35.36 14.49C39.03 13.11 43.21 13.99 45.02 14.79V22.64C39.65 18.62 35.47 21.99 34.19 25.12C33.89 25.86 33.85 26.66 33.85 27.46V47.1Z" fill="#FFFFFF"/>
    <path d="M35.96 32.61V40.16C47.19 43.98 52.33 35.55 53.8 29.9C54.01 29.1 54.07 28.26 54.07 27.43V9.96H57.4L50.45 0L43.81 9.96H47.13V27.38C47.13 28.25 46.99 29.11 46.61 29.89C43.76 35.71 38.7 34.03 35.96 32.61Z" fill="#A56BFF"/>
  </svg>
  <svg x="33.5" y="4.8" width="67.5" height="20.9" viewBox="67 0 155.01 48">
    <path d="M78.4 37.98Q75.09 37.98 72.5 36.55Q69.91 35.13 68.45 32.62Q67 30.120 67 26.84V12.21H73.86V26.67Q73.86 28.24 74.39 29.35Q74.93 30.47 75.96 31.06Q76.99 31.66 78.42 31.66Q80.56 31.66 81.74 30.35Q82.93 29.05 82.93 26.67V12.21H89.8V26.84Q89.8 30.16 88.35 32.66Q86.9 35.17 84.33 36.57Q81.76 37.98 78.4 37.98Z" fill="#171717"/>
    <path d="M107.65 37.95Q104.92 37.95 102.73 36.84Q100.54 35.73 99.23 33.79Q97.91 31.84 97.81 29.36V20.41Q97.91 17.93 99.25 15.95Q100.58 13.98 102.77 12.83Q104.96 11.69 107.65 11.69Q111.15 11.69 113.92 13.43Q116.68 15.16 118.27 18.13Q119.87 21.1 119.87 24.86Q119.87 28.58 118.27 31.54Q116.68 34.5 113.92 36.23Q111.15 37.95 107.65 37.95ZM93.63 48V12.21H100.5V18.84L99.34 24.98L100.43 31.09V48ZM106.46 31.63Q108.35 31.63 109.79 30.77Q111.23 29.9 112.05 28.36Q112.87 26.82 112.87 24.82Q112.87 22.81 112.05 21.28Q111.23 19.74 109.79 18.88Q108.35 18.01 106.48 18.01Q104.6 18.01 103.14 18.87Q101.69 19.74 100.88 21.27Q100.08 22.81 100.08 24.82Q100.08 26.82 100.88 28.36Q101.67 29.9 103.13 30.77Q104.58 31.63 106.46 31.63Z" fill="#171717"/>
    <path d="M122.76 37.43V12.21H129.63V37.43ZM129.63 23.5 126.95 21.7Q127.45 17.09 129.69 14.39Q131.94 11.69 136.14 11.69Q138 11.69 139.45 12.3Q140.91 12.92 142.08 14.25L137.83 19.18Q137.23 18.53 136.42 18.22Q135.62 17.92 134.56 17.92Q132.37 17.92 131 19.28Q129.63 20.65 129.63 23.5Z" fill="#171717"/>
    <path d="M154.31 37.98Q150.37 37.98 147.27 36.28Q144.17 34.58 142.38 31.59Q140.59 28.59 140.59 24.82Q140.59 21.06 142.35 18.09Q144.1 15.12 147.12 13.39Q150.15 11.66 153.87 11.66Q157.49 11.66 160.28 13.29Q163.07 14.91 164.66 17.76Q166.25 20.61 166.25 24.25Q166.25 24.91 166.17 25.62Q166.1 26.32 165.91 27.2L144.69 27.24V22.15L162.73 22.11L159.93 24.21Q159.86 21.96 159.15 20.46Q158.43 18.95 157.11 18.15Q155.78 17.36 153.84 17.36Q151.8 17.36 150.3 18.26Q148.8 19.16 147.99 20.79Q147.17 22.43 147.17 24.72Q147.17 27.01 148.04 28.7Q148.91 30.39 150.51 31.3Q152.12 32.21 154.27 32.21Q156.18 32.21 157.76 31.55Q159.33 30.89 160.48 29.58L164.5 33.63Q162.65 35.78 160.01 36.88Q157.38 37.98 154.31 37.98Z" fill="#171717"/>
    <path d="M176.71 37.43 165.61 12.21H173.1L181.12 32.99H177.37L185.41 12.21H192.69L181.6 37.43Z" fill="#171717"/>
    <path d="M194.23 37.43V12.21H201.1V37.43Z" fill="#171717"/>
    <path d="M209.27 37.43V1.75H216.13V37.43ZM203.4 18.22V12.21H222.01V18.22Z" fill="#171717"/>
    <path d="M197.67 5.02 L201.63 8.74 L202.19 9.11 L202.83 9.3 L203.49 9.27 L204.12 9.05 L204.64 8.64 L205.02 8.09 L205.2 7.45 L205.18 6.78 L204.95 6.16 L204.54 5.63 L199.12 0.55 L198.6 0.19 L197.99 0 L197.35 0 L196.74 0.19 L196.21 0.55 L190.79 5.63 L190.38 6.16 L190.15 6.78 L190.13 7.45 L190.32 8.09 L190.69 8.64 L191.22 9.05 L191.84 9.27 L192.51 9.3 L193.15 9.11 L193.7 8.74 Z" fill="#7F22FE"/>
  </svg>
</svg>`;

interface RoundedRectOptions {
  x: number;
  topY: number;
  width: number;
  height: number;
  radius?: number;
  tl?: number;
  tr?: number;
  br?: number;
  bl?: number;
  color?: RGB;
  borderColor?: RGB;
  borderWidth?: number;
}

function buildRoundedRectPath(
  w: number,
  h: number,
  tl: number,
  tr: number,
  br: number,
  bl: number,
): string {
  const maxR = Math.min(w / 2, h / 2);
  const rTL = Math.max(0, Math.min(tl, maxR));
  const rTR = Math.max(0, Math.min(tr, maxR));
  const rBR = Math.max(0, Math.min(br, maxR));
  const rBL = Math.max(0, Math.min(bl, maxR));

  const parts: string[] = [`M ${rTL} 0`, `H ${w - rTR}`];
  if (rTR > 0) {
    parts.push(`Q ${w} 0 ${w} ${rTR}`);
  }
  parts.push(`V ${h - rBR}`);
  if (rBR > 0) {
    parts.push(`Q ${w} ${h} ${w - rBR} ${h}`);
  }
  parts.push(`H ${rBL}`);
  if (rBL > 0) {
    parts.push(`Q 0 ${h} 0 ${h - rBL}`);
  }
  parts.push(`V ${rTL}`);
  if (rTL > 0) {
    parts.push(`Q 0 0 ${rTL} 0`);
  }
  parts.push("Z");
  return parts.join(" ");
}

function drawRoundedRect(page: PDFPage, opts: RoundedRectOptions): void {
  const base = opts.radius ?? 0;
  const path = buildRoundedRectPath(
    opts.width,
    opts.height,
    opts.tl ?? base,
    opts.tr ?? base,
    opts.br ?? base,
    opts.bl ?? base,
  );
  page.drawSvgPath(path, {
    x: opts.x,
    y: opts.topY,
    color: opts.color,
    borderColor: opts.borderColor,
    borderWidth: opts.borderWidth,
  });
}

function sanitizePdfText(input: string): string {
  return input
    .replace(/\u2014/g, "-")
    .replace(/\u2013/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2192/g, "->")
    .replace(/\u00A0/g, " ")
    .replace(/\r?\n+/g, " ")
    .replace(/[^\x20-\x7E\xA1-\xFF]/g, "?");
}

function truncateText(
  text: string,
  font: PDFFont,
  size: number,
  maxWidth: number,
): string {
  const safe = sanitizePdfText(text);
  if (font.widthOfTextAtSize(safe, size) <= maxWidth) {
    return safe;
  }
  const ellipsis = "...";
  const ellipsisW = font.widthOfTextAtSize(ellipsis, size);
  let low = 0;
  let high = safe.length;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    const slice = safe.slice(0, mid);
    if (font.widthOfTextAtSize(slice, size) + ellipsisW <= maxWidth) {
      low = mid;
    } else {
      high = mid - 1;
    }
  }
  return `${safe.slice(0, Math.max(0, low)).trimEnd()}${ellipsis}`;
}

function wrapText(
  text: string,
  font: PDFFont,
  size: number,
  maxWidth: number,
  maxLines = 12,
): string[] {
  const safe = sanitizePdfText(text).trim();
  if (!safe) {
    return [];
  }
  const words = safe.split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      current = candidate;
    } else {
      if (current) {
        lines.push(current);
        if (lines.length >= maxLines) {
          lines[maxLines - 1] = truncateText(
            `${lines[maxLines - 1]} ...`,
            font,
            size,
            maxWidth,
          );
          return lines;
        }
      }
      current = truncateText(word, font, size, maxWidth);
    }
  }

  if (current) {
    lines.push(current);
  }
  return lines;
}

function canvasToPngBytes(
  source: HTMLCanvasElement,
  maxEdge: number,
): Promise<Uint8Array> {
  const longest = Math.max(source.width, source.height);
  let target = source;
  if (longest > maxEdge) {
    const scale = maxEdge / longest;
    const resized = document.createElement("canvas");
    resized.width = Math.max(1, Math.round(source.width * scale));
    resized.height = Math.max(1, Math.round(source.height * scale));
    const ctx = resized.getContext("2d");
    if (ctx) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(source, 0, 0, resized.width, resized.height);
      target = resized;
    }
  }

  return new Promise<Uint8Array>((resolve, reject) => {
    target.toBlob((blob) => {
      if (!blob) {
        reject(new Error("Could not encode preview image for PDF."));
        return;
      }
      blob
        .arrayBuffer()
        .then((buf) => resolve(new Uint8Array(buf)))
        .catch(reject);
    }, "image/png");
  });
}

function renderBrandLockupPngBytes(): Promise<Uint8Array | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 520;
      canvas.height = 140;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(null);
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => {
        if (!blob) {
          resolve(null);
          return;
        }
        blob
          .arrayBuffer()
          .then((buf) => resolve(new Uint8Array(buf)))
          .catch(() => resolve(null));
      }, "image/png");
    };
    img.onerror = () => resolve(null);
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(UPREVIT_LOCKUP_SVG)}`;
  });
}

function fitImage(
  img: PDFImage,
  boxW: number,
  boxH: number,
): { width: number; height: number } {
  const scale = Math.min(boxW / img.width, boxH / img.height);
  return {
    width: img.width * scale,
    height: img.height * scale,
  };
}

function formatReportDate(date: Date): string {
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const month = months[date.getUTCMonth()] ?? "Jan";
  const day = String(date.getUTCDate()).padStart(2, "0");
  const year = date.getUTCFullYear();
  const hh = String(date.getUTCHours()).padStart(2, "0");
  const mm = String(date.getUTCMinutes()).padStart(2, "0");
  return `${month} ${day}, ${year} · ${hh}:${mm} UTC`;
}

export async function exportDiffPdf(
  params: ExportDiffPdfParams,
): Promise<void> {
  const { proofA, proofB, diff, sensitivity, grayscale, autoAlign, cropRect } =
    params;

  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");

  const doc = await PDFDocument.create();
  doc.setTitle("Uprevit Label Diff Verification Report");
  doc.setCreator("Uprevit Label Diff");
  doc.setProducer("Uprevit Free Label Diff (Local Browser Export)");
  doc.setCreationDate(new Date());

  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);

  const C = {
    ink: rgb(23 / 255, 23 / 255, 23 / 255),
    secondary: rgb(74 / 255, 74 / 255, 74 / 255),
    muted: rgb(115 / 255, 115 / 255, 115 / 255),
    border: rgb(224 / 255, 224 / 255, 224 / 255),
    separator: rgb(236 / 255, 236 / 255, 236 / 255),
    subtle: rgb(250 / 255, 250 / 255, 250 / 255),
    mutedFill: rgb(244 / 255, 244 / 255, 244 / 255),
    frame: rgb(245 / 255, 245 / 255, 245 / 255),
    white: rgb(1, 1, 1),
    destructive: rgb(231 / 255, 0 / 255, 11 / 255),
    destructiveSoft: rgb(254 / 255, 242 / 255, 242 / 255),
    destructiveStrong: rgb(185 / 255, 28 / 255, 28 / 255),
    success: rgb(5 / 255, 150 / 255, 105 / 255),
    successSoft: rgb(236 / 255, 253 / 255, 245 / 255),
    successStrong: rgb(4 / 255, 120 / 255, 87 / 255),
    warning: rgb(217 / 255, 119 / 255, 6 / 255),
    warningSoft: rgb(255 / 255, 251 / 255, 235 / 255),
    warningStrong: rgb(180 / 255, 83 / 255, 9 / 255),
  };

  const diffCanvas = renderAnnotatedDiffCanvas(diff);
  const revACanvas = renderAnnotatedProofCanvas(proofA.imageData, diff.regions, {
    calloutScale: 1.45,
  });
  const revBCanvas = renderAnnotatedProofCanvas(
    diff.alignedBImageData,
    diff.regions,
    { calloutScale: 1.45 },
  );

  const [logoImg, diffImg, revAImg, revBImg] = await Promise.all([
    renderBrandLockupPngBytes().then((b) => (b ? doc.embedPng(b) : null)),
    diffCanvas
      ? canvasToPngBytes(diffCanvas, 1600).then((b) => doc.embedPng(b))
      : Promise.resolve(null),
    revACanvas
      ? canvasToPngBytes(revACanvas, 1200).then((b) => doc.embedPng(b))
      : Promise.resolve(null),
    revBCanvas
      ? canvasToPngBytes(revBCanvas, 1200).then((b) => doc.embedPng(b))
      : Promise.resolve(null),
  ]);

  const isIdentical = diff.mismatchedPixels === 0;
  const hasMinorChangesOnly =
    diff.mismatchedPixels > 0 && diff.regions.length === 0;
  const statusLabel = isIdentical
    ? "Identical"
    : hasMinorChangesOnly
      ? "Minor pixel changes"
      : `${diff.totalRegions} ${diff.totalRegions === 1 ? "difference" : "differences"} found`;
  const statusColors = isIdentical
    ? { bg: C.successSoft, text: C.successStrong, dot: C.success }
    : hasMinorChangesOnly
      ? { bg: C.warningSoft, text: C.warningStrong, dot: C.warning }
      : {
          bg: C.destructiveSoft,
          text: C.destructiveStrong,
          dot: C.destructive,
        };

  const generatedAt = formatReportDate(new Date());

  const drawPageHeader = (page: PDFPage, subtitle: string): number => {
    const topY = PAGE_H - MARGIN;
    const logoW = 86;
    const logoH = (140 / 520) * logoW;

    if (logoImg) {
      page.drawImage(logoImg, {
        x: MARGIN,
        y: topY - logoH + 1,
        width: logoW,
        height: logoH,
      });
    } else {
      page.drawText("uprevit", {
        x: MARGIN,
        y: topY - 16,
        size: 14,
        font: fontBold,
        color: C.ink,
      });
    }

    const dividerX = MARGIN + logoW + 10;
    page.drawLine({
      start: { x: dividerX, y: topY - 3 },
      end: { x: dividerX, y: topY - 20 },
      thickness: 0.75,
      color: C.border,
    });

    page.drawText(sanitizePdfText(subtitle), {
      x: dividerX + 10,
      y: topY - 15,
      size: 10,
      font: fontRegular,
      color: C.muted,
    });

    const pillFontSize = 8.5;
    const pillTextW = fontBold.widthOfTextAtSize(statusLabel, pillFontSize);
    const pillW = pillTextW + 24;
    const pillH = 20;
    const pillX = PAGE_W - MARGIN - pillW;
    const pillTopY = topY - 1.5;

    drawRoundedRect(page, {
      x: pillX,
      topY: pillTopY,
      width: pillW,
      height: pillH,
      radius: pillH / 2,
      color: statusColors.bg,
      borderColor: statusColors.dot,
      borderWidth: 0.6,
    });
    page.drawCircle({
      x: pillX + 9.5,
      y: pillTopY - pillH / 2,
      size: 2.5,
      color: statusColors.dot,
    });
    page.drawText(statusLabel, {
      x: pillX + 15.5,
      y: pillTopY - 13.2,
      size: pillFontSize,
      font: fontBold,
      color: statusColors.text,
    });

    const ruleY = topY - 32;
    page.drawLine({
      start: { x: MARGIN, y: ruleY },
      end: { x: PAGE_W - MARGIN, y: ruleY },
      thickness: 0.75,
      color: C.border,
    });

    return ruleY - 16;
  };

  // Page 1: Summary & Visual Evidence
  const page1 = doc.addPage([PAGE_W, PAGE_H]);
  let y = drawPageHeader(page1, "Label Diff Verification Report");

  const cardGap = 10;
  const cardW = (CONTENT_W - cardGap) / 2;
  const cardH = 56;

  const drawProofCard = (
    x: number,
    badge: string,
    roleLabel: string,
    proof: LoadedProof,
    extraNote?: string,
  ) => {
    drawRoundedRect(page1, {
      x,
      topY: y,
      width: cardW,
      height: cardH,
      radius: 8,
      color: C.subtle,
      borderColor: C.border,
      borderWidth: 0.75,
    });

    const badgeW = fontBold.widthOfTextAtSize(badge, 8) + 12;
    const isRevA = badge === "Rev A";
    drawRoundedRect(page1, {
      x: x + 10,
      topY: y - 7,
      width: badgeW,
      height: 14,
      radius: 4.5,
      color: isRevA ? C.mutedFill : C.ink,
    });
    page1.drawText(badge, {
      x: x + 16,
      y: y - 16.8,
      size: 8,
      font: fontBold,
      color: isRevA ? C.secondary : C.white,
    });

    page1.drawText(roleLabel, {
      x: x + 16 + badgeW,
      y: y - 16.8,
      size: 8.5,
      font: fontRegular,
      color: C.muted,
    });

    page1.drawText(truncateText(proof.fileName, fontBold, 10, cardW - 20), {
      x: x + 10,
      y: y - 34,
      size: 10,
      font: fontBold,
      color: C.ink,
    });

    const metaParts = [
      `${proof.width} x ${proof.height} px`,
      proof.dpi ? `${proof.dpi} DPI` : null,
      proof.kind === "pdf" ? "PDF" : "Image",
      proof.pageCount > 1
        ? `Page ${proof.currentPage}/${proof.pageCount}`
        : null,
      extraNote ?? null,
    ].filter(Boolean);

    page1.drawText(
      truncateText(metaParts.join(" · "), fontRegular, 8.5, cardW - 20),
      {
        x: x + 10,
        y: y - 47.5,
        size: 8.5,
        font: fontRegular,
        color: C.muted,
      },
    );
  };

  drawProofCard(MARGIN, "Rev A", "Baseline", proofA);
  drawProofCard(
    MARGIN + cardW + cardGap,
    "Rev B",
    "Revised",
    proofB,
    diff.scaledRevB ? "Auto-scaled" : undefined,
  );

  y -= cardH + 10;

  // 4-column summary metrics strip
  const metricH = 46;
  drawRoundedRect(page1, {
    x: MARGIN,
    topY: y,
    width: CONTENT_W,
    height: metricH,
    radius: 8,
    color: C.white,
    borderColor: C.border,
    borderWidth: 0.75,
  });

  const metrics = [
    { label: "Regions detected", value: String(diff.totalRegions) },
    {
      label: "Changed area",
      value: `${diff.mismatchPercent.toFixed(2)}% (${diff.mismatchedPixels.toLocaleString()} px)`,
    },
    {
      label: "Alignment offset",
      value: `${formatOffset(diff.offsetX, diff.offsetY)}${autoAlign ? " · Auto" : ""}`,
    },
    {
      label: "Tolerance & mode",
      value: `${Math.round(sensitivity * 100)}% · ${grayscale ? "Grayscale" : "Color"}`,
    },
  ];
  const metricColW = CONTENT_W / metrics.length;
  metrics.forEach((metric, idx) => {
    const colX = MARGIN + idx * metricColW;
    if (idx > 0) {
      page1.drawLine({
        start: { x: colX, y: y - 7 },
        end: { x: colX, y: y - metricH + 7 },
        thickness: 0.6,
        color: C.separator,
      });
    }
    page1.drawText(metric.label, {
      x: colX + 11,
      y: y - 16.5,
      size: 8,
      font: fontRegular,
      color: C.muted,
    });
    page1.drawText(truncateText(metric.value, fontBold, 10, metricColW - 20), {
      x: colX + 11,
      y: y - 33.5,
      size: 10,
      font: fontBold,
      color: C.ink,
    });
  });

  y -= metricH + 16;

  // Annotated Diff Image Hero
  page1.drawText("Annotated Visual Diff", {
    x: MARGIN,
    y,
    size: 10.5,
    font: fontBold,
    color: C.ink,
  });
  const regionScopeLabel = sanitizePdfText(
    cropRect
      ? `Cropped area (${Math.round(cropRect.width)} x ${Math.round(cropRect.height)} px)`
      : `Full proof (${diff.width} x ${diff.height} px)`,
  );
  page1.drawText(regionScopeLabel, {
    x: PAGE_W - MARGIN - fontRegular.widthOfTextAtSize(regionScopeLabel, 8.5),
    y,
    size: 8.5,
    font: fontRegular,
    color: C.muted,
  });
  y -= 10;

  const sidePreviewSectionH = 210;
  const diffBoxH = Math.max(220, y - CONTENT_BOTTOM - sidePreviewSectionH - 18);

  drawRoundedRect(page1, {
    x: MARGIN,
    topY: y,
    width: CONTENT_W,
    height: diffBoxH,
    radius: 8,
    color: C.frame,
    borderColor: C.border,
    borderWidth: 0.75,
  });

  if (diffImg) {
    const fitted = fitImage(diffImg, CONTENT_W - 24, diffBoxH - 24);
    const imgX = MARGIN + (CONTENT_W - fitted.width) / 2;
    const imgY = y - diffBoxH + (diffBoxH - fitted.height) / 2;
    drawRoundedRect(page1, {
      x: imgX - 2,
      topY: imgY + fitted.height + 2,
      width: fitted.width + 4,
      height: fitted.height + 4,
      radius: 4,
      color: C.white,
      borderColor: C.border,
      borderWidth: 0.6,
    });
    page1.drawImage(diffImg, {
      x: imgX,
      y: imgY,
      width: fitted.width,
      height: fitted.height,
    });
  }

  y -= diffBoxH + 18;

  // Side-by-side Proof Previews
  page1.drawText("Side-by-Side Proof Comparison", {
    x: MARGIN,
    y,
    size: 10.5,
    font: fontBold,
    color: C.ink,
  });
  y -= 10;

  const sideBoxH = Math.max(148, y - CONTENT_BOTTOM - 4);
  const drawSideProofBox = (
    x: number,
    title: string,
    img: PDFImage | null,
  ) => {
    drawRoundedRect(page1, {
      x,
      topY: y,
      width: cardW,
      height: sideBoxH,
      radius: 8,
      color: C.frame,
      borderColor: C.border,
      borderWidth: 0.75,
    });
    drawRoundedRect(page1, {
      x,
      topY: y,
      width: cardW,
      height: 22,
      tl: 8,
      tr: 8,
      br: 0,
      bl: 0,
      color: C.white,
      borderColor: C.border,
      borderWidth: 0.6,
    });
    page1.drawText(title, {
      x: x + 10,
      y: y - 14.5,
      size: 8.5,
      font: fontBold,
      color: C.secondary,
    });

    if (img) {
      const innerH = sideBoxH - 22;
      const fitted = fitImage(img, cardW - 20, innerH - 20);
      const imgX = x + (cardW - fitted.width) / 2;
      const imgY = y - sideBoxH + (innerH - fitted.height) / 2;
      drawRoundedRect(page1, {
        x: imgX - 1.5,
        topY: imgY + fitted.height + 1.5,
        width: fitted.width + 3,
        height: fitted.height + 3,
        radius: 3.5,
        color: C.white,
        borderColor: C.border,
        borderWidth: 0.5,
      });
      page1.drawImage(img, {
        x: imgX,
        y: imgY,
        width: fitted.width,
        height: fitted.height,
      });
    }
  };

  drawSideProofBox(MARGIN, "Rev A · Baseline", revAImg);
  drawSideProofBox(MARGIN + cardW + cardGap, "Rev B · Aligned", revBImg);

  // Page 2+: Detected Regions Table, Comparison Parameters & Text Diff
  let currentPage = doc.addPage([PAGE_W, PAGE_H]);
  y = drawPageHeader(currentPage, "Inspection Details & Change Log");

  const ensureSpace = (needed: number) => {
    if (y - needed < CONTENT_BOTTOM) {
      currentPage = doc.addPage([PAGE_W, PAGE_H]);
      y = drawPageHeader(currentPage, "Inspection Details & Change Log");
    }
  };

  // Regions section
  currentPage.drawText("Detected Visual Change Regions", {
    x: MARGIN,
    y,
    size: 11,
    font: fontBold,
    color: C.ink,
  });
  const regionSub =
    diff.totalRegions > diff.regions.length
      ? `Showing top ${diff.regions.length} of ${diff.totalRegions} regions`
      : `${diff.totalRegions} ${diff.totalRegions === 1 ? "region" : "regions"}`;
  currentPage.drawText(regionSub, {
    x: PAGE_W - MARGIN - fontRegular.widthOfTextAtSize(regionSub, 8.5),
    y,
    size: 8.5,
    font: fontRegular,
    color: C.muted,
  });
  y -= 12;

  if (isIdentical) {
    const boxH = 46;
    drawRoundedRect(currentPage, {
      x: MARGIN,
      topY: y,
      width: CONTENT_W,
      height: boxH,
      radius: 8,
      color: C.successSoft,
      borderColor: C.success,
      borderWidth: 0.6,
    });
    currentPage.drawText("No visual differences detected", {
      x: MARGIN + 12,
      y: y - 18.5,
      size: 10,
      font: fontBold,
      color: C.successStrong,
    });
    currentPage.drawText(
      "0 changed pixels detected within the configured color tolerance threshold.",
      {
        x: MARGIN + 12,
        y: y - 34,
        size: 8.5,
        font: fontRegular,
        color: C.secondary,
      },
    );
    y -= boxH + 18;
  } else if (hasMinorChangesOnly) {
    const boxH = 50;
    drawRoundedRect(currentPage, {
      x: MARGIN,
      topY: y,
      width: CONTENT_W,
      height: boxH,
      radius: 8,
      color: C.warningSoft,
      borderColor: C.warning,
      borderWidth: 0.6,
    });
    currentPage.drawText(
      `${diff.mismatchedPixels.toLocaleString()} minor changed pixels detected`,
      {
        x: MARGIN + 12,
        y: y - 18.5,
        size: 10,
        font: fontBold,
        color: C.warningStrong,
      },
    );
    currentPage.drawText(
      `Changes were smaller than the ${diff.minRegionPixels} px connected-region threshold (e.g., punctuation or thin strokes).`,
      {
        x: MARGIN + 12,
        y: y - 34.5,
        size: 8.5,
        font: fontRegular,
        color: C.secondary,
      },
    );
    y -= boxH + 18;
  } else {
    const columns = [
      { label: "#", width: 38 },
      { label: "Location", width: 152 },
      { label: "Origin (X, Y)", width: 98 },
      { label: "Box Size", width: 96 },
      { label: "Area %", width: 68 },
      { label: "Changed px", width: CONTENT_W - (38 + 152 + 98 + 96 + 68) },
    ];

    const headerH = 26;
    const rowH = 25;

    let tableStartY = y;
    const finishTableFrame = (endY: number) => {
      const totalH = tableStartY - endY;
      if (totalH > 0) {
        drawRoundedRect(currentPage, {
          x: MARGIN,
          topY: tableStartY,
          width: CONTENT_W,
          height: totalH,
          radius: 8,
          borderColor: C.border,
          borderWidth: 0.75,
        });
      }
    };

    const drawTableHeader = () => {
      tableStartY = y;
      drawRoundedRect(currentPage, {
        x: MARGIN,
        topY: y,
        width: CONTENT_W,
        height: headerH,
        tl: 8,
        tr: 8,
        br: 0,
        bl: 0,
        color: C.subtle,
      });
      currentPage.drawLine({
        start: { x: MARGIN, y: y - headerH },
        end: { x: PAGE_W - MARGIN, y: y - headerH },
        thickness: 0.6,
        color: C.border,
      });
      let cx = MARGIN;
      for (const col of columns) {
        currentPage.drawText(col.label, {
          x: cx + 9,
          y: y - 16.2,
          size: 8.5,
          font: fontBold,
          color: C.secondary,
        });
        cx += col.width;
      }
      y -= headerH;
    };

    drawTableHeader();

    diff.regions.forEach((region, idx) => {
      const isLastOverall = idx === diff.regions.length - 1;
      const willBreakNext =
        !isLastOverall && y - rowH * 2 < CONTENT_BOTTOM;

      if (y - rowH < CONTENT_BOTTOM) {
        finishTableFrame(y);
        currentPage = doc.addPage([PAGE_W, PAGE_H]);
        y = drawPageHeader(currentPage, "Inspection Details & Change Log");
        drawTableHeader();
      }

      const isLastOnPage = isLastOverall || willBreakNext;
      drawRoundedRect(currentPage, {
        x: MARGIN,
        topY: y,
        width: CONTENT_W,
        height: rowH,
        tl: 0,
        tr: 0,
        br: isLastOnPage ? 8 : 0,
        bl: isLastOnPage ? 8 : 0,
        color: idx % 2 === 1 ? C.subtle : C.white,
      });
      if (!isLastOnPage) {
        currentPage.drawLine({
          start: { x: MARGIN, y: y - rowH },
          end: { x: PAGE_W - MARGIN, y: y - rowH },
          thickness: 0.5,
          color: C.separator,
        });
      }

      const badgeW = 19;
      const badgeH = 15;
      drawRoundedRect(currentPage, {
        x: MARGIN + 8,
        topY: y - (rowH - badgeH) / 2,
        width: badgeW,
        height: badgeH,
        radius: 4.5,
        color: C.destructiveSoft,
        borderColor: C.destructive,
        borderWidth: 0.45,
      });
      const idStr = String(region.id);
      const idW = fontBold.widthOfTextAtSize(idStr, 8);
      currentPage.drawText(idStr, {
        x: MARGIN + 8 + (badgeW - idW) / 2,
        y: y - rowH + 9.2,
        size: 8,
        font: fontBold,
        color: C.destructiveStrong,
      });

      const values = [
        null,
        region.locationLabel,
        `${region.x}, ${region.y} px`,
        `${region.width} x ${region.height} px`,
        `${region.percentOfArea.toFixed(2)}%`,
        region.pixelCount.toLocaleString(),
      ];

      let cx = MARGIN;
      columns.forEach((col, colIdx) => {
        const val = values[colIdx];
        if (val !== null) {
          currentPage.drawText(
            truncateText(val, fontRegular, 8.5, col.width - 14),
            {
              x: cx + 9,
              y: y - 16,
              size: 8.5,
              font: colIdx === 1 ? fontBold : fontRegular,
              color: colIdx === 1 ? C.ink : C.secondary,
            },
          );
        }
        cx += col.width;
      });

      y -= rowH;
    });

    finishTableFrame(y);
    y -= 20;
  }

  // Comparison Parameters section
  ensureSpace(124);
  currentPage.drawText("Comparison Parameters", {
    x: MARGIN,
    y,
    size: 11,
    font: fontBold,
    color: C.ink,
  });
  y -= 10;

  const paramRows: [string, string][] = [
    ["Generated at", generatedAt],
    ["Auto-alignment", autoAlign ? "Enabled" : "Disabled"],
    ["Applied offset", formatOffset(diff.offsetX, diff.offsetY)],
    [
      "Color comparison",
      grayscale ? "Grayscale luminance only" : "Full RGB color",
    ],
    ["Tolerance threshold", `${Math.round(sensitivity * 100)}%`],
    [
      "Active comparison area",
      cropRect
        ? `Cropped (${Math.round(cropRect.width)} x ${Math.round(cropRect.height)} px at ${Math.round(cropRect.x)}, ${Math.round(cropRect.y)})`
        : `Full proof (${diff.width} x ${diff.height} px)`,
    ],
    [
      "Compared pixels",
      `${diff.comparedPixels.toLocaleString()} total · ${diff.mismatchedPixels.toLocaleString()} changed`,
    ],
    ["Processing time", `${diff.elapsedMs} ms (client-side browser worker)`],
  ];

  const paramRowH = 21;
  const paramBoxH = Math.ceil(paramRows.length / 2) * paramRowH + 10;
  drawRoundedRect(currentPage, {
    x: MARGIN,
    topY: y,
    width: CONTENT_W,
    height: paramBoxH,
    radius: 8,
    color: C.subtle,
    borderColor: C.border,
    borderWidth: 0.75,
  });

  const halfW = CONTENT_W / 2;
  paramRows.forEach(([label, val], idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const rx = MARGIN + col * halfW + 12;
    const ry = y - 17 - row * paramRowH;

    currentPage.drawText(`${label}:`, {
      x: rx,
      y: ry,
      size: 8.5,
      font: fontBold,
      color: C.muted,
    });
    const labelW = fontBold.widthOfTextAtSize(`${label}:`, 8.5);
    currentPage.drawText(
      truncateText(val, fontRegular, 8.5, halfW - labelW - 24),
      {
        x: rx + labelW + 5,
        y: ry,
        size: 8.5,
        font: fontRegular,
        color: C.ink,
      },
    );
  });

  y -= paramBoxH + 20;

  // Extracted Text Diff section
  ensureSpace(96);
  currentPage.drawText("PDF Text Layer Comparison", {
    x: MARGIN,
    y,
    size: 11,
    font: fontBold,
    color: C.ink,
  });
  y -= 10;

  const bothHaveText = Boolean(
    proofA.hasSelectableText && proofB.hasSelectableText,
  );
  const textDiff = bothHaveText
    ? computeTextDiff(proofA.textContent, proofB.textContent)
    : null;

  if (!textDiff) {
    const boxH = 40;
    drawRoundedRect(currentPage, {
      x: MARGIN,
      topY: y,
      width: CONTENT_W,
      height: boxH,
      radius: 8,
      color: C.subtle,
      borderColor: C.border,
      borderWidth: 0.75,
    });
    currentPage.drawText(
      "No selectable text layer detected (raster images or outlined vector fonts). Pixel diff captures all glyph and symbol edits.",
      {
        x: MARGIN + 12,
        y: y - 23,
        size: 8.5,
        font: fontRegular,
        color: C.muted,
      },
    );
    y -= boxH + 12;
  } else if (textDiff.changeCount === 0) {
    const boxH = 40;
    drawRoundedRect(currentPage, {
      x: MARGIN,
      topY: y,
      width: CONTENT_W,
      height: boxH,
      radius: 8,
      color: C.successSoft,
      borderColor: C.success,
      borderWidth: 0.6,
    });
    currentPage.drawText(
      "Text layers are identical - no word-level changes detected in extracted PDF text.",
      {
        x: MARGIN + 12,
        y: y - 23,
        size: 8.5,
        font: fontBold,
        color: C.successStrong,
      },
    );
    y -= boxH + 12;
  } else {
    const contextWords = 6;
    const summaryParts: string[] = [];
    textDiff.segments.forEach((seg, idx) => {
      const trimmed = seg.value.trim();
      if (!trimmed) {
        return;
      }
      if (seg.removed) {
        summaryParts.push(`[- ${trimmed} -]`);
        return;
      }
      if (seg.added) {
        summaryParts.push(`[+ ${trimmed} +]`);
        return;
      }
      const words = trimmed.split(/\s+/);
      const isFirst = idx === 0;
      const isLast = idx === textDiff.segments.length - 1;
      if (isFirst && words.length > contextWords) {
        summaryParts.push(`... ${words.slice(-contextWords).join(" ")}`);
      } else if (isLast && words.length > contextWords) {
        summaryParts.push(`${words.slice(0, contextWords).join(" ")} ...`);
      } else if (words.length > contextWords * 2) {
        summaryParts.push(
          `${words.slice(0, contextWords).join(" ")} ... ${words.slice(-contextWords).join(" ")}`,
        );
      } else {
        summaryParts.push(trimmed);
      }
    });

    const lines = wrapText(
      summaryParts.join(" "),
      fontRegular,
      8.5,
      CONTENT_W - 24,
      Number.POSITIVE_INFINITY,
    );
    const lineH = 13;
    const headerH = 24;
    const padBottom = 10;
    let cursor = 0;

    while (cursor < lines.length) {
      const isContinuation = cursor > 0;
      const minBoxH = headerH + lineH + padBottom;
      ensureSpace(minBoxH + 8);
      const availableH = y - CONTENT_BOTTOM - 8;
      const maxFit = Math.max(
        1,
        Math.floor((availableH - headerH - padBottom) / lineH),
      );
      const slice = lines.slice(cursor, cursor + maxFit);
      const boxH = headerH + slice.length * lineH + padBottom;

      drawRoundedRect(currentPage, {
        x: MARGIN,
        topY: y,
        width: CONTENT_W,
        height: boxH,
        radius: 8,
        color: C.white,
        borderColor: C.border,
        borderWidth: 0.75,
      });
      currentPage.drawText(
        isContinuation
          ? "PDF Text Layer Comparison (continued):"
          : `${textDiff.changeCount} word-level text ${textDiff.changeCount === 1 ? "change" : "changes"} detected ([- removed -] / [+ added +]):`,
        {
          x: MARGIN + 12,
          y: y - 16.5,
          size: 8.5,
          font: fontBold,
          color: C.ink,
        },
      );
      slice.forEach((line, idx) => {
        currentPage.drawText(line, {
          x: MARGIN + 12,
          y: y - 33 - idx * lineH,
          size: 8.5,
          font: fontRegular,
          color: C.secondary,
        });
      });

      y -= boxH + 10;
      cursor += slice.length;
    }
  }

  // Stamp consistent footers on all pages
  const allPages = doc.getPages();
  const totalPages = allPages.length;
  allPages.forEach((page, index) => {
    page.drawLine({
      start: { x: MARGIN, y: FOOTER_Y + 14 },
      end: { x: PAGE_W - MARGIN, y: FOOTER_Y + 14 },
      thickness: 0.6,
      color: C.separator,
    });
    page.drawText(
      "Generated 100% locally in browser via Uprevit Label Diff (uprevit.com/resources/tools/label-diff) · No files uploaded",
      {
        x: MARGIN,
        y: FOOTER_Y,
        size: 7.5,
        font: fontRegular,
        color: C.muted,
      },
    );
    const pageStr = `Page ${index + 1} of ${totalPages}`;
    page.drawText(pageStr, {
      x: PAGE_W - MARGIN - fontRegular.widthOfTextAtSize(pageStr, 7.5),
      y: FOOTER_Y,
      size: 7.5,
      font: fontRegular,
      color: C.muted,
    });
  });

  const pdfBytes = await doc.save();
  const blob = new Blob([new Uint8Array(pdfBytes)], {
    type: "application/pdf",
  });
  const baseA = proofA.fileName.replace(/\.[^.]+$/, "").slice(0, 28);
  const baseB = proofB.fileName.replace(/\.[^.]+$/, "").slice(0, 28);
  const fileName = `label-diff-report-${baseA}-vs-${baseB}.pdf`;

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.download = fileName;
  link.href = url;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}
