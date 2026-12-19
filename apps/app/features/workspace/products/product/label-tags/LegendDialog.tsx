"use client";

import { useState } from "react";
import { useTheme } from "next-themes";
import { Dialog } from "@uprevit/ui/components/ui/dialog";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import { Field, FieldError, FieldGroup } from "@uprevit/ui/components/ui/field";
import { Slider } from "@uprevit/ui/components/ui/slider";
import {
  InputGroup,
  InputGroupInput,
} from "@uprevit/ui/components/ui/input-group";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@uprevit/ui/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { cn } from "@uprevit/ui/lib/utils";
import {
  DEFAULT_LEGEND_ITEM,
  LegendFormValues,
  LegendShape,
  LegendStrokeStyle,
} from "./legendTypes";
import { LegendSwatch } from "./LegendSwatch";
import {
  LegendColorRole,
  LegendColorTheme,
  resolveLegendColor,
} from "./legendColors";
import { FormFieldLabel } from "@/components/common/FormFieldLabel";
import {
  ArrowUpRight01Icon,
  EllipseIcon,
  LinerIcon,
  SquareIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";

type LegendDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "add" | "edit";
  defaultValues?: LegendFormValues | null;
  onSave: (values: LegendFormValues) => Promise<boolean>;
  disabled?: boolean;
};

const LEGEND_SWATCH_PALETTE = [
  "#171717",
  "#52525B",
  "#DC2626",
  "#EA580C",
  "#D97706",
  "#16A34A",
  "#0D9488",
  "#2563EB",
  "#7F22FE",
  "#DB2777",
  "#FFFFFF",
] as const;

const FILL_SWATCH_PALETTE = ["transparent", ...LEGEND_SWATCH_PALETTE] as const;

const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;

const shapeOptions = [
  { value: "rectangle", title: "Rectangle", icon: SquareIcon },
  { value: "ellipse", title: "Ellipse", icon: EllipseIcon },
  { value: "line", title: "Line", icon: LinerIcon },
  { value: "arrow", title: "Arrow", icon: ArrowUpRight01Icon },
] as const;

const strokeStyleOptions = [
  { value: "solid", label: "Solid" },
  { value: "dashed", label: "Dashed" },
  { value: "dotted", label: "Dotted" },
] as const;

function SwatchChip({
  color,
  theme,
  role,
  className,
}: {
  color: string;
  theme: LegendColorTheme;
  role: LegendColorRole;
  className?: string;
}) {
  const isTransparent = !color || color === "transparent";
  const displayColor = isTransparent
    ? color
    : resolveLegendColor(color, theme, role);

  return (
    <span
      aria-hidden="true"
      className={cn(
        "size-4 shrink-0 rounded-[4px] border border-stroke-primary dark:border-edge-3",
        className,
      )}
      style={
        isTransparent
          ? {
              backgroundColor: "var(--card)",
              backgroundImage:
                "linear-gradient(135deg, transparent 44%, var(--destructive) 44%, var(--destructive) 56%, transparent 56%)",
            }
          : { backgroundColor: displayColor }
      }
    />
  );
}

