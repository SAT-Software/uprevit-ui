import pixelmatch from "pixelmatch";
import type {
  CropRect,
  DiffRegion,
  DiffWorkerRequest,
  DiffWorkerResponse,
} from "./types";

const MAX_AUTO_SHIFT = 48;
const MIN_REGION_PIXELS = 6;
const MERGE_GAP_Y_PX = 18;
const REGION_PAD_PX = 4;
const MAX_REGIONS = 200;

function resizeRgbaBilinear(
  src: Uint8ClampedArray,
  srcW: number,
  srcH: number,
  dstW: number,
  dstH: number,
): Uint8ClampedArray {
  const dst = new Uint8ClampedArray(dstW * dstH * 4);
  const scaleX = srcW / dstW;
  const scaleY = srcH / dstH;

  for (let y = 0; y < dstH; y += 1) {
    const gy = (y + 0.5) * scaleY - 0.5;
    const y0 = Math.max(0, Math.min(srcH - 1, Math.floor(gy)));
    const y1 = Math.min(srcH - 1, y0 + 1);
    const wy = Math.max(0, Math.min(1, gy - y0));

    for (let x = 0; x < dstW; x += 1) {
      const gx = (x + 0.5) * scaleX - 0.5;
      const x0 = Math.max(0, Math.min(srcW - 1, Math.floor(gx)));
      const x1 = Math.min(srcW - 1, x0 + 1);
      const wx = Math.max(0, Math.min(1, gx - x0));

      const i00 = (y0 * srcW + x0) * 4;
      const i10 = (y0 * srcW + x1) * 4;
      const i01 = (y1 * srcW + x0) * 4;
      const i11 = (y1 * srcW + x1) * 4;
      const out = (y * dstW + x) * 4;

      const w00 = (1 - wx) * (1 - wy);
      const w10 = wx * (1 - wy);
      const w01 = (1 - wx) * wy;
      const w11 = wx * wy;

      dst[out] = Math.round(
        src[i00] * w00 + src[i10] * w10 + src[i01] * w01 + src[i11] * w11,
      );
      dst[out + 1] = Math.round(
        src[i00 + 1] * w00 +
          src[i10 + 1] * w10 +
          src[i01 + 1] * w01 +
          src[i11 + 1] * w11,
      );
      dst[out + 2] = Math.round(
        src[i00 + 2] * w00 +
          src[i10 + 2] * w10 +
          src[i01 + 2] * w01 +
          src[i11 + 2] * w11,
      );
      dst[out + 3] = 255;
    }
  }

  return dst;
}

function buildInkBuffer(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
): Float32Array {
  const total = width * height;
  const ink = new Float32Array(total);
  for (let i = 0; i < total; i += 1) {
    const p = i * 4;
    const lum = 0.299 * rgba[p] + 0.587 * rgba[p + 1] + 0.114 * rgba[p + 2];
    ink[i] = 255 - lum;
  }
  return ink;
}

function downsampleInk(
  src: Float32Array,
  srcW: number,
  srcH: number,
  factor: number,
): { data: Float32Array; width: number; height: number } {
  const dstW = Math.max(1, Math.floor(srcW / factor));
  const dstH = Math.max(1, Math.floor(srcH / factor));
  const dst = new Float32Array(dstW * dstH);
  const invArea = 1 / (factor * factor);

  for (let y = 0; y < dstH; y += 1) {
    const syBase = y * factor;
    for (let x = 0; x < dstW; x += 1) {
      const sxBase = x * factor;
      let sum = 0;
      for (let dy = 0; dy < factor; dy += 1) {
        const row = (syBase + dy) * srcW + sxBase;
        for (let dx = 0; dx < factor; dx += 1) {
          sum += src[row + dx];
        }
      }
      dst[y * dstW + x] = sum * invArea;
    }
  }

  return { data: dst, width: dstW, height: dstH };
}

