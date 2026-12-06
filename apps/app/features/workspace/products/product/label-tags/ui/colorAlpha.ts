import { type MarkerBaseEditor, TextMarkerEditor } from "@markerjs/markerjs3";

export type ParsedColor = {
  hex: string;
  alpha: number;
  isTransparent: boolean;
};

const HEX6_PATTERN = /^#([0-9a-f]{6})$/i;
const HEX3_PATTERN = /^#([0-9a-f]{3})$/i;
const HEX8_PATTERN = /^#([0-9a-f]{8})$/i;
const RGBA_PATTERN =
  /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/i;

function clampByte(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value)));
}

function clampAlpha(value: number): number {
  if (!Number.isFinite(value)) return 1;
  return Math.max(0, Math.min(1, Math.round(value * 100) / 100));
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    "#" +
    [r, g, b]
      .map((channel) => clampByte(channel).toString(16).padStart(2, "0"))
      .join("")
  );
}

function hexToRgb(hex: string): [number, number, number] | null {
  const match6 = HEX6_PATTERN.exec(hex.trim());
  if (match6) {
    const raw = match6[1];
    return [
      parseInt(raw.slice(0, 2), 16),
      parseInt(raw.slice(2, 4), 16),
      parseInt(raw.slice(4, 6), 16),
    ];
  }
  const match3 = HEX3_PATTERN.exec(hex.trim());
  if (match3) {
    const raw = match3[1];
    return [
      parseInt(raw[0] + raw[0], 16),
      parseInt(raw[1] + raw[1], 16),
      parseInt(raw[2] + raw[2], 16),
    ];
  }
  return null;
}

export function parseColorWithAlpha(color: string | undefined): ParsedColor {
  const trimmed = (color ?? "").trim();
  if (!trimmed || trimmed.toLowerCase() === "transparent" || trimmed.toLowerCase() === "none") {
    return { hex: "transparent", alpha: 0, isTransparent: true };
  }

  const hex6 = HEX6_PATTERN.exec(trimmed);
  if (hex6) {
    return { hex: `#${hex6[1].toLowerCase()}`, alpha: 1, isTransparent: false };
  }

  const hex3 = HEX3_PATTERN.exec(trimmed);
  if (hex3) {
    const [r, g, b] = hex3[1];
    return {
      hex: `#${r}${r}${g}${g}${b}${b}`.toLowerCase(),
      alpha: 1,
      isTransparent: false,
    };
  }

  const hex8 = HEX8_PATTERN.exec(trimmed);
  if (hex8) {
    const raw = hex8[1];
    const alpha = clampAlpha(parseInt(raw.slice(6, 8), 16) / 255);
    return {
      hex: `#${raw.slice(0, 6).toLowerCase()}`,
      alpha,
      isTransparent: false,
    };
  }

  const rgba = RGBA_PATTERN.exec(trimmed);
  if (rgba) {
    const r = Number(rgba[1]);
    const g = Number(rgba[2]);
    const b = Number(rgba[3]);
    const a = rgba[4] !== undefined ? Number(rgba[4]) : 1;
    return {
      hex: rgbToHex(r, g, b),
      alpha: clampAlpha(a),
      isTransparent: false,
    };
  }

  return { hex: trimmed, alpha: 1, isTransparent: false };
}

export function formatColorWithAlpha(hex: string, alpha: number): string {
  const trimmed = hex.trim();
  if (!trimmed || trimmed.toLowerCase() === "transparent") {
    return "transparent";
  }

  const clamped = clampAlpha(alpha);
  const rgb = hexToRgb(trimmed);
  if (!rgb) {
    return trimmed;
  }

  if (clamped >= 1) {
    return rgbToHex(rgb[0], rgb[1], rgb[2]);
  }

  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${clamped})`;
}

export function normalizeMarkerOpacityToChannels(
  markerEditor: MarkerBaseEditor,
  hasFill: boolean,
  hasStroke: boolean,
) {
  const overallOpacity = markerEditor.opacity;
  if (overallOpacity >= 1) return;

  if (hasFill) {
    const parsedFill = parseColorWithAlpha(markerEditor.fillColor);
    if (!parsedFill.isTransparent) {
      markerEditor.fillColor = formatColorWithAlpha(
        parsedFill.hex,
        parsedFill.alpha * overallOpacity,
      );
    }
  }

  if (hasStroke) {
    const parsedStroke = parseColorWithAlpha(markerEditor.strokeColor);
    if (!parsedStroke.isTransparent) {
      markerEditor.strokeColor = formatColorWithAlpha(
        parsedStroke.hex,
        parsedStroke.alpha * overallOpacity,
      );
    }
  }

  if (markerEditor instanceof TextMarkerEditor) {
    const parsedText = parseColorWithAlpha(markerEditor.color);
    if (!parsedText.isTransparent) {
      markerEditor.color = formatColorWithAlpha(
        parsedText.hex,
        parsedText.alpha * overallOpacity,
      );
    }
  }

  markerEditor.opacity = 1;
}

export function notifyMarkerStateChanged(markerEditor: MarkerBaseEditor) {
  const editorWithStateHook = markerEditor as unknown as {
    stateChanged?: () => void;
  };
  editorWithStateHook.stateChanged?.();
}
