import type { LoadedProof } from "./types";

interface SampleSpec {
  id: string;
  fileName: string;
  expiryDate: string;
  lotNumber: string;
  tempRange: string;
  repBadge: "EC" | "CH";
  repName: string;
  repAddress: string;
  shiftX: number;
  shiftY: number;
}

const SAMPLE_WIDTH = 1200;
const SAMPLE_HEIGHT = 760;

const REV_A_SPEC: SampleSpec = {
  id: "sample-rev-a",
  fileName: "ACME-PX2042-Label-RevA.png",
  expiryDate: "2027-08-01",
  lotNumber: "L2608A",
  tempRange: "15°C – 25°C",
  repBadge: "EC",
  repName: "MedReg GmbH",
  repAddress: "Maximilianstr. 14, 80539 Munich, DE",
  shiftX: 0,
  shiftY: 0,
};

const REV_B_SPEC: SampleSpec = {
  id: "sample-rev-b",
  fileName: "ACME-PX2042-Label-RevB.png",
  expiryDate: "2028-02-01",
  lotNumber: "L2609B",
  tempRange: "15°C – 30°C",
  repBadge: "CH",
  repName: "Helvetia Med AG",
  repAddress: "Bahnhofstrasse 42, 8001 Zurich, CH",
  shiftX: 4,
  shiftY: -3,
};

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawBarcode(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
) {
  const pattern = [
    2, 1, 2, 3, 1, 2, 1, 1, 3, 2, 1, 2, 2, 1, 1, 3, 2, 1, 2, 1, 3, 1, 2, 2,
    1, 1, 2, 3, 1, 1, 2, 2, 1, 3, 1, 2, 1, 2, 2, 1, 3, 1, 1, 2, 2, 1, 2, 1,
    1, 3, 2, 1, 2, 2, 1, 1, 3, 1, 2, 2, 1, 2, 1, 3, 1, 2, 2, 1, 2, 3, 1, 2,
  ];
  const totalUnits = pattern.reduce((sum, u) => sum + u, 0);
  const unitW = width / totalUnits;
  let cursor = x;
  ctx.fillStyle = "#111111";
  for (let i = 0; i < pattern.length; i += 1) {
    const barW = pattern[i] * unitW;
    if (i % 2 === 0) {
      ctx.fillRect(cursor, y, Math.max(1, barW - 0.3), height);
    }
    cursor += barW;
  }
}

function drawSymbolBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  text: string,
) {
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 2.2;
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = "#111111";
  ctx.font = "700 18px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x + w / 2, y + h / 2 + 1);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
}

function drawHourglassIcon(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.strokeStyle = "#111111";
  ctx.fillStyle = "#111111";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 26, y);
  ctx.moveTo(x, y + 32);
  ctx.lineTo(x + 26, y + 32);
  ctx.moveTo(x + 3, y);
  ctx.lineTo(x + 13, y + 16);
  ctx.lineTo(x + 23, y);
  ctx.moveTo(x + 3, y + 32);
  ctx.lineTo(x + 13, y + 16);
  ctx.lineTo(x + 23, y + 32);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 7, y + 30);
  ctx.lineTo(x + 13, y + 20);
  ctx.lineTo(x + 19, y + 30);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawThermometerIcon(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.strokeStyle = "#111111";
  ctx.fillStyle = "#111111";
  ctx.lineWidth = 2.2;
  drawRoundedRect(ctx, x + 9, y, 8, 22, 4);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 13, y + 26, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x + 11.5, y + 10, 3, 14);
  ctx.beginPath();
  ctx.moveTo(x, y + 4);
  ctx.lineTo(x + 6, y + 4);
  ctx.moveTo(x, y + 26);
  ctx.lineTo(x + 4, y + 26);
  ctx.stroke();
  ctx.restore();
}

