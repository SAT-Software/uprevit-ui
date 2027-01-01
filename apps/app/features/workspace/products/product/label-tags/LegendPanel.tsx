"use client";

import { Dialog, DialogTrigger } from "@uprevit/ui/components/ui/dialog";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import { Button } from "@uprevit/ui/components/ui/button";
import { Label } from "@uprevit/ui/components/ui/label";
import { Switch } from "@uprevit/ui/components/ui/switch";
import { useUpdateProductTabData } from "@/hooks/product/useUpdateProductTabData";
import {
  Add01Icon,
  Delete02Icon,
  Layers01Icon,
  PencilEdit02Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { cn } from "@uprevit/ui/lib/utils";
import {
  PRODUCT_CARD_ACTION_CLASS,
  PRODUCT_ICON_ACTION_CLASS,
  ProductCardEmptyState,
} from "../ProductTabPrimitives";
import { ScrollArea } from "@uprevit/ui/components/ui/scroll-area";
import { useState } from "react";
import { LegendDialog } from "./LegendDialog";
import { LegendSwatch } from "./LegendSwatch";
import { LegendFormValues, LegendItem } from "./legendTypes";
import { RedlineTag } from "@/components/common/RedlineTag";
import { RedlineValue } from "@/components/common/RedlineValue";
import { getRedlineMark, REDLINE_TINT_CLASS } from "@/utils/redlineStyles";
import { getRedlineFieldDiff, type WithRedlineMeta } from "@/utils/redlineArray";

type LegendPanelProps = {
  productId: string;
  labelTagId: string;
  legendItems?: WithRedlineMeta<LegendItem>[];
  isEditable: boolean;
  overlayEnabled: boolean;
  onOverlayToggle?: (value: boolean) => void;
};

export function LegendPanel({
  productId,
  labelTagId,
  legendItems = [],
  isEditable,
  overlayEnabled,
  onOverlayToggle,
}: LegendPanelProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<"add" | "edit">("add");
  const [editingItem, setEditingItem] = useState<LegendItem | null>(null);
  const [deleteDialogId, setDeleteDialogId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { mutateAsync: updateLegend, isPending } = useUpdateProductTabData();

  const canEdit = isEditable && !isPending;

  const handlePersist = async (nextItems: LegendItem[]) => {
    try {
      await updateLegend({
        id: productId,
        tab: "label-tags",
        action: "update_label_tag_legend",
        data: {
          id: labelTagId,
          legend_items: nextItems,
        },
      });
      return true;
    } catch {
      return false;
    }
  };

  const handleAdd = async (values: LegendFormValues) => {
    const newItem: LegendItem = {
      id: crypto.randomUUID(),
      ...values,
    };
    return handlePersist([...legendItems, newItem]);
  };

  const handleEdit = async (values: LegendFormValues) => {
    if (!editingItem) return false;
    const nextItems = legendItems.map((item) =>
      item.id === editingItem.id ? { ...item, ...values } : item,
    );
    return handlePersist(nextItems);
  };

  const handleDelete = async (id: string) => {
    const nextItems = legendItems.filter((item) => item.id !== id);
    return handlePersist(nextItems);
  };

  const openAddDialog = () => {
    setDialogMode("add");
    setEditingItem(null);
    setDialogOpen(true);
  };

  const openEditDialog = (item: LegendItem) => {
    setDialogMode("edit");
    setEditingItem(item);
    setDialogOpen(true);
  };

  const dialogKey = `${dialogMode}-${editingItem?.id ?? "new"}-${
    dialogOpen ? "open" : "closed"
  }`;

  return (
    <div className="flex h-full min-h-0 flex-col bg-card">
      <LegendDialog
        key={dialogKey}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        mode={dialogMode}
        defaultValues={editingItem}
        onSave={dialogMode === "add" ? handleAdd : handleEdit}
        disabled={!canEdit}
      />

      <div className="flex h-10 shrink-0 items-center justify-between gap-2 border-b border-separator px-3.5">
        <div className="flex items-center gap-1.5">
          <Icon icon={Layers01Icon} size={14} strokeWidth={1.8} className="text-fg-secondary" />
          <span className="font-sans text-[13.5px] leading-5 font-medium text-foreground">Legend</span>
          <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-sm bg-muted px-1 text-[11px] leading-none font-medium text-muted-foreground tabular-nums">
            {
              legendItems.filter((item) => item._redlineStatus !== "removed")
                .length
            }
          </span>
        </div>
        <Button
          variant="outline"
          onClick={openAddDialog}
          disabled={!canEdit}
          className={cn(PRODUCT_CARD_ACTION_CLASS, "h-[26px] rounded-sm px-2 text-label")}
        >
          <Icon icon={Add01Icon} size={12} strokeWidth={2} />
          Add
        </Button>
      </div>

      <div className="relative min-h-0 flex-1 overflow-hidden">
        <ScrollArea className="size-full" scrollFade={10}>
          <div className="p-2.5">
          {legendItems.length === 0 ? (
            <ProductCardEmptyState
              icon={Layers01Icon}
              title="No legend items yet"
              description="Add shapes and notes to explain annotations."
            />
          ) : (
            <div className="flex flex-col gap-1.5">
              {legendItems.map((item) => (
                <div
                  key={item.id}
                  data-redline={getRedlineMark(item._redlineStatus)}
                  className={cn(
                    "group relative flex min-h-[46px] items-center gap-2.5 rounded-lg border border-separator bg-card px-2.5 py-1.5 transition-colors duration-150 ease-out hover:bg-surface-hover data-redline:overflow-hidden data-redline:pt-3.5",
                    REDLINE_TINT_CLASS,
                  )}
                >
                  <RedlineTag status={item._redlineStatus} />
                  <span className="flex h-6 w-8 shrink-0 items-center justify-center rounded-sm border border-stroke-primary bg-muted">
                    <LegendSwatch item={item} size={16} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p
                      className={cn(
                        "text-[12.5px] leading-4 font-medium text-foreground",
                        !item._redlineStatus && "truncate",
                      )}
                    >
                      <RedlineValue
                        value={item.text}
                        diff={getRedlineFieldDiff(item, "text", item.text)}
                      />
                    </p>
                    <p className="truncate text-[11px] leading-[14px] text-muted-foreground capitalize">
                      <RedlineValue
                        value={item.shape}
                        diff={getRedlineFieldDiff(item, "shape", item.shape)}
                      />
                    </p>
                  </div>
                  {isEditable && (
                    <div className="flex items-center gap-1 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => openEditDialog(item)}
                        disabled={!canEdit}
                        aria-label={`Edit ${item.text}`}
                        className={PRODUCT_ICON_ACTION_CLASS}
                      >
                        <Icon
                          icon={PencilEdit02Icon}
                          size={12}
                          strokeWidth={1.9}
                        />
                      </Button>

                      <Dialog
                        open={deleteDialogId === item.id}
                        onOpenChange={(open) => {
                          if (isDeleting) return;
                          setDeleteDialogId(open ? item.id : null);
                        }}
                      >
                        <DialogTrigger asChild>
                          <Button
                            variant="destructive"
                            size="icon-xs"
                            disabled={!canEdit}
                            aria-label={`Delete ${item.text}`}
                          >
                            <Icon
                              icon={Delete02Icon}
                              size={13}
                              strokeWidth={1.9}
                            />
                          </Button>
                        </DialogTrigger>
                        <AppDialogContent
                          title="Delete legend item?"
                          variant="confirm-destructive"
                          size="sm"
                          confirmContent={{
                            heading: `Delete “${item.text}”?`,
                            message:
                              "Deleting this legend item permanently removes it from this label's legend. This action cannot be undone.",
                            icon: Delete02Icon,
                          }}
                          primaryAction={{
                            label: "Delete legend",
                            loadingLabel: "Deleting…",
                            loading: isDeleting,
                            disabled: isDeleting,
                            variant: "destructive",
                            onClick: async () => {
                              setIsDeleting(true);
                              const success = await handleDelete(item.id);
                              if (success) {
                                setDeleteDialogId(null);
                              }
                              setIsDeleting(false);
                            },
                          }}
                          secondaryAction={{
                            label: "Cancel",
                            disabled: isDeleting,
                          }}
                        />
                      </Dialog>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
          </div>
        </ScrollArea>
      </div>

      {onOverlayToggle && (
        <div className="flex shrink-0 items-center justify-between gap-2.5 border-t border-separator bg-subtle px-3.5 py-2.5">
          <div className="flex min-w-0 flex-col gap-0.5">
            <Label
              htmlFor={`legend-overlay-${labelTagId}`}
              className="text-[12.5px] leading-4 font-medium text-foreground"
            >
              Show on canvas
            </Label>
            <span className="text-[11px] leading-[14px] text-muted-foreground">
              Pin legend onto artwork
            </span>
          </div>
          <Switch
            id={`legend-overlay-${labelTagId}`}
            checked={overlayEnabled}
            onCheckedChange={onOverlayToggle}
          />
        </div>
      )}
    </div>
  );
}
