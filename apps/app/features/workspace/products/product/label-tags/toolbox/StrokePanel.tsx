"use client";

import { FC, SVGProps, useEffect, useRef, useState } from "react";

import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowLeftRightIcon,
  LineIcon,
  PencilIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Slider } from "@uprevit/ui/components/ui/slider";
import { Input } from "@uprevit/ui/components/ui/input";
import ToolboxPanel, { PanelProps } from "../ui/ToolboxPanel";
import { Label } from "@uprevit/ui/components/ui/label";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@uprevit/ui/components/ui/toggle-group";
import { ArrowMarkerEditor, ArrowType } from "@markerjs/markerjs3";
import ColorPicker from "../ui/ColorPicker";
import {
  formatColorWithAlpha,
  normalizeMarkerOpacityToChannels,
  notifyMarkerStateChanged,
  parseColorWithAlpha,
} from "../ui/colorAlpha";

const StrokeStyleVisual: FC<SVGProps<SVGSVGElement>> = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="butt"
    strokeLinejoin="round"
  >
    <path strokeDasharray={props.strokeDasharray} d="M2,12 H22" />
  </svg>
);

let markerEditorIdCounter = 0;
const markerEditorIds = new WeakMap<object, number>();

const getMarkerEditorKey = (editor: object) => {
  if (!markerEditorIds.has(editor)) {
    markerEditorIdCounter += 1;
    markerEditorIds.set(editor, markerEditorIdCounter);
  }
  return markerEditorIds.get(editor) ?? 0;
};

type StrokePanelProps = PanelProps & {
  hasFill?: boolean;
};

const readStrokeColorState = (editor: PanelProps["markerEditor"]) => {
  const parsed = parseColorWithAlpha(editor.strokeColor);
  const effectiveAlpha = parsed.isTransparent
    ? 0
    : Math.round(parsed.alpha * editor.opacity * 100) / 100;
  return {
    hex: parsed.hex,
    alpha: effectiveAlpha,
    isTransparent: parsed.isTransparent,
  };
};