function computeNccAtShift(
  inkA: Float32Array,
  inkB: Float32Array,
  width: number,
  height: number,
  shiftX: number,
  shiftY: number,
  bounds: { x0: number; y0: number; x1: number; y1: number },
  stride: number,
): number {
  const startX = Math.max(bounds.x0, Math.max(0, shiftX));
  const endX = Math.min(bounds.x1, Math.min(width, width + shiftX));
  const startY = Math.max(bounds.y0, Math.max(0, shiftY));
  const endY = Math.min(bounds.y1, Math.min(height, height + shiftY));

  if (endX - startX < 8 || endY - startY < 8) {
    return -1;
  }

  let sumA = 0;
  let sumB = 0;
  let sumAA = 0;
  let sumBB = 0;
  let sumAB = 0;
  let count = 0;

  for (let y = startY; y < endY; y += stride) {
    const rowA = y * width;
    const rowB = (y - shiftY) * width - shiftX;
    for (let x = startX; x < endX; x += stride) {
      const a = inkA[rowA + x];
      const b = inkB[rowB + x];
      sumA += a;
      sumB += b;
      sumAA += a * a;
      sumBB += b * b;
      sumAB += a * b;
      count += 1;
    }
  }

  if (count === 0) {
    return -1;
  }

  const meanA = sumA / count;
  const meanB = sumB / count;
  const varA = sumAA / count - meanA * meanA;
  const varB = sumBB / count - meanB * meanB;
  if (varA < 1e-4 || varB < 1e-4) {
    return -1;
  }

  const cov = sumAB / count - meanA * meanB;
  return cov / Math.sqrt(varA * varB);
}

function estimateAlignmentOffset(
  rgbaA: Uint8ClampedArray,
  rgbaB: Uint8ClampedArray,
  width: number,
  height: number,
  cropRect: CropRect | null,
): { offsetX: number; offsetY: number } {
  const inkA = buildInkBuffer(rgbaA, width, height);
  const inkB = buildInkBuffer(rgbaB, width, height);

  const fullBounds = cropRect
    ? {
        x0: Math.max(0, Math.floor(cropRect.x)),
        y0: Math.max(0, Math.floor(cropRect.y)),
        x1: Math.min(width, Math.ceil(cropRect.x + cropRect.width)),
        y1: Math.min(height, Math.ceil(cropRect.y + cropRect.height)),
      }
    : { x0: 0, y0: 0, x1: width, y1: height };

  const ds4A = downsampleInk(inkA, width, height, 4);
  const ds4B = downsampleInk(inkB, width, height, 4);
  const b4 = {
    x0: Math.floor(fullBounds.x0 / 4),
    y0: Math.floor(fullBounds.y0 / 4),
    x1: Math.min(ds4A.width, Math.ceil(fullBounds.x1 / 4)),
    y1: Math.min(ds4A.height, Math.ceil(fullBounds.y1 / 4)),
  };

  const maxCoarse = Math.min(
    Math.ceil(MAX_AUTO_SHIFT / 4),
    Math.floor(Math.min(ds4A.width, ds4A.height) / 4),
  );

  let bestDx4 = 0;
  let bestDy4 = 0;
  let bestScore4 = computeNccAtShift(
    ds4A.data,
    ds4B.data,
    ds4A.width,
    ds4A.height,
    0,
    0,
    b4,
    1,
  );

  for (let dy = -maxCoarse; dy <= maxCoarse; dy += 1) {
    for (let dx = -maxCoarse; dx <= maxCoarse; dx += 1) {
      const score = computeNccAtShift(
        ds4A.data,
        ds4B.data,
        ds4A.width,
        ds4A.height,
        dx,
        dy,
        b4,
        1,
      );
      if (score > bestScore4 + 1e-4) {
        bestScore4 = score;
        bestDx4 = dx;
        bestDy4 = dy;
      }
    }
  }

  const ds2A = downsampleInk(inkA, width, height, 2);
  const ds2B = downsampleInk(inkB, width, height, 2);
  const b2 = {
    x0: Math.floor(fullBounds.x0 / 2),
    y0: Math.floor(fullBounds.y0 / 2),
    x1: Math.min(ds2A.width, Math.ceil(fullBounds.x1 / 2)),
    y1: Math.min(ds2A.height, Math.ceil(fullBounds.y1 / 2)),
  };

  let bestDx2 = bestDx4 * 2;
  let bestDy2 = bestDy4 * 2;
  let bestScore2 = -2;

  for (let dy = bestDy4 * 2 - 3; dy <= bestDy4 * 2 + 3; dy += 1) {
    for (let dx = bestDx4 * 2 - 3; dx <= bestDx4 * 2 + 3; dx += 1) {
      if (Math.abs(dx) * 2 > MAX_AUTO_SHIFT || Math.abs(dy) * 2 > MAX_AUTO_SHIFT) {
        continue;
      }
      const score = computeNccAtShift(
        ds2A.data,
        ds2B.data,
        ds2A.width,
        ds2A.height,
        dx,
        dy,
        b2,
        1,
      );
      if (score > bestScore2 + 1e-5) {
        bestScore2 = score;
        bestDx2 = dx;
        bestDy2 = dy;
      }
    }
  }

  let bestDx = bestDx2 * 2;
  let bestDy = bestDy2 * 2;
  const zeroScore = computeNccAtShift(
    inkA,
    inkB,
    width,
    height,
    0,
    0,
    fullBounds,
    2,
  );
  let bestScore = -2;

  for (let dy = bestDy2 * 2 - 2; dy <= bestDy2 * 2 + 2; dy += 1) {
    for (let dx = bestDx2 * 2 - 2; dx <= bestDx2 * 2 + 2; dx += 1) {
      if (Math.abs(dx) > MAX_AUTO_SHIFT || Math.abs(dy) > MAX_AUTO_SHIFT) {
        continue;
      }
      const score = computeNccAtShift(
        inkA,
        inkB,
        width,
        height,
        dx,
        dy,
        fullBounds,
        1,
      );
      const distPenalty = (Math.abs(dx) + Math.abs(dy)) * 1e-6;
      const bestPenalty = (Math.abs(bestDx) + Math.abs(bestDy)) * 1e-6;
      if (score - distPenalty > bestScore - bestPenalty) {
        bestScore = score;
        bestDx = dx;
        bestDy = dy;
      }
    }
  }

  if (bestScore < 0.25 || bestScore <= zeroScore + 0.002) {
    return { offsetX: 0, offsetY: 0 };
  }

  return { offsetX: bestDx, offsetY: bestDy };
}