function drawSingleUseIcon(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.strokeStyle = "#111111";
  ctx.fillStyle = "#111111";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(x + 16, y + 16, 15, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = "700 18px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("2", x + 16, y + 17);
  ctx.beginPath();
  ctx.moveTo(x + 5, y + 5);
  ctx.lineTo(x + 27, y + 27);
  ctx.stroke();
  ctx.restore();
}

function drawFactoryIcon(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x, y + 28);
  ctx.lineTo(x, y + 10);
  ctx.lineTo(x + 10, y + 17);
  ctx.lineTo(x + 10, y + 10);
  ctx.lineTo(x + 20, y + 17);
  ctx.lineTo(x + 20, y + 4);
  ctx.lineTo(x + 28, y + 4);
  ctx.lineTo(x + 28, y + 28);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function renderSampleCanvas(spec: SampleSpec): {
  imageData: ImageData;
  thumbnailUrl: string;
} {
  const canvas = document.createElement("canvas");
  canvas.width = SAMPLE_WIDTH;
  canvas.height = SAMPLE_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Unable to initialize 2D canvas context");
  }

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, SAMPLE_WIDTH, SAMPLE_HEIGHT);

  ctx.save();
  ctx.translate(spec.shiftX, spec.shiftY);

  ctx.strokeStyle = "#171717";
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, 36, 36, SAMPLE_WIDTH - 72, SAMPLE_HEIGHT - 72, 14);
  ctx.stroke();

  ctx.fillStyle = "#171717";
  ctx.fillRect(36, 36, SAMPLE_WIDTH - 72, 86);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "700 28px system-ui, -apple-system, sans-serif";
  ctx.fillText("ACME MEDICAL SYSTEMS", 68, 84);
  ctx.font = "500 15px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillStyle = "#D4D4D4";
  ctx.fillText("STERILE MEDICAL DEVICE POUCH LABEL", 68, 107);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "700 26px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.textAlign = "right";
  ctx.fillText("CE 0123", SAMPLE_WIDTH - 68, 88);
  ctx.textAlign = "left";

  ctx.fillStyle = "#111111";
  ctx.font = "700 34px system-ui, -apple-system, sans-serif";
  ctx.fillText("IV Extension Set, 150 cm", 68, 182);

  ctx.fillStyle = "#525252";
  ctx.font = "500 18px system-ui, -apple-system, sans-serif";
  ctx.fillText(
    "Standard Bore · Male/Female Luer Lock · DEHP-Free · Latex-Free",
    68,
    214,
  );

  ctx.strokeStyle = "#D4D4D4";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(68, 240);
  ctx.lineTo(SAMPLE_WIDTH - 68, 240);
  ctx.stroke();

  drawSymbolBox(ctx, 68, 268, 56, 32, "REF");
  ctx.fillStyle = "#111111";
  ctx.font = "700 24px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText("PX-2042", 140, 292);

  drawSymbolBox(ctx, 68, 326, 56, 32, "LOT");
  ctx.fillStyle = "#111111";
  ctx.font = "700 24px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText(spec.lotNumber, 140, 350);

  drawSymbolBox(ctx, 68, 384, 56, 32, "QTY");
  ctx.fillStyle = "#111111";
  ctx.font = "600 22px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText("1 UNIT", 140, 408);

  drawSymbolBox(ctx, 410, 268, 122, 32, "STERILE EO");
  drawSymbolBox(ctx, 548, 268, 46, 32, "MD");
  drawSingleUseIcon(ctx, 614, 268);
  ctx.fillStyle = "#404040";
  ctx.font = "600 15px system-ui, -apple-system, sans-serif";
  ctx.fillText("Single use only", 656, 289);

  drawHourglassIcon(ctx, 814, 268);
  ctx.fillStyle = "#525252";
  ctx.font = "600 13px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText("USE-BY DATE", 856, 280);
  ctx.fillStyle = "#111111";
  ctx.font = "700 24px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText(spec.expiryDate, 856, 304);

  drawThermometerIcon(ctx, 814, 342);
  ctx.fillStyle = "#525252";
  ctx.font = "600 13px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText("STORAGE TEMPERATURE", 856, 354);
  ctx.fillStyle = "#111111";
  ctx.font = "700 24px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText(spec.tempRange, 856, 378);

  ctx.strokeStyle = "#D4D4D4";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(68, 444);
  ctx.lineTo(SAMPLE_WIDTH - 68, 444);
  ctx.stroke();

  drawSymbolBox(ctx, 68, 468, 52, 30, "UDI");
  drawBarcode(ctx, 136, 468, 510, 68);
  ctx.fillStyle = "#111111";
  ctx.font = "600 16px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText("(01)00840123402042(17)270801(10)PX2042", 136, 558);

  ctx.strokeStyle = "#D4D4D4";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(68, 586);
  ctx.lineTo(SAMPLE_WIDTH - 68, 586);
  ctx.stroke();

  drawFactoryIcon(ctx, 68, 610);
  ctx.fillStyle = "#111111";
  ctx.font = "700 16px system-ui, -apple-system, sans-serif";
  ctx.fillText("Acme Medical Systems Inc.", 112, 624);
  ctx.fillStyle = "#525252";
  ctx.font = "400 14px system-ui, -apple-system, sans-serif";
  ctx.fillText("480 Innovation Way, Minneapolis, MN 55401, USA", 112, 646);

  drawSymbolBox(ctx, 692, 608, 44, 30, spec.repBadge);
  drawSymbolBox(ctx, 736, 608, 54, 30, "REP");
  ctx.fillStyle = "#111111";
  ctx.font = "700 16px system-ui, -apple-system, sans-serif";
  ctx.fillText(spec.repName, 804, 624);
  ctx.fillStyle = "#525252";
  ctx.font = "400 14px system-ui, -apple-system, sans-serif";
  ctx.fillText(spec.repAddress, 804, 646);

  ctx.fillStyle = "#737373";
  ctx.font = "500 13px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText("DOC-LBL-2042 · Consult electronic IFU at ifu.acmemedical.example", 68, 694);
  ctx.textAlign = "right";
  ctx.fillText("Rx ONLY", SAMPLE_WIDTH - 68, 694);
  ctx.textAlign = "left";

  ctx.restore();

  const imageData = ctx.getImageData(0, 0, SAMPLE_WIDTH, SAMPLE_HEIGHT);
  const thumb = document.createElement("canvas");
  thumb.width = 88;
  thumb.height = 88;
  const thumbCtx = thumb.getContext("2d");
  let thumbnailUrl = "";
  if (thumbCtx) {
    thumbCtx.fillStyle = "#FFFFFF";
    thumbCtx.fillRect(0, 0, 88, 88);
    const scale = Math.min(88 / SAMPLE_WIDTH, 88 / SAMPLE_HEIGHT);
    const drawW = SAMPLE_WIDTH * scale;
    const drawH = SAMPLE_HEIGHT * scale;
    thumbCtx.drawImage(
      canvas,
      (88 - drawW) / 2,
      (88 - drawH) / 2,
      drawW,
      drawH,
    );
    thumbnailUrl = thumb.toDataURL("image/png");
  }
  return { imageData, thumbnailUrl };
}