function ColorMetricControl({
  label,
  popoverTitle,
  color,
  palette,
  theme,
  role,
  allowTransparent = false,
  metricLabel,
  metricValue,
  metricUnit,
  metricMin,
  metricMax,
  metricStep,
  metricDisabled = false,
  disabled = false,
  onColorChange,
  onMetricChange,
}: {
  label: string;
  popoverTitle: string;
  color: string;
  palette: readonly string[];
  theme: LegendColorTheme;
  role: LegendColorRole;
  allowTransparent?: boolean;
  metricLabel: string;
  metricValue: number;
  metricUnit: string;
  metricMin: number;
  metricMax: number;
  metricStep: number;
  metricDisabled?: boolean;
  disabled?: boolean;
  onColorChange: (color: string) => void;
  onMetricChange: (value: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const [hexDraft, setHexDraft] = useState(
    color === "transparent" ? "#FFFFFF" : color,
  );

  const isTransparent = !color || color === "transparent";
  const displayColorLabel = isTransparent ? "None" : color.toUpperCase();
  const nativeColorValue = HEX_COLOR_PATTERN.test(color) ? color : "#171717";

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      setHexDraft(isTransparent ? "" : color.toUpperCase());
    }
    setOpen(nextOpen);
  };

  const commitHexDraft = (raw: string) => {
    const trimmed = raw.trim();
    const withHash = trimmed.startsWith("#") ? trimmed : `#${trimmed}`;
    if (HEX_COLOR_PATTERN.test(withHash)) {
      onColorChange(withHash.toLowerCase());
      setHexDraft(withHash.toUpperCase());
    }
  };

  const handleNumberChange = (raw: string) => {
    if (raw === "") {
      onMetricChange(metricMin);
      return;
    }
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) return;
    onMetricChange(Math.max(metricMin, Math.min(metricMax, parsed)));
  };

  return (
    <Field className="gap-2.5">
      <div className="flex h-5 items-center justify-between gap-2">
        <FormFieldLabel label={label} className="w-auto min-w-0" />
        <span className="shrink-0 whitespace-nowrap font-ui text-[11px] leading-4 text-muted-foreground tabular-nums">
          {disabled && allowTransparent
            ? "N/A"
            : isTransparent && allowTransparent
              ? "No fill"
              : `${metricValue}${metricUnit}`}
        </span>
      </div>

      <div
        className={cn(
          "flex h-[34px] items-center rounded-md border border-border bg-card transition-[border-color,box-shadow] focus-within:border-foreground focus-within:ring-[3px] focus-within:ring-foreground/[0.06] dark:border-edge-2 dark:bg-surface-2 dark:focus-within:ring-foreground/10",
          disabled && "pointer-events-none opacity-50",
        )}
      >
        <Popover open={open} onOpenChange={handleOpenChange}>
          <PopoverTrigger asChild>
            <button
              type="button"
              disabled={disabled}
              aria-label={`Choose ${popoverTitle.toLowerCase()}`}
              className="flex h-full min-w-0 flex-1 items-center gap-1.5 rounded-l-[5px] px-2 text-left transition-colors hover:bg-surface-hover/70 focus-visible:outline-none"
            >
              <SwatchChip color={color} theme={theme} role={role} />
              <span className="truncate font-ui tabular-nums text-[11.5px] leading-4 text-foreground">
                {displayColorLabel}
              </span>
            </button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-[232px] p-3">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-label font-medium text-foreground">
                  {popoverTitle}
                </span>
                {allowTransparent && !isTransparent && (
                  <button
                    type="button"
                    onClick={() => {
                      onColorChange("transparent");
                      setOpen(false);
                    }}
                    className="text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground"
                  >
                    No fill
                  </button>
                )}
              </div>

              <div className="grid grid-cols-6 gap-1.5">
                {palette.map((swatch) => {
                  const isSwatchTransparent = swatch === "transparent";
                  const isSelected =
                    swatch.toLowerCase() === color.toLowerCase();
                  return (
                    <button
                      key={swatch}
                      type="button"
                      aria-label={isSwatchTransparent ? "No fill" : swatch}
                      aria-pressed={isSelected}
                      title={isSwatchTransparent ? "No fill" : swatch}
                      onClick={() => {
                        onColorChange(swatch);
                        setHexDraft(
                          isSwatchTransparent ? "" : swatch.toUpperCase(),
                        );
                        setOpen(false);
                      }}
                      className={cn(
                        "size-7 rounded-sm border border-stroke-primary transition-all duration-150 hover:scale-105 hover:border-foreground/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        isSelected &&
                          "border-foreground ring-1 ring-foreground ring-offset-1 ring-offset-popover",
                      )}
                      style={
                        isSwatchTransparent
                          ? {
                              backgroundColor: "var(--card)",
                              backgroundImage:
                                "linear-gradient(135deg, transparent 45%, var(--destructive) 45%, var(--destructive) 55%, transparent 55%)",
                            }
                          : {
                              backgroundColor: resolveLegendColor(
                                swatch,
                                theme,
                                role,
                              ),
                            }
                      }
                    />
                  );
                })}
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-separator pt-2.5">
                <span className="text-label text-muted-foreground">Custom</span>
                <div className="flex h-7 items-center gap-1.5 rounded-sm border border-border bg-card px-2 focus-within:border-foreground dark:border-edge-2 dark:bg-surface-2">
                  <label className="relative flex size-3.5 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[3px] border border-stroke-primary">
                    <span
                      className="size-full"
                      style={{ backgroundColor: nativeColorValue }}
                    />
                    <input
                      type="color"
                      aria-label={`Custom ${popoverTitle.toLowerCase()} picker`}
                      value={nativeColorValue}
                      onChange={(e) => {
                        onColorChange(e.target.value);
                        setHexDraft(e.target.value.toUpperCase());
                      }}
                      className="absolute inset-0 cursor-pointer opacity-0"
                    />
                  </label>
                  <input
                    type="text"
                    aria-label={`Custom ${popoverTitle.toLowerCase()} hex`}
                    value={hexDraft}
                    placeholder="#171717"
                    maxLength={7}
                    onChange={(e) => {
                      const next = e.target.value;
                      setHexDraft(next);
                      commitHexDraft(next);
                    }}
                    onBlur={() => {
                      if (!HEX_COLOR_PATTERN.test(hexDraft)) {
                        setHexDraft(isTransparent ? "" : color.toUpperCase());
                      }
                    }}
                    className="w-[62px] bg-transparent font-ui tabular-nums text-[11.5px] uppercase text-foreground outline-none placeholder:text-faint-foreground"
                  />
                </div>
              </div>
            </div>
          </PopoverContent>
        </Popover>

        <span aria-hidden="true" className="h-4 w-px shrink-0 bg-separator" />

        <div
          className={cn(
            "flex h-full w-[58px] shrink-0 items-center justify-end gap-0.5 px-2",
            metricDisabled && "justify-center opacity-50",
          )}
        >
          {metricDisabled ? (
            <span className="font-ui tabular-nums text-label text-faint-foreground select-none">
              —
            </span>
          ) : (
            <>
              <input
                type="number"
                aria-label={metricLabel}
                min={metricMin}
                max={metricMax}
                step={metricStep}
                value={metricValue}
                disabled={disabled}
                onChange={(e) => handleNumberChange(e.target.value)}
                className="w-7 bg-transparent text-right font-ui text-label text-foreground outline-none tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
              <span className="font-ui tabular-nums text-[11px] text-faint-foreground select-none">
                {metricUnit}
              </span>
            </>
          )}
        </div>
      </div>

      <Slider
        aria-label={metricLabel}
        value={[metricValue]}
        min={metricMin}
        max={metricMax}
        step={metricStep}
        disabled={disabled || metricDisabled}
        onValueChange={(v) => onMetricChange(v[0])}
      />
    </Field>
  );
}