function shiftRgba(
  src: Uint8ClampedArray,
  width: number,
  height: number,
  offsetX: number,
  offsetY: number,
): Uint8ClampedArray<ArrayBuffer> {
  const out = new Uint8ClampedArray(new ArrayBuffer(width * height * 4));
  out.fill(255);

  const dstStartX = Math.max(0, offsetX);
  const dstEndX = Math.min(width, width + offsetX);
  const dstStartY = Math.max(0, offsetY);
  const dstEndY = Math.min(height, height + offsetY);

  for (let y = dstStartY; y < dstEndY; y += 1) {
    const srcY = y - offsetY;
    const dstRow = y * width;
    const srcRow = srcY * width;
    for (let x = dstStartX; x < dstEndX; x += 1) {
      const srcX = x - offsetX;
      const d = (dstRow + x) * 4;
      const s = (srcRow + srcX) * 4;
      out[d] = src[s];
      out[d + 1] = src[s + 1];
      out[d + 2] = src[s + 2];
      out[d + 3] = 255;
    }
  }

  return out;
}

function toLuminanceRgba(src: Uint8ClampedArray): Uint8ClampedArray {
  const out = new Uint8ClampedArray(src.length);
  for (let i = 0; i < src.length; i += 4) {
    const lum = Math.round(
      0.299 * src[i] + 0.587 * src[i + 1] + 0.114 * src[i + 2],
    );
    out[i] = lum;
    out[i + 1] = lum;
    out[i + 2] = lum;
    out[i + 3] = 255;
  }
  return out;
}

interface RawBox {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  pixelCount: number;
}

function describeLocation(
  cx: number,
  cy: number,
  width: number,
  height: number,
): string {
  const col = cx < width / 3 ? "left" : cx > (width * 2) / 3 ? "right" : "center";
  const row = cy < height / 3 ? "Upper" : cy > (height * 2) / 3 ? "Lower" : "Mid";
  if (row === "Mid" && col === "center") {
    return "Center";
  }
  return `${row} ${col}`;
}

