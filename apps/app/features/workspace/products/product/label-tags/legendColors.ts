import { formatColorWithAlpha, parseColorWithAlpha } from "./ui/colorAlpha";

export type LegendColorRole = "stroke" | "fill";
export type LegendColorTheme = "light" | "dark";

const LIGHT_TO_DARK_MAP: Record<string, string> = {
  "#000000": "#fafafa",
  "#171717": "#ededed",
  "#52525b": "#a1a1aa",
  "#dc2626": "#f87171",
  "#ff0000": "#f87171",
  "#ea580c": "#fb923c",
  "#f97316": "#fb923c",
  "#d97706": "#fbbf24",
  "#ffff00": "#facc15",
  "#16a34a": "#4ade80",
  "#22c55e": "#4ade80",
  "#0d9488": "#2dd4bf",
  "#2563eb": "#60a5fa",
  "#38bdf8": "#38bdf8",
  "#7f22fe": "#a56bff",
  "#8b5cf6": "#a78bfa",
  "#d946ef": "#e879f9",
  "#db2777": "#f472b6",
  "#ec4899": "#f472b6",
};

const DARK_SURFACE_LUMINANCE = 0.007;

function hexToRgb(hex: string): [number, number, number] | null {
  const match = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!match) return null;
  const raw = match[1];
  return [
    parseInt(raw.slice(0, 2), 16),
    parseInt(raw.slice(2, 4), 16),
    parseInt(raw.slice(4, 6), 16),
  ];
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    "#" +
    [r, g, b]
      .map((channel) =>
        Math.max(0, Math.min(255, Math.round(channel)))
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;

  if (max === min) {
    return [0, 0, l];
  }

  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;

  if (max === rn) {
    h = (gn - bn) / d + (gn < bn ? 6 : 0);
  } else if (max === gn) {
    h = (bn - rn) / d + 2;
  } else {
    h = (rn - gn) / d + 4;
  }

  return [h / 6, s, l];
}

function hueToChannel(p: number, q: number, t: number): number {
  let wrapped = t;
  if (wrapped < 0) wrapped += 1;
  if (wrapped > 1) wrapped -= 1;
  if (wrapped < 1 / 6) return p + (q - p) * 6 * wrapped;
  if (wrapped < 1 / 2) return q;
  if (wrapped < 2 / 3) return p + (q - p) * (2 / 3 - wrapped) * 6;
  return p;
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  if (s === 0) {
    const gray = Math.round(l * 255);
    return [gray, gray, gray];
  }

  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [
    Math.round(hueToChannel(p, q, h + 1 / 3) * 255),
    Math.round(hueToChannel(p, q, h) * 255),
    Math.round(hueToChannel(p, q, h - 1 / 3) * 255),
  ];
}

function linearizeChannel(channel: number): number {
  const normalized = channel / 255;
  return normalized <= 0.03928
    ? normalized / 12.92
    : Math.pow((normalized + 0.055) / 1.055, 2.4);
}

function relativeLuminance(r: number, g: number, b: number): number {
  return (
    0.2126 * linearizeChannel(r) +
    0.7152 * linearizeChannel(g) +
    0.0722 * linearizeChannel(b)
  );
}

function contrastOnDarkSurface(r: number, g: number, b: number): number {
  const fg = relativeLuminance(r, g, b);
  return (Math.max(fg, DARK_SURFACE_LUMINANCE) + 0.05) / (Math.min(fg, DARK_SURFACE_LUMINANCE) + 0.05);
}

function adaptHexForDarkMode(hex: string, role: LegendColorRole): string {
  const normalized = hex.toLowerCase();
  const mapped = LIGHT_TO_DARK_MAP[normalized];
  if (mapped) {
    return mapped;
  }

  const rgb = hexToRgb(normalized);
  if (!rgb) {
    return hex;
  }

  const [r, g, b] = rgb;
  const [h, s, l] = rgbToHsl(r, g, b);

  if (s < 0.12) {
    if (l >= 0.55) {
      return normalized;
    }
    const liftedL = Math.max(0.55, Math.min(0.93, 0.93 - l * 0.55));
    const [nr, ng, nb] = hslToRgb(h, s, liftedL);
    return rgbToHex(nr, ng, nb);
  }

  const targetContrast = role === "stroke" ? 4.8 : 3.5;
  if (contrastOnDarkSurface(r, g, b) >= targetContrast) {
    return normalized;
  }

  const adjustedS = Math.min(s, 0.9);
  let low = l;
  let high = 0.86;
  let bestRgb: [number, number, number] = hslToRgb(h, adjustedS, high);

  for (let i = 0; i < 12; i += 1) {
    const mid = (low + high) / 2;
    const candidate = hslToRgb(h, adjustedS, mid);
    if (contrastOnDarkSurface(candidate[0], candidate[1], candidate[2]) >= targetContrast) {
      bestRgb = candidate;
      high = mid;
    } else {
      low = mid;
    }
  }

  return rgbToHex(bestRgb[0], bestRgb[1], bestRgb[2]);
}

export function resolveLegendColor(
  color: string | undefined,
  theme: LegendColorTheme,
  role: LegendColorRole = "stroke",
): string {
  if (!color || color === "transparent" || color === "none") {
    return color ?? "transparent";
  }

  if (theme !== "dark") {
    return color;
  }

  const parsed = parseColorWithAlpha(color);
  if (parsed.isTransparent) {
    return "transparent";
  }

  const adaptedHex = adaptHexForDarkMode(parsed.hex, role);
  return formatColorWithAlpha(adaptedHex, parsed.alpha);
}
