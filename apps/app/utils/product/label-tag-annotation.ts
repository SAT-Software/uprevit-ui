import type { AnnotationState } from "@markerjs/markerjs3";

const IGNORED_COMPARISON_KEYS = new Set(["_id", "__v"]);

function canonicalizeValue(value: unknown): unknown {
  if (value === null || value === undefined) return value;

  if (typeof value === "number") {
    return Object.is(value, -0) ? 0 : value;
  }

  if (Array.isArray(value)) {
    return value.map((item) => canonicalizeValue(item));
  }

  if (typeof value === "object") {
    const record = value as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(record).sort()) {
      if (IGNORED_COMPARISON_KEYS.has(key)) continue;
      const entry = record[key];
      if (entry === undefined) continue;
      sorted[key] = canonicalizeValue(entry);
    }
    return sorted;
  }

  return value;
}

function normalizeMarkers(
  markers: AnnotationState["markers"] | undefined,
): AnnotationState["markers"] {
  if (!markers) return [];

  return markers.map((marker) => {
    const typeName = marker.typeName;
    return {
      ...marker,
      typeName:
        typeof typeName === "string" ? typeName.toLowerCase() : typeName,
    };
  });
}

export function normalizeAnnotationForComparison(
  state: AnnotationState | undefined | null,
): AnnotationState | null {
  if (!state) return null;

  return {
    ...state,
    markers: normalizeMarkers(state.markers),
  };
}

export function serializeAnnotationForComparison(
  state: AnnotationState | undefined | null,
): string {
  const normalized = normalizeAnnotationForComparison(state);
  if (!normalized) return "";
  return JSON.stringify(canonicalizeValue(normalized));
}

export function annotationsMatchForComparison(
  left: AnnotationState | undefined | null,
  right: AnnotationState | undefined | null,
): boolean {
  return (
    serializeAnnotationForComparison(left) ===
    serializeAnnotationForComparison(right)
  );
}
