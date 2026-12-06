"use client";

import { useEffect, useRef, useState } from "react";

import { PaintBoardIcon } from "@hugeicons/core-free-icons";
import { Slider } from "@uprevit/ui/components/ui/slider";
import { Label } from "@uprevit/ui/components/ui/label";
import ToolboxPanel, { PanelProps } from "../ui/ToolboxPanel";
import ColorPicker from "../ui/ColorPicker";
import { defaultColorsWithTransparent } from "@/types/colors";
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

type FillPanelProps = PanelProps & {
  hasStroke?: boolean;
};

const readFillState = (editor: PanelProps["markerEditor"]) => {
  const parsed = parseColorWithAlpha(editor.fillColor);
  const effectiveAlpha = parsed.isTransparent
    ? 0
    : Math.round(parsed.alpha * editor.opacity * 100) / 100;
  return {
    hex: parsed.hex,
    alpha: effectiveAlpha,
    isTransparent: parsed.isTransparent,
  };
};

const FillPanelBody = ({
  markerEditor,
  variant = "ghost",
  hasStroke = false,
  onMarkerChange,
}: FillPanelProps) => {
  const markerEditorRef = useRef(markerEditor);
  const [fillState, setFillState] = useState(() => readFillState(markerEditor));

  useEffect(() => {
    markerEditorRef.current = markerEditor;
  }, [markerEditor]);

  const syncFromEditor = () => {
    setFillState(readFillState(markerEditorRef.current));
  };

  const handleFillColorChange = (newHex: string) => {
    const editor = markerEditorRef.current;
    normalizeMarkerOpacityToChannels(editor, true, hasStroke);

    if (newHex === "transparent") {
      editor.fillColor = "transparent";
      setFillState({ hex: "transparent", alpha: 0, isTransparent: true });
    } else {
      const nextAlpha = fillState.isTransparent ? 1 : fillState.alpha || 1;
      editor.fillColor = formatColorWithAlpha(newHex, nextAlpha);
      setFillState({ hex: newHex, alpha: nextAlpha, isTransparent: false });
    }

    notifyMarkerStateChanged(editor);
    onMarkerChange?.();
  };

  const handleFillOpacityChange = (percent: number) => {
    const editor = markerEditorRef.current;
    if (fillState.isTransparent) return;

    normalizeMarkerOpacityToChannels(editor, true, hasStroke);
    const nextAlpha = Math.max(0, Math.min(1, percent / 100));
    editor.fillColor = formatColorWithAlpha(fillState.hex, nextAlpha);
    setFillState((prev) => ({ ...prev, alpha: nextAlpha }));

    notifyMarkerStateChanged(editor);
    onMarkerChange?.();
  };

  const fillOpacityPercent = Math.round(fillState.alpha * 100);

  return (
    <ToolboxPanel
      title="Fill"
      icon={PaintBoardIcon}
      variant={variant}
      onOpenChange={(open) => {
        if (open) syncFromEditor();
      }}
    >
      <div className="flex flex-col gap-4">
        <ColorPicker
          color={fillState.hex}
          colors={defaultColorsWithTransparent}
          onValueChange={handleFillColorChange}
        />

        <div className="flex flex-col gap-2.5 border-t border-separator pt-3">
          <div className="flex items-center justify-between gap-2">
            <Label className="text-xs font-medium text-foreground">
              Fill opacity
            </Label>
            <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
              {fillState.isTransparent ? "No fill" : `${fillOpacityPercent}%`}
            </span>
          </div>
          <Slider
            aria-label="Fill opacity"
            value={[fillOpacityPercent]}
            min={0}
            max={100}
            step={5}
            disabled={fillState.isTransparent}
            onValueChange={(value) => handleFillOpacityChange(value[0])}
          />
        </div>
      </div>
    </ToolboxPanel>
  );
};

const FillPanel = (props: FillPanelProps) => {
  const markerKey = getMarkerEditorKey(props.markerEditor as object);
  return <FillPanelBody key={markerKey} {...props} />;
};

export default FillPanel;