const StrokePanelBody = ({
  markerEditor,
  variant = "ghost",
  hasFill = false,
  onMarkerChange,
}: StrokePanelProps) => {
  const markerEditorRef = useRef(markerEditor);
  const [strokeWidth, setStrokeWidth] = useState(
    () => markerEditor.strokeWidth,
  );
  const [strokeStyle, setStrokeStyle] = useState(() =>
    markerEditor.strokeDasharray === "" ? "0" : markerEditor.strokeDasharray,
  );
  const [strokeColorState, setStrokeColorState] = useState(() =>
    readStrokeColorState(markerEditor),
  );
  const [arrowType, setArrowType] = useState(() =>
    markerEditor.is(ArrowMarkerEditor) ? markerEditor.arrowType : "none",
  );

  useEffect(() => {
    markerEditorRef.current = markerEditor;
  }, [markerEditor]);

  const syncFromEditor = () => {
    const editor = markerEditorRef.current;
    setStrokeWidth(editor.strokeWidth);
    setStrokeStyle(
      editor.strokeDasharray === "" ? "0" : editor.strokeDasharray,
    );
    setStrokeColorState(readStrokeColorState(editor));
    if (editor.is(ArrowMarkerEditor)) {
      setArrowType(editor.arrowType);
    }
  };

  const handleStrokeWidthChange = (newValue: number) => {
    if (!Number.isFinite(newValue)) return;
    const clamped = Math.max(0, Math.min(50, newValue));
    markerEditorRef.current.strokeWidth = clamped;
    setStrokeWidth(clamped);
    onMarkerChange?.();
  };

  const handleStrokeStyleChange = (newValue: string) => {
    if (!newValue) return;
    markerEditorRef.current.strokeDasharray = newValue;
    setStrokeStyle(newValue);
    onMarkerChange?.();
  };

  const handleStrokeColorChange = (newHex: string) => {
    const editor = markerEditorRef.current;
    normalizeMarkerOpacityToChannels(editor, hasFill, true);

    if (newHex === "transparent") {
      editor.strokeColor = "transparent";
      setStrokeColorState({
        hex: "transparent",
        alpha: 0,
        isTransparent: true,
      });
    } else {
      const nextAlpha = strokeColorState.isTransparent
        ? 1
        : strokeColorState.alpha || 1;
      editor.strokeColor = formatColorWithAlpha(newHex, nextAlpha);
      setStrokeColorState({
        hex: newHex,
        alpha: nextAlpha,
        isTransparent: false,
      });
      if (editor.strokeWidth <= 0) {
        editor.strokeWidth = 2;
        setStrokeWidth(2);
      }
    }

    notifyMarkerStateChanged(editor);
    onMarkerChange?.();
  };

  const handleStrokeOpacityChange = (percent: number) => {
    const editor = markerEditorRef.current;
    if (strokeColorState.isTransparent || strokeWidth <= 0) return;

    normalizeMarkerOpacityToChannels(editor, hasFill, true);
    const nextAlpha = Math.max(0, Math.min(1, percent / 100));
    editor.strokeColor = formatColorWithAlpha(strokeColorState.hex, nextAlpha);
    setStrokeColorState((prev) => ({ ...prev, alpha: nextAlpha }));

    notifyMarkerStateChanged(editor);
    onMarkerChange?.();
  };

  const handleArrowTypeChange = (newValue: ArrowType) => {
    if (!newValue || !markerEditorRef.current.is(ArrowMarkerEditor)) {
      return;
    }
    markerEditorRef.current.arrowType = newValue;
    setArrowType(newValue);
    notifyMarkerStateChanged(markerEditorRef.current);
    onMarkerChange?.();
  };

  const borderOpacityDisabled =
    strokeColorState.isTransparent || strokeWidth <= 0;
  const borderOpacityPercent = Math.round(strokeColorState.alpha * 100);

  return (
    <ToolboxPanel
      title="Stroke"
      icon={PencilIcon}
      variant={variant}
      onOpenChange={(open) => {
        if (open) syncFromEditor();
      }}
    >
      <div className="flex flex-col space-y-3">
        <div className="flex items-center justify-between space-x-2">
          <Label htmlFor="strokeWidthInput">Width</Label>
          <Input
            id="strokeWidthInput"
            value={strokeWidth}
            type="number"
            min={0}
            max={50}
            step={1}
            className="h-7 w-16 px-2 text-right font-mono text-xs tabular-nums"
            onChange={(ev) => handleStrokeWidthChange(ev.target.valueAsNumber)}
          />
        </div>
        <Slider
          aria-label="Stroke width"
          value={[strokeWidth]}
          min={0}
          max={50}
          step={1}
          onValueChange={(ev) => handleStrokeWidthChange(ev[0])}
        />
      </div>

      <div className="flex items-center justify-between space-x-4">
        <Label>Style</Label>
        <ToggleGroup
          type="single"
          value={strokeStyle}
          variant="outline"
          onValueChange={handleStrokeStyleChange}
        >
          <ToggleGroupItem value="0" title="Solid">
            <StrokeStyleVisual strokeDasharray="0" />
          </ToggleGroupItem>
          <ToggleGroupItem value="4,4" title="Dashed">
            <StrokeStyleVisual strokeDasharray="4,4" />
          </ToggleGroupItem>
          <ToggleGroupItem value="2,3" title="Dotted">
            <StrokeStyleVisual strokeDasharray="2,3" />
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      {markerEditor.is(ArrowMarkerEditor) && (
        <div className="flex items-center justify-between space-x-4">
          <Label>Arrows</Label>
          <ToggleGroup
            type="single"
            value={arrowType}
            variant="outline"
            onValueChange={handleArrowTypeChange}
          >
            <ToggleGroupItem value="none" title="None">
              <Icon icon={LineIcon} size={14} strokeWidth={2} />
            </ToggleGroupItem>
            <ToggleGroupItem value="start" title="Start">
              <Icon icon={ArrowLeft01Icon} size={14} strokeWidth={2} />
            </ToggleGroupItem>
            <ToggleGroupItem value="end" title="End">
              <Icon icon={ArrowRight01Icon} size={14} strokeWidth={2} />
            </ToggleGroupItem>
            <ToggleGroupItem value="both" title="Both">
              <Icon icon={ArrowLeftRightIcon} size={14} strokeWidth={2} />
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      )}

      <div className="flex flex-col gap-3">
        <Label>Color</Label>
        <ColorPicker
          color={strokeColorState.hex}
          onValueChange={handleStrokeColorChange}
        />
      </div>

      <div className="flex flex-col gap-2.5 border-t border-separator pt-3">
        <div className="flex items-center justify-between gap-2">
          <Label className="text-xs font-medium text-foreground">
            Border opacity
          </Label>
          <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
            {borderOpacityDisabled ? "No border" : `${borderOpacityPercent}%`}
          </span>
        </div>
        <Slider
          aria-label="Border opacity"
          value={[borderOpacityPercent]}
          min={0}
          max={100}
          step={5}
          disabled={borderOpacityDisabled}
          onValueChange={(value) => handleStrokeOpacityChange(value[0])}
        />
      </div>
    </ToolboxPanel>
  );
};

const StrokePanel = (props: StrokePanelProps) => {
  const markerKey = getMarkerEditorKey(props.markerEditor as object);
  return <StrokePanelBody key={markerKey} {...props} />;
};

export default StrokePanel;
