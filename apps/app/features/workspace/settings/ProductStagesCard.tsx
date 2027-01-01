"use client";

import { useState } from "react";
import { useTheme } from "next-themes";
import {
  Alert01Icon,
  Cancel01Icon,
  Delete02Icon,
  PaintBoardIcon,
  PlusSignIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import { Button } from "@uprevit/ui/components/ui/button";
import { Dialog } from "@uprevit/ui/components/ui/dialog";
import { Input } from "@uprevit/ui/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@uprevit/ui/components/ui/popover";
import { cn } from "@uprevit/ui/lib/utils";
import { useUpdateWorkspace } from "@/hooks/workspace/useUpdateWorkspace";
import type { ProductStage, Workspace } from "@/types/workspace";
import {
  DEFAULT_PRODUCT_STAGE_COLOR,
  PRODUCT_STAGE_COLORS,
  getProductStagePalette,
  PRODUCT_STAGE_LIMIT,
  PRODUCT_STAGE_NAME_MAX_LENGTH,
  resolveProductStageColor,
} from "@/utils/product/product-stage";
import { getWorkbookTheme } from "@/utils/product/workbook-cell-colors";
import { SETTINGS_BUTTON_CLASS, SETTINGS_INPUT_CLASS, SettingsCard, SettingsCardHeader } from "./SettingsPrimitives";

function StageColorPicker({
  color,
  disabled,
  usedColors = [],
  onChange,
}: {
  color: string;
  disabled: boolean;
  usedColors?: string[];
  onChange: (color: string) => void;
}) {
  const { resolvedTheme } = useTheme();
  const palette = getProductStagePalette(getWorkbookTheme(resolvedTheme));
  const resolvedColor =
    resolveProductStageColor(color, resolvedTheme) ??
    resolveProductStageColor(DEFAULT_PRODUCT_STAGE_COLOR, resolvedTheme);
  const used = new Set(usedColors.map((value) => value.toLowerCase()));
  const defaultUsed = used.has(DEFAULT_PRODUCT_STAGE_COLOR.toLowerCase());

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          disabled={disabled}
          aria-label="Stage colour"
          className="flex h-8 w-10 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-sm border border-border bg-card text-fg-secondary transition-colors duration-150 ease-out hover:bg-surface-hover disabled:pointer-events-none disabled:opacity-50 dark:border-edge-3 dark:bg-surface-2"
        >
          <span
            aria-hidden
            className="size-2 shrink-0 rounded-full"
            style={{ backgroundColor: resolvedColor }}
          />
          <Icon icon={PaintBoardIcon} size={14} strokeWidth={1.8} />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-[156px] p-2.5" align="start">
        <div className="flex flex-col gap-2.5">
          <span className="text-caption font-medium text-muted-foreground">
            Stage colour
          </span>
          <div className="grid grid-cols-4 gap-1.5">
            {palette.map((swatch, index) => {
              const selected = swatch === resolvedColor;
              const stageColor = PRODUCT_STAGE_COLORS[index] ?? DEFAULT_PRODUCT_STAGE_COLOR;
              const isUsed = used.has(stageColor.toLowerCase()) && !selected;
              return (
                <button
                  key={swatch}
                  type="button"
                  aria-label={isUsed ? `${swatch} (in use)` : swatch}
                  aria-pressed={selected}
                  disabled={isUsed}
                  onClick={() => onChange(stageColor)}
                  className={cn(
                    "size-7 rounded-sm border border-stroke-primary transition-all duration-150 hover:scale-105 hover:border-foreground/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-25",
                    selected &&
                      "border-foreground ring-1 ring-foreground ring-offset-1 ring-offset-popover",
                  )}
                  style={{ backgroundColor: swatch }}
                />
              );
            })}
          </div>
          <button
            type="button"
            disabled={defaultUsed}
            onClick={() => onChange(DEFAULT_PRODUCT_STAGE_COLOR)}
            className="border-t border-separator pt-2 text-left text-label font-medium text-muted-foreground transition-colors hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
          >
            Reset to default
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function ProductStagesCard({ workspace, readOnly }: { workspace: Workspace; readOnly: boolean }) {
  const { mutate: updateWorkspace, isPending } = useUpdateWorkspace();
  const stages = workspace.productStages ?? [];
  const [names, setNames] = useState<Record<string, string>>({});
  const [newName, setNewName] = useState("");
  const [newColor, setNewColor] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const deleting = stages.find((stage) => stage.id === deletingId) ?? null;

  const disabled = readOnly || isPending || saved;
  const atLimit = stages.length >= PRODUCT_STAGE_LIMIT;
  const usedStageColors = stages.map((stage) => stage.color.toLowerCase());
  const availableColors = PRODUCT_STAGE_COLORS.filter(
    (color) => !usedStageColors.includes(color.toLowerCase()),
  );
  const allowColorReuse = availableColors.length === 0;
  const effectiveNewColor =
    newColor &&
    (allowColorReuse || !usedStageColors.includes(newColor.toLowerCase()))
      ? newColor
      : (availableColors[0] ?? DEFAULT_PRODUCT_STAGE_COLOR);

  const save = (productStages: ProductStage[], onSuccess?: () => void) =>
    updateWorkspace(
      { productStages, productStagesRevision: workspace.productStagesRevision ?? 0 },
      {
        onSuccess: () => {
          setSaved(true);
          onSuccess?.();
        },
        onError: () => setNames({}),
      },
    );

  const updateStage = (id: string | undefined, patch: Partial<ProductStage>) =>
    save(stages.map((stage) => (stage.id === id ? { ...stage, ...patch } : stage)));

  const commitName = (stage: ProductStage) => {
    const draft = names[stage.id ?? ""];
    if (draft === undefined) return;
    const name = draft.trim();
    if (!name || name === stage.name) {
      setNames((current) => {
        const next = { ...current };
        delete next[stage.id ?? ""];
        return next;
      });
      return;
    }
    updateStage(stage.id, { name });
  };

  const addStage = () => {
    const name = newName.trim();
    if (!name) return;
    save([...stages, { name, color: effectiveNewColor }], () => {
      setNewName("");
      setNewColor("");
    });
  };

  return (
    <SettingsCard>
      <SettingsCardHeader title="Product stages" />
      <div className="flex flex-col gap-3 px-5 py-4">
        <p className="text-label leading-4.25 text-muted-foreground">
          Your workspace&apos;s own labels for where a product is. Editors set one on the latest version at any status. It never changes the status or unlocks content.
        </p>

        {stages.length > 0 && (
          <ul className="grid gap-1.5 sm:grid-cols-2">
            {stages.map((stage) => (
              <li key={stage.id} className="flex min-w-0 items-center gap-1.5">
                <StageColorPicker
                  color={stage.color}
                  disabled={disabled}
                  usedColors={
                    allowColorReuse
                      ? []
                      : stages
                          .filter((item) => item.id !== stage.id)
                          .map((item) => item.color.toLowerCase())
                  }
                  onChange={(color) => color !== stage.color.toLowerCase() && updateStage(stage.id, { color })}
                />
                <Input
                  aria-label="Stage name"
                  value={names[stage.id ?? ""] ?? stage.name}
                  maxLength={PRODUCT_STAGE_NAME_MAX_LENGTH}
                  readOnly={readOnly}
                  disabled={isPending || saved}
                  onChange={(event) => setNames((current) => ({ ...current, [stage.id ?? ""]: event.target.value }))}
                  onBlur={() => commitName(stage)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") event.currentTarget.blur();
                  }}
                  className={cn(SETTINGS_INPUT_CLASS, "h-8 min-w-0 flex-1")}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  disabled={disabled}
                  aria-label={`Delete ${stage.name}`}
                  className="h-8 w-7 shrink-0 rounded-sm text-muted-foreground hover:bg-surface-hover hover:text-destructive"
                  onClick={() => setDeletingId(stage.id ?? null)}
                >
                  <Icon icon={Delete02Icon} size={14} strokeWidth={1.9} />
                </Button>
              </li>
            ))}
          </ul>
        )}

        {!readOnly && (
          <form
            className="flex items-center gap-1.5"
            onSubmit={(event) => {
              event.preventDefault();
              addStage();
            }}
          >
            <StageColorPicker
              color={effectiveNewColor}
              disabled={disabled || atLimit}
              usedColors={allowColorReuse ? [] : usedStageColors}
              onChange={setNewColor}
            />
            <Input
              aria-label="New stage name"
              placeholder={
                atLimit
                  ? `Up to ${PRODUCT_STAGE_LIMIT} stages`
                  : "New stage, e.g. With notified body"
              }
              value={newName}
              maxLength={PRODUCT_STAGE_NAME_MAX_LENGTH}
              disabled={disabled || atLimit}
              onChange={(event) => setNewName(event.target.value)}
              className={cn(SETTINGS_INPUT_CLASS, "h-8 min-w-0 flex-1")}
            />
            <Button
              type="submit"
              variant="outline"
              disabled={disabled || atLimit || !newName.trim()}
              className={SETTINGS_BUTTON_CLASS}
            >
              <Icon icon={PlusSignIcon} size={14} strokeWidth={1.9} />
              Add
            </Button>
          </form>
        )}
      </div>

      <Dialog open={!!deleting} onOpenChange={(open) => !open && setDeletingId(null)}>
        <AppDialogContent
          title={`Delete ${deleting?.name ?? "stage"}`}
          description="Delete this product stage."
          variant="confirm-destructive"
          size="md"
          confirmContent={{
            heading: "Delete stage",
            message: (
              <>
                <strong>{deleting?.name}</strong> might be in use on products. Deleting it removes it from
                those products. Their status and content are not affected.
              </>
            ),
            icon: Alert01Icon,
          }}
          primaryAction={{
            label: "Delete",
            loadingLabel: "Deleting…",
            loading: isPending,
            disabled: isPending || saved,
            icon: Delete02Icon,
            variant: "destructive",
            onClick: () => deleting && save(stages.filter((stage) => stage.id !== deleting.id), () => setDeletingId(null)),
          }}
          secondaryAction={{ label: "Cancel", disabled: isPending, icon: Cancel01Icon }}
        />
      </Dialog>
    </SettingsCard>
  );
}