function LiveZonePreview({
  values,
  theme,
}: {
  values: LegendFormValues;
  theme: LegendColorTheme;
}) {
  const strokeColor = resolveLegendColor(
    values.strokeColor || "#171717",
    theme,
    "stroke",
  );
  const strokeWidth = Math.max(0, values.strokeWidth ?? 2);
  const dashArray =
    values.strokeStyle === "dashed"
      ? "8 5"
      : values.strokeStyle === "dotted"
        ? "2 4"
        : undefined;
  const hasFill = values.fillColor && values.fillColor !== "transparent";
  const fillColor = hasFill
    ? resolveLegendColor(values.fillColor, theme, "fill")
    : "none";
  const fillOpacity = hasFill ? (values.fillOpacity ?? 0.2) : 0;

  return (
    <svg
      viewBox="0 0 120 64"
      className="h-16 w-full max-w-[128px]"
      aria-hidden="true"
    >
      {values.shape === "rectangle" && (
        <rect
          x="10"
          y="10"
          width="100"
          height="44"
          rx="5"
          fill={fillColor}
          fillOpacity={fillOpacity}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={dashArray}
        />
      )}
      {values.shape === "ellipse" && (
        <ellipse
          cx="60"
          cy="32"
          rx="48"
          ry="22"
          fill={fillColor}
          fillOpacity={fillOpacity}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={dashArray}
        />
      )}
      {values.shape === "line" && (
        <line
          x1="14"
          y1="32"
          x2="106"
          y2="32"
          stroke={strokeColor}
          strokeWidth={strokeWidth || 2}
          strokeDasharray={dashArray}
          strokeLinecap="round"
        />
      )}
      {values.shape === "arrow" && (
        <g
          stroke={strokeColor}
          strokeWidth={strokeWidth || 2}
          strokeDasharray={dashArray}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        >
          <line x1="16" y1="32" x2="100" y2="32" />
          <polyline points="88,20 100,32 88,44" />
        </g>
      )}
    </svg>
  );
}

