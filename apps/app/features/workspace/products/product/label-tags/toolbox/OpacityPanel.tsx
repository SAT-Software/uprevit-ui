"use client";

import { useEffect, useRef, useState } from "react";

import { DropletIcon } from "@hugeicons/core-free-icons";
import { Slider } from "@uprevit/ui/components/ui/slider";
import { Label } from "@uprevit/ui/components/ui/label";
import ToolboxPanel, { PanelProps } from "../ui/ToolboxPanel";
import {
  formatColorWithAlpha,
  normalizeMarkerOpacityToChannels,
  notifyMarkerStateChanged,
  parseColorWithAlpha,
} from "../ui/colorAlpha";

let markerEditorIdCounter = 0;
const markerEditorIds = new WeakMap<object, number>();

const getMarkerEditorKey = (editor: object) => {
  if (!markerEditorIds.has(editor)) {
    markerEditorIdCounter += 1;
    markerEditorIds.set(editor, markerEditorIdCounter);
  }
  return markerEditorIds.get(editor) ?? 0;
};

type OpacityPanelProps = PanelProps & {
  canEditFill?: boolean;
  canEditStroke?: boolean;
};

const readOpacitySnapshot = (
  editor: PanelProps["markerEditor"],
  canEditFill: boolean,
  canEditStroke: boolean,
) => {
  const overall = editor.opacity;
  const parsedFill = canEditFill
    ? parseColorWithAlpha(editor.fillColor)
    : { hex: "transparent", alpha: 0, isTransparent: true };
  const parsedStroke = canEditStroke
    ? parseColorWithAlpha(editor.strokeColor)
    : { hex: "transparent", alpha: 0, isTransparent: true };

  return {
    overallPercent: Math.round(overall * 100),
    fillPercent: parsedFill.isTransparent
      ? 0
      : Math.round(parsedFill.alpha * overall * 100),
    fillDisabled: parsedFill.isTransparent,
    strokePercent:
      parsedStroke.isTransparent || editor.strokeWidth <= 0
        ? 0
        : Math.round(parsedStroke.alpha * overall * 100),
    strokeDisabled: parsedStroke.isTransparent || editor.strokeWidth <= 0,
  };
};

function OpacitySliderRow({
  id,
  label,
  value,
  disabled = false,
  disabledLabel,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  disabled?: boolean;
  disabledLabel?: string;
  onChange: (nextPercent: number) => void;
}) {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={id} className="text-xs font-medium text-foreground">
          {label}
        </Label>
        {disabled ? (
          <span className="font-ui tabular-nums text-[11px] text-muted-foreground">
            {disabledLabel ?? "N/A"}
          </span>
        ) : (
          <div className="flex h-7 items-center gap-0.5 rounded-sm border border-border bg-card px-2 focus-within:border-foreground dark:border-edge-2 dark:bg-surface-2">
            <input
              id={id}
              type="number"
              min={0}
              max={100}
              step={5}
              value={value}
              onChange={(ev) => {
                const parsed = Number(ev.target.value);
                if (!Number.isFinite(parsed)) return;
                onChange(Math.max(0, Math.min(100, Math.round(parsed))));
              }}
              className="w-8 bg-transparent text-right font-ui text-xs text-foreground outline-none tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />
            <span className="font-ui tabular-nums text-[11px] text-faint-foreground select-none">
              %
            </span>
          </div>
        )}
      </div>
      <Slider
        aria-label={label}
        value={[value]}
        min={0}
        max={100}
        step={5}
        disabled={disabled}
        onValueChange={(v) => onChange(v[0])}
      />
    </div>
  );
}

const OpacityPanelBody = ({
  markerEditor,
  variant = "ghost",
  canEditFill = false,
  canEditStroke = false,
  onMarkerChange,
}: OpacityPanelProps) => {
  const markerEditorRef = useRef(markerEditor);
  const splitChannels = canEditFill && canEditStroke;
  const [snapshot, setSnapshot] = useState(() =>
    readOpacitySnapshot(markerEditor, canEditFill, canEditStroke),
  );

  useEffect(() => {
    markerEditorRef.current = markerEditor;
  }, [markerEditor]);

  const syncFromEditor = () => {
    setSnapshot(
      readOpacitySnapshot(markerEditorRef.current, canEditFill, canEditStroke),
    );
  };

  const handleFillOpacityChange = (nextPercent: number) => {
    const editor = markerEditorRef.current;
    normalizeMarkerOpacityToChannels(editor, true, true);
    const parsedFill = parseColorWithAlpha(editor.fillColor);
    if (parsedFill.isTransparent) return;

    const clamped = Math.max(0, Math.min(100, nextPercent));
    editor.fillColor = formatColorWithAlpha(parsedFill.hex, clamped / 100);
    setSnapshot(readOpacitySnapshot(editor, canEditFill, canEditStroke));
    notifyMarkerStateChanged(editor);
    onMarkerChange?.();
  };

  const handleStrokeOpacityChange = (nextPercent: number) => {
    const editor = markerEditorRef.current;
    normalizeMarkerOpacityToChannels(editor, true, true);
    const parsedStroke = parseColorWithAlpha(editor.strokeColor);
    if (parsedStroke.isTransparent || editor.strokeWidth <= 0) return;

    const clamped = Math.max(0, Math.min(100, nextPercent));
    editor.strokeColor = formatColorWithAlpha(parsedStroke.hex, clamped / 100);
    setSnapshot(readOpacitySnapshot(editor, canEditFill, canEditStroke));
    notifyMarkerStateChanged(editor);
    onMarkerChange?.();
  };

  const handleOverallOpacityChange = (nextPercent: number) => {
    const editor = markerEditorRef.current;
    const clamped = Math.max(0, Math.min(100, nextPercent));
    editor.opacity = clamped / 100;
    setSnapshot((prev) => ({ ...prev, overallPercent: clamped }));
    notifyMarkerStateChanged(editor);
    onMarkerChange?.();
  };

  return (
    <ToolboxPanel
      title="Opacity"
      icon={DropletIcon}
      variant={variant}
      className="w-56 space-y-4"
      onOpenChange={(open) => {
        if (open) syncFromEditor();
      }}
    >
      {splitChannels ? (
        <div className="flex flex-col gap-4">
          <OpacitySliderRow
            id="fillOpacityInput"
            label="Fill opacity"
            value={snapshot.fillPercent}
            disabled={snapshot.fillDisabled}
            disabledLabel="No fill"
            onChange={handleFillOpacityChange}
          />
          <div className="border-t border-separator pt-3.5">
            <OpacitySliderRow
              id="borderOpacityInput"
              label="Border opacity"
              value={snapshot.strokePercent}
              disabled={snapshot.strokeDisabled}
              disabledLabel="No border"
              onChange={handleStrokeOpacityChange}
            />
          </div>
        </div>
      ) : (
        <OpacitySliderRow
          id="opacityInput"
          label="Opacity"
          value={snapshot.overallPercent}
          onChange={handleOverallOpacityChange}
        />
      )}
    </ToolboxPanel>
  );
};

const OpacityPanel = (props: OpacityPanelProps) => {
  const markerKey = getMarkerEditorKey(props.markerEditor as object);
  return <OpacityPanelBody key={markerKey} {...props} />;
};

export default OpacityPanel;