function mergeBoxesSpatial(
  boxes: RawBox[],
  mergeGapX: number,
  mergeGapY: number,
): RawBox[] {
  const n = boxes.length;
  if (n <= 1) {
    return boxes;
  }

  const parent = new Int32Array(n);
  for (let i = 0; i < n; i += 1) {
    parent[i] = i;
  }

  const find = (x: number): number => {
    let root = x;
    while (parent[root] !== root) {
      root = parent[root];
    }
    let cur = x;
    while (parent[cur] !== root) {
      const next = parent[cur];
      parent[cur] = root;
      cur = next;
    }
    return root;
  };

  const union = (a: number, b: number): void => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) {
      parent[rb] = ra;
    }
  };

  const cellW = Math.max(16, mergeGapX);
  const cellH = Math.max(16, mergeGapY);
  const grid = new Map<string, number[]>();

  for (let i = 0; i < n; i += 1) {
    const b = boxes[i];
    const gx0 = Math.floor((b.minX - mergeGapX) / cellW);
    const gx1 = Math.floor((b.maxX + mergeGapX) / cellW);
    const gy0 = Math.floor((b.minY - mergeGapY) / cellH);
    const gy1 = Math.floor((b.maxY + mergeGapY) / cellH);

    for (let gy = gy0; gy <= gy1; gy += 1) {
      for (let gx = gx0; gx <= gx1; gx += 1) {
        const key = `${gx},${gy}`;
        let bucket = grid.get(key);
        if (!bucket) {
          bucket = [];
          grid.set(key, bucket);
        }
        for (let k = 0; k < bucket.length; k += 1) {
          const j = bucket[k];
          if (find(i) === find(j)) {
            continue;
          }
          const other = boxes[j];
          if (
            b.minX - mergeGapX <= other.maxX &&
            other.minX - mergeGapX <= b.maxX &&
            b.minY - mergeGapY <= other.maxY &&
            other.minY - mergeGapY <= b.maxY
          ) {
            union(i, j);
          }
        }
        bucket.push(i);
      }
    }
  }

  const grouped = new Map<number, RawBox>();
  for (let i = 0; i < n; i += 1) {
    const root = find(i);
    const box = boxes[i];
    const acc = grouped.get(root);
    if (!acc) {
      grouped.set(root, { ...box });
    } else {
      if (box.minX < acc.minX) acc.minX = box.minX;
      if (box.minY < acc.minY) acc.minY = box.minY;
      if (box.maxX > acc.maxX) acc.maxX = box.maxX;
      if (box.maxY > acc.maxY) acc.maxY = box.maxY;
      acc.pixelCount += box.pixelCount;
    }
  }

  return Array.from(grouped.values());
}

function extractDiffRegions(
  mask: Uint8Array,
  width: number,
  height: number,
  comparedPixels: number,
): { regions: DiffRegion[]; totalRegions: number } {
  const visited = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  const rawBoxes: RawBox[] = [];

  for (let y = 0; y < height; y += 1) {
    const rowOffset = y * width;
    for (let x = 0; x < width; x += 1) {
      const startIdx = rowOffset + x;
      if (mask[startIdx] === 0 || visited[startIdx] === 1) {
        continue;
      }

      let head = 0;
      let tail = 0;
      queue[tail] = startIdx;
      tail += 1;
      visited[startIdx] = 1;

      let minX = x;
      let maxX = x;
      let minY = y;
      let maxY = y;
      let pixelCount = 0;

      while (head < tail) {
        const idx = queue[head];
        head += 1;
        pixelCount += 1;

        const cy = Math.floor(idx / width);
        const cx = idx - cy * width;
        if (cx < minX) minX = cx;
        if (cx > maxX) maxX = cx;
        if (cy < minY) minY = cy;
        if (cy > maxY) maxY = cy;

        const nyMin = Math.max(0, cy - 1);
        const nyMax = Math.min(height - 1, cy + 1);
        const nxMin = Math.max(0, cx - 1);
        const nxMax = Math.min(width - 1, cx + 1);

        for (let ny = nyMin; ny <= nyMax; ny += 1) {
          const nRow = ny * width;
          for (let nx = nxMin; nx <= nxMax; nx += 1) {
            const nIdx = nRow + nx;
            if (mask[nIdx] === 1 && visited[nIdx] === 0) {
              visited[nIdx] = 1;
              queue[tail] = nIdx;
              tail += 1;
            }
          }
        }
      }

      if (pixelCount >= MIN_REGION_PIXELS) {
        rawBoxes.push({ minX, minY, maxX, maxY, pixelCount });
      }
    }
  }

  const mergeGapX = Math.max(44, Math.round(width * 0.04));
  let mergedBoxes = mergeBoxesSpatial(rawBoxes, mergeGapX, MERGE_GAP_Y_PX);
  for (let pass = 0; pass < 3; pass += 1) {
    const next = mergeBoxesSpatial(mergedBoxes, mergeGapX, MERGE_GAP_Y_PX);
    if (next.length === mergedBoxes.length) {
      break;
    }
    mergedBoxes = next;
  }

  const totalRegions = mergedBoxes.length;
  const visibleBoxes =
    mergedBoxes.length > MAX_REGIONS
      ? [...mergedBoxes]
          .sort((a, b) => b.pixelCount - a.pixelCount)
          .slice(0, MAX_REGIONS)
      : mergedBoxes;

  const bandHeight = 48;
  visibleBoxes.sort((a, b) => {
    const bandA = Math.floor(a.minY / bandHeight);
    const bandB = Math.floor(b.minY / bandHeight);
    if (bandA !== bandB) {
      return bandA - bandB;
    }
    return a.minX - b.minX;
  });

  const denom = Math.max(1, comparedPixels);
  const regions = visibleBoxes.map((box, index) => {
    const x = Math.max(0, box.minX - REGION_PAD_PX);
    const y = Math.max(0, box.minY - REGION_PAD_PX);
    const maxX = Math.min(width - 1, box.maxX + REGION_PAD_PX);
    const maxY = Math.min(height - 1, box.maxY + REGION_PAD_PX);
    const boxW = Math.max(1, maxX - x + 1);
    const boxH = Math.max(1, maxY - y + 1);
    const cx = x + boxW / 2;
    const cy = y + boxH / 2;

    return {
      id: index + 1,
      x,
      y,
      width: boxW,
      height: boxH,
      pixelCount: box.pixelCount,
      percentOfArea: Number(((box.pixelCount / denom) * 100).toFixed(3)),
      locationLabel: describeLocation(cx, cy, width, height),
    };
  });

  return { regions, totalRegions };
}