export function LegendDialog({
  open,
  onOpenChange,
  mode,
  defaultValues,
  onSave,
  disabled = false,
}: LegendDialogProps) {
  const { resolvedTheme } = useTheme();
  const legendTheme: LegendColorTheme =
    resolvedTheme === "dark" ? "dark" : "light";
  const [values, setValues] = useState<LegendFormValues>(() => ({
    ...DEFAULT_LEGEND_ITEM,
    ...defaultValues,
  }));
  const [textTouched, setTextTouched] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const isFormDisabled = disabled || isSaving;
  const isTextValid = values.text.trim().length > 0;
  const fillOpacityPercent = Math.round((values.fillOpacity ?? 0.2) * 100);
  const isLinearShape = values.shape === "line" || values.shape === "arrow";

  const handleSave = async () => {
    if (disabled || isSaving) {
      return;
    }
    if (!isTextValid) {
      setTextTouched(true);
      return;
    }
    setIsSaving(true);
    try {
      const success = await onSave({
        ...values,
        text: values.text.trim(),
      });
      if (success) {
        onOpenChange(false);
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <AppDialogContent
        title={mode === "add" ? "Add legend item" : "Edit legend item"}
        description="Configure legend appearance and label text."
        variant="form"
        size="xl"
        onPointerDownOutside={(event) => {
          if (isSaving) event.preventDefault();
        }}
        onEscapeKeyDown={(event) => {
          if (isSaving) event.preventDefault();
        }}
        primaryAction={{
          label: mode === "add" ? "Add to legend" : "Save changes",
          loadingLabel: mode === "add" ? "Adding…" : "Saving…",
          onClick: handleSave,
          loading: isSaving,
          disabled: disabled || isSaving,
        }}
        secondaryAction={{
          label: "Cancel",
          disabled: isSaving,
        }}
      >
        <div className="flex flex-col gap-5 p-5 sm:flex-row">
          <FieldGroup className="min-w-0 flex-1 gap-4">
            <Field data-invalid={textTouched && !isTextValid}>
              <FormFieldLabel htmlFor="legendText" label="Legend text" />
              <InputGroup size="md" className="bg-background">
                <InputGroupInput
                  id="legendText"
                  value={values.text}
                  placeholder="Describe the annotation"
                  disabled={isFormDisabled}
                  aria-invalid={textTouched && !isTextValid ? "true" : "false"}
                  onChange={(e) => {
                    setValues((prev) => ({ ...prev, text: e.target.value }));
                    if (!textTouched) setTextTouched(true);
                  }}
                  maxLength={80}
                />
              </InputGroup>
              {textTouched && !isTextValid ? (
                <FieldError>Text is required</FieldError>
              ) : null}
            </Field>

            <Field>
              <FormFieldLabel label="Shape" />
              <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Shape">
                {shapeOptions.map((option) => {
                  const isActive = values.shape === option.value;
                  return (
                    <Tooltip key={option.value}>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          role="radio"
                          aria-checked={isActive}
                          aria-label={option.title}
                          disabled={isFormDisabled}
                          onClick={() =>
                            setValues((prev) => ({
                              ...prev,
                              shape: option.value as LegendShape,
                            }))
                          }
                          className={cn(
                            "flex h-8 w-9 items-center justify-center rounded-sm border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
                            isActive
                              ? "border-foreground bg-foreground/[0.05] text-foreground"
                              : "border-border bg-card text-muted-foreground hover:bg-surface-hover hover:text-foreground dark:border-edge-2 dark:bg-surface-2",
                          )}
                        >
                          <Icon
                            icon={option.icon}
                            size={15}
                            strokeWidth={1.9}
                          />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="bottom">
                        {option.title}
                      </TooltipContent>
                    </Tooltip>
                  );
                })}
              </div>
            </Field>

            <Field>
              <FormFieldLabel label="Line style" />
              <div
                role="radiogroup"
                aria-label="Line style"
                className="flex items-center gap-0.5 rounded-md bg-muted p-[3px] dark:bg-surface-2"
              >
                {strokeStyleOptions.map((option) => {
                  const isActive =
                    (values.strokeStyle || "solid") === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      disabled={isFormDisabled}
                      onClick={() =>
                        setValues((prev) => ({
                          ...prev,
                          strokeStyle: option.value as LegendStrokeStyle,
                        }))
                      }
                      className={cn(
                        "flex h-[26px] flex-1 items-center justify-center rounded-sm border text-label transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
                        isActive
                          ? "border-stroke-primary bg-card font-medium text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.05)] dark:border-edge-2 dark:bg-surface-3"
                          : "border-transparent font-normal text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </Field>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <ColorMetricControl
                label="Fill"
                popoverTitle="Fill color"
                color={values.fillColor || "transparent"}
                palette={FILL_SWATCH_PALETTE}
                theme={legendTheme}
                role="fill"
                allowTransparent
                metricLabel="Fill opacity"
                metricValue={fillOpacityPercent}
                metricUnit="%"
                metricMin={0}
                metricMax={100}
                metricStep={5}
                metricDisabled={
                  isLinearShape ||
                  !values.fillColor ||
                  values.fillColor === "transparent"
                }
                disabled={isFormDisabled || isLinearShape}
                onColorChange={(fillColor) =>
                  setValues((prev) => ({ ...prev, fillColor }))
                }
                onMetricChange={(percent) =>
                  setValues((prev) => ({ ...prev, fillOpacity: percent / 100 }))
                }
              />

              <ColorMetricControl
                label="Border"
                popoverTitle="Border color"
                color={values.strokeColor || "#171717"}
                palette={LEGEND_SWATCH_PALETTE}
                theme={legendTheme}
                role="stroke"
                metricLabel="Border width"
                metricValue={values.strokeWidth ?? 2}
                metricUnit="px"
                metricMin={0}
                metricMax={12}
                metricStep={1}
                disabled={isFormDisabled}
                onColorChange={(strokeColor) =>
                  setValues((prev) => ({ ...prev, strokeColor }))
                }
                onMetricChange={(strokeWidth) =>
                  setValues((prev) => ({ ...prev, strokeWidth }))
                }
              />
            </div>
          </FieldGroup>

          <div className="flex w-full shrink-0 flex-col gap-1.5 sm:w-[160px]">
            <FormFieldLabel label="Live preview" />
            <div className="flex min-h-[144px] flex-1 flex-col items-center justify-center gap-3.5 rounded-[10px] border border-separator bg-subtle p-3.5">
              <LiveZonePreview values={values} theme={legendTheme} />
              <div className="flex w-full items-center gap-2 rounded-sm border border-separator bg-card px-2 py-1.5">
                <LegendSwatch
                  item={{ id: "preview", ...values }}
                  size={16}
                  theme={legendTheme}
                  className="shrink-0"
                />
                <span
                  className={cn(
                    "min-w-0 flex-1 truncate text-[11.5px] leading-[14px] font-medium",
                    values.text.trim()
                      ? "text-foreground"
                      : "text-muted-foreground",
                  )}
                >
                  {values.text.trim() || "Legend text"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </AppDialogContent>
    </Dialog>
  );
}