function buildSampleText(spec: SampleSpec): string {
  return [
    "ACME MEDICAL SYSTEMS",
    "STERILE MEDICAL DEVICE POUCH LABEL — CE 0123",
    "IV Extension Set, 150 cm",
    "Standard Bore · Male/Female Luer Lock · DEHP-Free · Latex-Free",
    `REF PX-2042`,
    `LOT ${spec.lotNumber}`,
    "QTY 1 UNIT",
    "STERILE EO · MD · Single use only",
    `USE-BY DATE ${spec.expiryDate}`,
    `STORAGE TEMPERATURE ${spec.tempRange}`,
    "UDI (01)00840123402042(17)270801(10)PX2042",
    "Manufacturer: Acme Medical Systems Inc., 480 Innovation Way, Minneapolis, MN 55401, USA",
    `${spec.repBadge} REP: ${spec.repName}, ${spec.repAddress}`,
    "DOC-LBL-2042 · Consult electronic IFU at ifu.acmemedical.example · Rx ONLY",
  ].join("\n");
}

function buildSampleProof(spec: SampleSpec): LoadedProof {
  const { imageData, thumbnailUrl } = renderSampleCanvas(spec);
  return {
    id: spec.id,
    fileName: spec.fileName,
    kind: "image",
    width: SAMPLE_WIDTH,
    height: SAMPLE_HEIGHT,
    dpi: 300,
    pageCount: 1,
    currentPage: 1,
    imageData,
    thumbnailUrl,
    textContent: buildSampleText(spec),
    hasSelectableText: true,
  };
}

export function createSampleLabelPair(): { revA: LoadedProof; revB: LoadedProof } {
  return {
    revA: buildSampleProof(REV_A_SPEC),
    revB: buildSampleProof(REV_B_SPEC),
  };
}