interface WorkerScope {
  onmessage: ((event: MessageEvent<DiffWorkerRequest>) => void) | null;
  postMessage(message: DiffWorkerResponse, transfer: Transferable[]): void;
}

const workerScope = self as unknown as WorkerScope;

workerScope.onmessage = (event: MessageEvent<DiffWorkerRequest>) => {
  const startedAt = performance.now();
  const {
    requestId,
    widthA,
    heightA,
    bufferA,
    widthB,
    heightB,
    bufferB,
    options,
  } = event.data;

  try {
    const width = widthA;
    const height = heightA;
    const rgbaA = new Uint8ClampedArray(bufferA);
    const rawB = new Uint8ClampedArray(bufferB);

    const scaledRevB = widthB !== width || heightB !== height;
    const arA = width / Math.max(1, height);
    const arB = widthB / Math.max(1, heightB);
    const aspectRatioWarning =
      scaledRevB && Math.abs(arA - arB) / Math.max(0.0001, arA) > 0.01;
    const normalizedB = scaledRevB
      ? resizeRgbaBilinear(rawB, widthB, heightB, width, height)
      : rawB;

    const cropX0 = options.cropRect
      ? Math.max(0, Math.floor(options.cropRect.x))
      : 0;
    const cropY0 = options.cropRect
      ? Math.max(0, Math.floor(options.cropRect.y))
      : 0;
    const cropX1 = options.cropRect
      ? Math.min(width, Math.ceil(options.cropRect.x + options.cropRect.width))
      : width;
    const cropY1 = options.cropRect
      ? Math.min(height, Math.ceil(options.cropRect.y + options.cropRect.height))
      : height;

    if (cropX1 <= cropX0 || cropY1 <= cropY0) {
      throw new Error(
        "Crop region lies outside the current page. Clear or redraw the crop region.",
      );
    }

    const autoOffset = options.autoAlign
      ? estimateAlignmentOffset(
          rgbaA,
          normalizedB,
          width,
          height,
          options.cropRect,
        )
      : { offsetX: 0, offsetY: 0 };

    const offsetX = autoOffset.offsetX + options.manualOffsetX;
    const offsetY = autoOffset.offsetY + options.manualOffsetY;

    const alignedB = shiftRgba(normalizedB, width, height, offsetX, offsetY);
    const cmpA = options.grayscale ? toLuminanceRgba(rgbaA) : rgbaA;
    const cmpB = options.grayscale ? toLuminanceRgba(alignedB) : alignedB;

    const totalPixels = width * height;
    const ignoreMask = new Uint8Array(totalPixels);

    const overlapX0 = Math.max(0, offsetX);
    const overlapX1 = Math.min(width, width + offsetX);
    const overlapY0 = Math.max(0, offsetY);
    const overlapY1 = Math.min(height, height + offsetY);

    let comparedPixels = 0;
    for (let y = 0; y < height; y += 1) {
      const inY =
        y >= overlapY0 && y < overlapY1 && y >= cropY0 && y < cropY1;
      const row = y * width;
      for (let x = 0; x < width; x += 1) {
        const inX =
          x >= overlapX0 && x < overlapX1 && x >= cropX0 && x < cropX1;
        if (inY && inX) {
          comparedPixels += 1;
        } else {
          ignoreMask[row + x] = 1;
        }
      }
    }

    if (comparedPixels <= 0) {
      throw new Error(
        "No overlapping comparison area. Clear or redraw the crop region, or reset alignment offset.",
      );
    }

    const diffMaskRgba = new Uint8ClampedArray(totalPixels * 4);
    const mismatchedPixels = pixelmatch(
      cmpA,
      cmpB,
      diffMaskRgba,
      width,
      height,
      {
        threshold: options.sensitivity,
        includeAA: false,
        diffMask: true,
        checkerboard: false,
        diffColor: [231, 0, 11],
        diffColorAlt: [127, 34, 254],
        ignoreMask,
      },
    );

    const binaryMask = new Uint8Array(totalPixels);
    const diffOutput = new Uint8ClampedArray(totalPixels * 4);

    for (let i = 0; i < totalPixels; i += 1) {
      const p = i * 4;
      if (diffMaskRgba[p + 3] > 0) {
        binaryMask[i] = 1;
        diffOutput[p] = diffMaskRgba[p];
        diffOutput[p + 1] = diffMaskRgba[p + 1];
        diffOutput[p + 2] = diffMaskRgba[p + 2];
        diffOutput[p + 3] = 255;
      } else {
        const lum =
          0.299 * alignedB[p] + 0.587 * alignedB[p + 1] + 0.114 * alignedB[p + 2];
        const faded =
          ignoreMask[i] === 1
            ? Math.round(lum * 0.25 + 255 * 0.75)
            : Math.round(lum * 0.42 + 255 * 0.58);
        diffOutput[p] = faded;
        diffOutput[p + 1] = faded;
        diffOutput[p + 2] = faded;
        diffOutput[p + 3] = 255;
      }
    }

    const { regions, totalRegions } = extractDiffRegions(
      binaryMask,
      width,
      height,
      comparedPixels,
    );
    const mismatchPercent =
      comparedPixels > 0
        ? Number(((mismatchedPixels / comparedPixels) * 100).toFixed(3))
        : 0;

    const response: DiffWorkerResponse = {
      requestId,
      width,
      height,
      diffBuffer: diffOutput.buffer,
      alignedBBuffer: alignedB.buffer,
      regions,
      totalRegions,
      minRegionPixels: MIN_REGION_PIXELS,
      mismatchedPixels,
      comparedPixels,
      mismatchPercent,
      offsetX,
      offsetY,
      autoOffsetX: autoOffset.offsetX,
      autoOffsetY: autoOffset.offsetY,
      elapsedMs: Math.max(1, Math.round(performance.now() - startedAt)),
      scaledRevB,
      aspectRatioWarning,
    };

    workerScope.postMessage(response, [diffOutput.buffer, alignedB.buffer]);
  } catch (err: unknown) {
    const emptyA = new ArrayBuffer(0);
    const emptyB = new ArrayBuffer(0);
    workerScope.postMessage(
      {
        requestId,
        error:
          err instanceof Error
            ? err.message
            : "Unexpected error during pixel comparison.",
        width: 0,
        height: 0,
        diffBuffer: emptyA,
        alignedBBuffer: emptyB,
        regions: [],
        totalRegions: 0,
        minRegionPixels: MIN_REGION_PIXELS,
        mismatchedPixels: 0,
        comparedPixels: 0,
        mismatchPercent: 0,
        offsetX: 0,
        offsetY: 0,
        autoOffsetX: 0,
        autoOffsetY: 0,
        elapsedMs: Math.max(1, Math.round(performance.now() - startedAt)),
        scaledRevB: false,
        aspectRatioWarning: false,
      },
      [emptyA, emptyB],
    );
  }
};
