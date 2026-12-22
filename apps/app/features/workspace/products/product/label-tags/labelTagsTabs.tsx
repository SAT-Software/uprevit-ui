"use client";

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@uprevit/ui/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@uprevit/ui/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { cn } from "@uprevit/ui/lib/utils";
import { AnnotationState } from "@markerjs/markerjs3";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import {
  ArrowDown01Icon,
  ArrowRight01Icon,
  ArrowUp01Icon,
  Delete02Icon,
  Image01Icon,
  MoreHorizontalIcon,
  PencilEdit02Icon,
  SaveIcon,
  Tag01Icon,
} from "@hugeicons/core-free-icons";
import { WORKSPACE_PANEL_CLASS } from "@/features/workspace/common/WorkspaceListPrimitives";
import {
  ProductTabLabel,
  PRODUCT_TABS_TRIGGER_CLASS,
  ProductCardEmptyState,
  ProductPageHeader,
} from "../ProductTabPrimitives";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import { Spinner } from "@uprevit/ui/components/ui/spinner";
import DialogAddLabelTag from "./DialogAddLabelTag";
import DialogDeleteLabelTag from "./DialogDeleteLabelTag";
import DialogEditLabelTag from "./DialogEditLabelTag";
import Editor from "./Editor";
import Render from "./Renderer";
import SaveTaggedImageDialog from "./SaveTaggedImageDialog";
import { UnsavedWorkbookChangesDialog } from "@/features/workspace/products/product/product-data-table/UnsavedWorkbookChangesDialog";
import { useUpdateLabelTaggedImage } from "@/hooks/product/useUpdateLabelTaggedImage";
import { useUploadFilesToS3 } from "@/hooks/s3-storage/useUploadFilesToS3";
import { useRegisterProductWorkbookGuard } from "@/lib/product-workbook-unsaved-guard";
import { useProductAccess } from "@/hooks/product/useProductAccess";
import { LegendPanel } from "./LegendPanel";
import { LegendItem } from "./legendTypes";
import type { DiffItem } from "@/utils/deepDiff";
import { annotationsMatchForComparison } from "@/utils/product/label-tag-annotation";
import {
  cnRedlineBadge,
  redlineCardAdded,
  redlineCardModified,
  redlineCardRemoved,
  redlineNewValue,
  redlineOldValue,
} from "@/utils/redlineStyles";

export const LABEL_TAGS_HEADER = {
  title: "Label Tags",
  description:
    "Annotate label artwork zones and link fixed or variable data callouts to the legend.",
};

interface LabelTagItem {
  _id: string;
  name?: string;
  description?: string;
  type?: string;
  image?: string;
  key?: string;
  tagged_image?: string;
  tagged_image_key?: string;
  annotation_state?: AnnotationState;
  legend_items?: LegendItem[];
  _redlineStatus?: "added" | "removed" | "modified" | "unchanged";
  _redlineDiffs?: DiffItem[];
  _redlineId?: string;
  _redlineBaseImage?: string;
  _redlineNextImage?: string;
}

interface LabelTagsTabsProps {
  labelTagsData: LabelTagItem[];
  productId: string;
  isContentLocked?: boolean;
  isRedlineView?: boolean;
}

type PendingSaveCompletion = {
  kind: "itemComplete";
  resolve: () => void;
  reject: (error: Error) => void;
};

const artworkId = (item: LabelTagItem) =>
  item.key || item.image?.split("?")[0] || "";

function dataUrlToBlob(dataUrl: string): Blob {
  const commaIndex = dataUrl.indexOf(",");
  if (commaIndex === -1) {
    throw new Error("Invalid rendered image data URL");
  }
  const header = dataUrl.slice(0, commaIndex);
  const payload = dataUrl.slice(commaIndex + 1);
  const mimeMatch = /^data:([^;,]+)/i.exec(header);
  const mimeType = mimeMatch?.[1] || "image/png";

  if (/;base64$/i.test(header)) {
    const binary = atob(payload);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new Blob([bytes], { type: mimeType });
  }

  return new Blob([decodeURIComponent(payload)], { type: mimeType });
}

export default function LabelTagsTabs({
  labelTagsData,
  productId,
  isContentLocked = false,
  isRedlineView = false,
}: LabelTagsTabsProps) {
  const { lockedMessage } = useProductAccess();
  const [activeTab, setActiveTab] = useState("");
  const [activeLabelIndexByTab, setActiveLabelIndexByTab] = useState<
    Record<string, number>
  >({});
  const [rendering, setRendering] = useState(false);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [pendingSave, setPendingSave] = useState<{
    itemId: string;
    itemImage: string;
    artworkKey?: string;
    annotation: AnnotationState;
  } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSavedItemId, setLastSavedItemId] = useState<string | null>(null);

  const [legendOverlayById, setLegendOverlayById] = useState<
    Record<string, boolean>
  >({});

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [dialogTargetId, setDialogTargetId] = useState<string | null>(null);
  const pendingMenuActionRef = useRef<"edit" | "delete" | null>(null);

  const [currentEditorState, setCurrentEditorState] = useState<
    Record<string, AnnotationState>
  >({});
  const [savedAnnotations, setSavedAnnotations] = useState<
    Record<string, AnnotationState>
  >({});
  const [previousLabelTags, setPreviousLabelTags] = useState(labelTagsData);
  if (previousLabelTags !== labelTagsData) {
    setPreviousLabelTags(labelTagsData);
    setSavedAnnotations({});
    const previousArtwork = new Map(
      previousLabelTags.map((item) => [item._id, artworkId(item)]),
    );
    const unchanged = new Set(
      labelTagsData
        .filter((item) => previousArtwork.get(item._id) === artworkId(item))
        .map((item) => item._id),
    );
    setCurrentEditorState((current) =>
      Object.fromEntries(Object.entries(current).filter(([id]) => unchanged.has(id))),
    );
    if (lastSavedItemId && !unchanged.has(lastSavedItemId)) {
      setLastSavedItemId(null);
    }
  }
  const [unsavedDialogOpen, setUnsavedDialogOpen] = useState(false);
  const [pendingTabChange, setPendingTabChange] = useState<string | null>(null);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const programmaticScrollRef = useRef<{
    targetTop: number;
    timeoutId: ReturnType<typeof setTimeout>;
  } | null>(null);
  const pendingSaveRef = useRef(pendingSave);
  const pendingSaveFlowRef = useRef<PendingSaveCompletion | null>(null);
  const isRenderingRef = useRef(false);

  useEffect(() => {
    pendingSaveRef.current = pendingSave;
  }, [pendingSave]);

  const { mutateAsync: updateLabelTaggedImage, isPending: isUpdating } =
    useUpdateLabelTaggedImage();
  const { mutateAsync: uploadFileToS3 } = useUploadFilesToS3();

  const handleSave = (
    item: LabelTagItem,
    itemImage: string,
    annotation: AnnotationState,
  ) => {
    setPendingSave({ itemId: item._id, itemImage, artworkKey: item.key || item.image, annotation });
    setSaveDialogOpen(true);
  };

  const handleConfirmSave = async () => {
    if (!pendingSave) return;
    setIsSaving(true);
    setRendering(true);
  };

  const completePendingSaveFlow = useCallback((error?: unknown) => {
    const completion = pendingSaveFlowRef.current;
    if (!completion) return;

    pendingSaveFlowRef.current = null;
    if (error) {
      completion.reject(
        error instanceof Error ? error : new Error("Failed to save annotation"),
      );
    } else {
      completion.resolve();
    }
  }, []);

  const handleRenderError = useCallback(
    (error: Error) => {
      console.error("Failed to render tagged image:", error);
      toast.error(error.message || "Failed to render tagged image");
      completePendingSaveFlow(error);
      setPendingSave(null);
      setSaveDialogOpen(false);
      setIsSaving(false);
      setRendering(false);
    },
    [completePendingSaveFlow],
  );

  const handleRendered = useCallback(
    async (dataUrl: string) => {
      const save = pendingSaveRef.current;
      if (!save || isRenderingRef.current) return;
      isRenderingRef.current = true;

      let mutationFailed = false;
      try {
        const blob = dataUrlToBlob(dataUrl);
        const file = new File([blob], "tagged-image.png", {
          type: blob.type || "image/png",
        });

        let s3UploadResult;
        try {
          s3UploadResult = await uploadFileToS3({
            file,
            contentType: file.type || "application/octet-stream",
            uploadScope: "product-assets",
            productId,
          });
        } catch (uploadError) {
          mutationFailed = true;
          throw uploadError;
        }
        const uploadedKey = s3UploadResult.key;

        if (!uploadedKey) {
          throw new Error("Failed to get uploaded image key");
        }

        try {
          await updateLabelTaggedImage({
            productId,
            labelTagId: save.itemId,
            artworkKey: save.artworkKey,
            taggedImage: "",
            taggedImageKey: uploadedKey,
            taggedImageSizeBytes: s3UploadResult.size,
            annotationState: save.annotation,
          });
        } catch (updateError) {
          mutationFailed = true;
          throw updateError;
        }

        setSavedAnnotations((prev) => ({
          ...prev,
          [save.itemId]: save.annotation,
        }));
        setCurrentEditorState((prev) => {
          const current = prev[save.itemId];
          if (
            !current ||
            annotationsMatchForComparison(current, save.annotation)
          ) {
            if (!(save.itemId in prev)) return prev;
            const next = { ...prev };
            delete next[save.itemId];
            return next;
          }
          return prev;
        });
        setLastSavedItemId(save.itemId);

        setPendingSave(null);
        setSaveDialogOpen(false);
        completePendingSaveFlow();
      } catch (error) {
        console.error("Failed to upload tagged image:", error);
        if (!mutationFailed) {
          toast.error(
            error instanceof Error
              ? error.message
              : "Failed to save tagged image",
          );
        }
        completePendingSaveFlow(error);
        setPendingSave(null);
        setSaveDialogOpen(false);
      } finally {
        setIsSaving(false);
        setRendering(false);
        isRenderingRef.current = false;
      }
    },
    [
      completePendingSaveFlow,
      productId,
      updateLabelTaggedImage,
      uploadFileToS3,
    ],
  );

  const filteredLabelTypesForTabs: string[] = [
    ...new Set(
      labelTagsData
        ?.map((item: LabelTagItem) => item.type)
        ?.filter((type): type is string => !!type),
    ),
  ];

  const typeStatusMap = useMemo(() => {
    const accumulator = new Map<
      string,
      {
        hasAdded: boolean;
        hasRemoved: boolean;
        hasCurrent: boolean;
        hasModified: boolean;
        typeDiff?: DiffItem;
      }
    >();

    labelTagsData.forEach((item) => {
      const type = item.type;
      if (!type) return;
      const entry = accumulator.get(type) ?? {
        hasAdded: false,
        hasRemoved: false,
        hasCurrent: false,
        hasModified: false,
      };
      if (item._redlineStatus === "added") {
        entry.hasAdded = true;
      } else if (item._redlineStatus === "removed") {
        entry.hasRemoved = true;
      } else {
        entry.hasCurrent = true;
      }
      if (item._redlineStatus === "modified") {
        entry.hasModified = true;
        entry.typeDiff = item._redlineDiffs?.find((d) => d.path === "type");
      }
      accumulator.set(type, entry);
    });

    const result: Record<
      string,
      { status: "added" | "removed" | "modified" | null; typeDiff?: DiffItem }
    > = {};
    accumulator.forEach((entry, type) => {
      if (entry.hasAdded && !entry.hasCurrent && !entry.hasRemoved) {
        result[type] = { status: "added" };
      } else if (entry.hasRemoved && !entry.hasCurrent && !entry.hasAdded) {
        result[type] = { status: "removed" };
      } else if (entry.hasAdded || entry.hasRemoved || entry.hasModified) {
        result[type] = { status: "modified", typeDiff: entry.typeDiff };
      } else {
        result[type] = { status: null };
      }
    });

    return result;
  }, [labelTagsData]);

  const effectiveActiveTab =
    (activeTab && filteredLabelTypesForTabs.includes(activeTab)
      ? activeTab
      : filteredLabelTypesForTabs[0]) || "tab-1";

  const activeTabItems = useMemo(
    () => labelTagsData.filter((item) => item.type === effectiveActiveTab),
    [labelTagsData, effectiveActiveTab],
  );

  const activeLabelIndex = Math.min(
    activeLabelIndexByTab[effectiveActiveTab] ?? 0,
    Math.max(0, activeTabItems.length - 1),
  );
  const activeLabel = activeTabItems[activeLabelIndex] ?? activeTabItems[0];

  const getAnnotationBaseline = useCallback(
    (itemId: string): AnnotationState | undefined => {
      const item = labelTagsData.find((labelTag) => labelTag._id === itemId);
      return savedAnnotations[itemId] ?? item?.annotation_state;
    },
    [labelTagsData, savedAnnotations],
  );

  const isDirty = useCallback(
    (itemId: string) => {
      const current = currentEditorState[itemId];
      if (!current) return false;

      const baseline = getAnnotationBaseline(itemId);
      if (baseline === undefined) {
        return Boolean(current.markers && current.markers.length > 0);
      }

      return !annotationsMatchForComparison(current, baseline);
    },
    [currentEditorState, getAnnotationBaseline],
  );

  const hasAnyDirtyItems = useCallback(() => {
    return Object.keys(currentEditorState).some((itemId) => isDirty(itemId));
  }, [currentEditorState, isDirty]);

  const hasEditableDirtyItems = useMemo(
    () => hasAnyDirtyItems(),
    [hasAnyDirtyItems],
  );

  const showEditStatus = !isContentLocked && !isRedlineView;
  const isPersisting = isSaving || isUpdating;

  const getDirtyItemIds = useCallback(
    (itemIds?: string[]) => {
      const ids =
        itemIds ?? Object.keys(currentEditorState).filter((id) => isDirty(id));
      return ids.filter((id) => isDirty(id));
    },
    [currentEditorState, isDirty],
  );

  const persistAnnotation = useCallback(
    (itemId: string, annotation: AnnotationState): Promise<void> => {
      const item = labelTagsData.find((labelTag) => labelTag._id === itemId);
      const itemImage = item?.image;
      if (!itemImage) {
        return Promise.reject(
          new Error("No image available for this label tag"),
        );
      }

      return new Promise((resolve, reject) => {
        pendingSaveFlowRef.current = {
          kind: "itemComplete",
          resolve,
          reject,
        };

        setIsSaving(true);
        setPendingSave({
          itemId,
          itemImage,
          artworkKey: item.key || item.image,
          annotation,
        });
        setRendering(true);
      });
    },
    [labelTagsData],
  );

  const saveDirtyItemIds = useCallback(
    async (itemIds?: string[]) => {
      const dirtyIds = getDirtyItemIds(itemIds);
      for (const itemId of dirtyIds) {
        const annotation = currentEditorState[itemId];
        if (!annotation) continue;
        await persistAnnotation(itemId, annotation);
      }
    },
    [currentEditorState, getDirtyItemIds, persistAnnotation],
  );

  const revertItemEditorState = useCallback(
    (itemId: string) => {
      const item = labelTagsData.find((labelTag) => labelTag._id === itemId);
      const baseline = savedAnnotations[itemId] ?? item?.annotation_state;

      setCurrentEditorState((prev) => {
        const next = { ...prev };
        if (baseline !== undefined) {
          next[itemId] = baseline;
        } else {
          delete next[itemId];
        }
        return next;
      });
    },
    [labelTagsData, savedAnnotations],
  );

  const discardDirtyInTab = useCallback(
    (tab: string) => {
      const itemsInTab = labelTagsData.filter((item) => item.type === tab);
      for (const item of itemsInTab) {
        if (isDirty(item._id)) {
          revertItemEditorState(item._id);
        }
      }
    },
    [isDirty, labelTagsData, revertItemEditorState],
  );

  const discardAllDirty = useCallback(() => {
    for (const itemId of Object.keys(currentEditorState)) {
      if (isDirty(itemId)) {
        revertItemEditorState(itemId);
      }
    }
  }, [currentEditorState, isDirty, revertItemEditorState]);

  const saveAllDirtyAndContinue = useCallback(async () => {
    await saveDirtyItemIds();
  }, [saveDirtyItemIds]);

  const handleStateChange = useCallback(
    (itemId: string, annotation: AnnotationState) => {
      const baseline = getAnnotationBaseline(itemId);

      if (
        baseline !== undefined &&
        annotationsMatchForComparison(annotation, baseline)
      ) {
        setCurrentEditorState((prev) => {
          if (!prev[itemId]) return prev;
          const next = { ...prev };
          delete next[itemId];
          return next;
        });
        return;
      }

      if (
        baseline === undefined &&
        (!annotation.markers || annotation.markers.length === 0)
      ) {
        setCurrentEditorState((prev) => {
          if (!prev[itemId]) return prev;
          const next = { ...prev };
          delete next[itemId];
          return next;
        });
        return;
      }

      setCurrentEditorState((prev) => ({ ...prev, [itemId]: annotation }));
    },
    [getAnnotationBaseline],
  );

  const handleTabChange = useCallback(
    (newTab: string) => {
      const itemsInTab = labelTagsData.filter(
        (item) => item.type === effectiveActiveTab,
      );
      const hasDirtyInTab = itemsInTab.some((item) => isDirty(item._id));
      if (hasDirtyInTab) {
        setPendingTabChange(newTab);
        setUnsavedDialogOpen(true);
      } else {
        setActiveTab(newTab);
      }
    },
    [effectiveActiveTab, isDirty, labelTagsData],
  );

  const handleLegendOverlayToggle = useCallback(
    (itemId: string, value: boolean) => {
      setLegendOverlayById((prev) => ({ ...prev, [itemId]: value }));
    },
    [],
  );

  const handleUnsavedSave = useCallback(async () => {
    const itemsInTab = labelTagsData.filter(
      (item) => item.type === effectiveActiveTab,
    );
    const dirtyIds = itemsInTab.map((item) => item._id);

    await saveDirtyItemIds(dirtyIds);

    setUnsavedDialogOpen(false);
    if (pendingTabChange) {
      setActiveTab(pendingTabChange);
      setPendingTabChange(null);
    }
  }, [effectiveActiveTab, labelTagsData, pendingTabChange, saveDirtyItemIds]);

  const handleUnsavedDiscard = useCallback(() => {
    discardDirtyInTab(effectiveActiveTab);
    setUnsavedDialogOpen(false);
    if (pendingTabChange) {
      setActiveTab(pendingTabChange);
      setPendingTabChange(null);
    }
  }, [discardDirtyInTab, effectiveActiveTab, pendingTabChange]);

  const handleUnsavedCancel = useCallback(() => {
    setUnsavedDialogOpen(false);
    setPendingTabChange(null);
  }, []);

  const clearProgrammaticScroll = useCallback(() => {
    if (programmaticScrollRef.current) {
      clearTimeout(programmaticScrollRef.current.timeoutId);
      programmaticScrollRef.current = null;
    }
  }, []);

  useEffect(() => {
    clearProgrammaticScroll();
    return () => clearProgrammaticScroll();
  }, [clearProgrammaticScroll, effectiveActiveTab]);

  const scrollToLabel = useCallback(
    (targetIndex: number) => {
      const container = scrollContainerRef.current;
      if (!container) return;
      const clamped = Math.max(
        0,
        Math.min(targetIndex, activeTabItems.length - 1),
      );
      const section = container.querySelector<HTMLElement>(
        `section[data-label-index="${clamped}"]`,
      );
      if (!section) return;

      const maxScrollTop = Math.max(
        0,
        container.scrollHeight - container.clientHeight,
      );
      const targetTop = Math.min(section.offsetTop, maxScrollTop);

      clearProgrammaticScroll();
      const timeoutId = setTimeout(() => {
        programmaticScrollRef.current = null;
      }, 750);
      programmaticScrollRef.current = { targetTop, timeoutId };

      setActiveLabelIndexByTab((prev) =>
        prev[effectiveActiveTab] === clamped
          ? prev
          : { ...prev, [effectiveActiveTab]: clamped },
      );

      container.scrollTo({
        top: targetTop,
        behavior: "smooth",
      });
    },
    [activeTabItems.length, clearProgrammaticScroll, effectiveActiveTab],
  );

  const handleLabelsScroll = useCallback(
    (tabType: string, container: HTMLDivElement) => {
      const pending = programmaticScrollRef.current;
      if (pending) {
        if (Math.abs(container.scrollTop - pending.targetTop) <= 2) {
          clearProgrammaticScroll();
        } else {
          return;
        }
      }

      const sections = container.querySelectorAll<HTMLElement>(
        "section[data-label-index]",
      );
      if (!sections.length) return;
      const threshold = container.scrollTop + container.clientHeight * 0.4;
      let nextIndex = 0;
      sections.forEach((section, index) => {
        if (section.offsetTop <= threshold) {
          nextIndex = index;
        }
      });
      setActiveLabelIndexByTab((prev) =>
        prev[tabType] === nextIndex ? prev : { ...prev, [tabType]: nextIndex },
      );
    },
    [clearProgrammaticScroll],
  );

  const labelTagsGuardRegistration = useMemo(
    () => ({
      tabLabel: "Label Tags",
      isDirty: hasEditableDirtyItems,
      save: saveAllDirtyAndContinue,
      discard: discardAllDirty,
    }),
    [discardAllDirty, hasEditableDirtyItems, saveAllDirtyAndContinue],
  );

  useRegisterProductWorkbookGuard(
    labelTagsGuardRegistration,
    !isContentLocked && !isRedlineView,
  );

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasAnyDirtyItems()) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasAnyDirtyItems]);

  const getItemStatus = (
    item: LabelTagItem,
  ): "added" | "removed" | "modified" | null => {
    const status = item._redlineStatus;
    if (!status || status === "unchanged") return null;
    return status;
  };

  const getFieldDiff = (
    item: LabelTagItem,
    field: "name" | "description" | "image" | "type",
  ) => {
    if (!isRedlineView) return undefined;
    const status = item._redlineStatus;
    const rawValue = item[field] ?? "";
    if (status === "added") {
      return {
        path: field,
        status: "added" as const,
        old_value: null,
        new_value: rawValue,
      } as DiffItem;
    }
    if (status === "removed") {
      return {
        path: field,
        status: "removed" as const,
        old_value: rawValue,
        new_value: null,
      } as DiffItem;
    }
    return item._redlineDiffs?.find((d) => d.path === field);
  };

  const getImageDiff = (item: LabelTagItem) => {
    const imageDiff = getFieldDiff(item, "image");
    const keyDiff = item._redlineDiffs?.find((d) => d.path === "key");
    const diff = imageDiff ?? keyDiff;

    if (!diff) return undefined;
    const resolvedOld =
      item._redlineBaseImage ??
      (typeof diff.old_value === "string" ? diff.old_value : null);
    const resolvedNew =
      item._redlineNextImage ??
      item.image ??
      (typeof diff.new_value === "string" ? diff.new_value : null);

    if (
      diff === keyDiff &&
      resolvedOld &&
      resolvedNew &&
      resolvedOld === resolvedNew
    ) {
      return undefined;
    }

    return {
      ...diff,
      old_value: resolvedOld,
      new_value: resolvedNew,
    } as DiffItem;
  };

  const RedlineValue = ({
    value,
    diff,
    formatFn,
    isImage = false,
    emptyLabel,
  }: {
    value: string;
    diff: DiffItem | undefined;
    formatFn?: (v: unknown) => string;
    isImage?: boolean;
    emptyLabel?: string;
  }) => {
    if (!isRedlineView || !diff) return <>{value}</>;

    const format =
      formatFn ||
      ((v: unknown) =>
        typeof v === "string" ? v : v != null ? String(v) : "");
    const isRemoved = diff.status === "removed";
    const isAdded = diff.status === "added";
    const oldValue = typeof diff.old_value === "string" ? diff.old_value : "";
    const newValue = typeof diff.new_value === "string" ? diff.new_value : "";

    if (isImage) {
      return (
        <div className="flex flex-col gap-2">
          {(oldValue || isRemoved) && (
            <div className="relative">
              <span
                className={cn(
                  "absolute top-2 left-2 z-10 rounded-full px-2 py-0.5 text-[10px]",
                  cnRedlineBadge("removed"),
                )}
              >
                OLD
              </span>
              {oldValue ? (
                <div className="aspect-square relative overflow-hidden rounded-lg border-2 border-diff-removed/40 bg-diff-removed-soft/40 opacity-70">
                  <Image
                    src={oldValue}
                    alt="Previous image"
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-diff-removed/40 bg-diff-removed-soft/40 p-6 text-muted-foreground opacity-70">
                  <Icon
                    icon={Image01Icon}
                    size={32}
                    strokeWidth={1.5}
                    className="mb-2 opacity-50"
                  />
                  <p className="text-xs">No image</p>
                </div>
              )}
            </div>
          )}
          {oldValue && newValue && !isRemoved && !isAdded && (
            <div className="flex items-center justify-center">
              <Icon
                icon={ArrowRight01Icon}
                size={14}
                strokeWidth={2}
                className="rotate-90 text-muted-foreground/50"
              />
            </div>
          )}
          {(newValue || isAdded) && !isRemoved && (
            <div className="relative">
              <span
                className={cn(
                  "absolute top-2 left-2 z-10 rounded-full px-2 py-0.5 text-[10px]",
                  cnRedlineBadge("added"),
                )}
              >
                NEW
              </span>
              {newValue ? (
                <div className="aspect-square relative overflow-hidden rounded-lg border-2 border-diff-added/40 bg-diff-added-soft/40">
                  <Image
                    src={newValue}
                    alt="New image"
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-diff-added/40 bg-diff-added-soft/40 p-6 text-muted-foreground">
                  <Icon
                    icon={Image01Icon}
                    size={32}
                    strokeWidth={1.5}
                    className="mb-2 opacity-50"
                  />
                  <p className="text-xs">No image</p>
                </div>
              )}
            </div>
          )}
        </div>
      );
    }

    return (
      <span className="inline-flex flex-wrap items-center gap-2">
        {(diff.old_value != null || isRemoved) && (
          <span className="inline-flex items-center gap-1">
            <span className={redlineOldValue}>
              {format(diff.old_value) || ""}
            </span>
          </span>
        )}

        {diff.old_value != null &&
          diff.new_value != null &&
          !isRemoved &&
          !isAdded && (
            <Icon
              icon={ArrowRight01Icon}
              size={12}
              strokeWidth={2}
              className="text-muted-foreground/50"
            />
          )}

        {(diff.new_value != null || isAdded) && !isRemoved && (
          <span className="inline-flex items-center gap-1">
            <span className={redlineNewValue}>
              {format(diff.new_value) ||
                (emptyLabel ? (
                  <span className="text-muted-foreground/35 italic">
                    {emptyLabel}
                  </span>
                ) : (
                  ""
                ))}
            </span>
          </span>
        )}
      </span>
    );
  };

  const header = (
    <ProductPageHeader
      {...LABEL_TAGS_HEADER}
      actions={
        <DialogAddLabelTag
          productId={productId}
          isContentLocked={isContentLocked}
        />
      }
      className="pt-4 pb-3.5"
    />
  );

  if (!labelTagsData || labelTagsData.length === 0) {
    return (
      <div className="flex flex-1 min-h-0 flex-col overflow-hidden">
        {header}
        <div className="px-5 pt-4 pb-6">
          <div className={WORKSPACE_PANEL_CLASS}>
            <ProductCardEmptyState
              icon={Tag01Icon}
              title="No label tags added"
              description="Add label artwork to annotate zones and link callouts to the legend."
            />
          </div>
        </div>
      </div>
    );
  }

  const dialogTargetLabel =
    labelTagsData.find((label) => label._id === dialogTargetId) ?? activeLabel;

  const redlineBadge = (status: "added" | "removed" | "modified" | null) =>
    isRedlineView && status ? (
      <span
        className={cn(
          "rounded-sm px-1.5 py-0.5 text-[9px] font-medium",
          cnRedlineBadge(status),
        )}
      >
        {status === "added" ? "NEW" : status === "removed" ? "DEL" : "MOD"}
      </span>
    ) : null;

  return (
    <div className="flex flex-1 min-h-0 flex-col overflow-hidden">
      {header}
      <Tabs
        defaultValue="tab-1"
        value={effectiveActiveTab}
        onValueChange={handleTabChange}
        className="flex flex-1 min-h-0 flex-col gap-0 overflow-hidden"
      >
        <div className="flex h-[44px] shrink-0 items-center justify-between gap-4 border-b border-separator bg-background px-5">
          <TabsList
            variant="line"
            className="flex h-full min-w-0 justify-start gap-[22px] overflow-x-auto bg-transparent p-0 group-data-[orientation=horizontal]/tabs:h-full"
          >
            {filteredLabelTypesForTabs?.map((type, i) => {
              const typeStatus = isRedlineView
                ? typeStatusMap[type]?.status
                : undefined;
              const typeDiff = typeStatusMap[type]?.typeDiff;
              const tabCount = labelTagsData.filter(
                (item) => item.type === type,
              ).length;
              return (
                <TabsTrigger
                  key={`${i}-${type}`}
                  value={type}
                  className={cn(
                    PRODUCT_TABS_TRIGGER_CLASS,
                    "h-full gap-1.5 group-data-[variant=line]/tabs-list:h-full group-data-[variant=line]/tabs-list:pb-0",
                  )}
                >
                  {typeStatus === "modified" && typeDiff ? (
                    <RedlineValue value={type} diff={typeDiff} />
                  ) : (
                    <ProductTabLabel>{type}</ProductTabLabel>
                  )}
                  {tabCount > 1 && (
                    <span className="inline-flex h-[17px] min-w-[17px] items-center justify-center rounded-sm bg-muted px-1 font-ui text-[10.5px] leading-none font-medium text-muted-foreground tabular-nums">
                      {tabCount}
                    </span>
                  )}
                  {redlineBadge(typeStatus ?? null)}
                </TabsTrigger>
              );
            })}
          </TabsList>

          {activeTabItems.length > 1 && (
            <div
              className="inline-flex h-7 shrink-0 items-center overflow-hidden rounded-sm border border-border bg-card shadow-[0_1px_2px_rgb(0_0_0/0.04)] dark:border-edge-2 dark:bg-surface-2 dark:shadow-[0_1px_2px_rgb(0_0_0/0.35)]"
              role="group"
              aria-label="Navigate labels in this category"
            >
              <span className="flex items-center gap-0.5 px-2.5 font-ui text-[11px] leading-none text-muted-foreground tabular-nums select-none">
                <span className="font-medium text-foreground">
                  {activeLabelIndex + 1}
                </span>
                <span className="text-faint-foreground">/</span>
                <span>{activeTabItems.length}</span>
              </span>
              <span aria-hidden="true" className="w-px self-stretch bg-separator" />
              <Tooltip open={activeLabelIndex <= 0 ? false : undefined}>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    aria-label="Previous label"
                    disabled={activeLabelIndex <= 0}
                    onClick={() => scrollToLabel(activeLabelIndex - 1)}
                    className="inline-flex h-full w-7 items-center justify-center text-fg-secondary transition-colors hover:bg-surface-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-30"
                  >
                    <Icon icon={ArrowUp01Icon} size={13} strokeWidth={2} />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="bottom">Previous label</TooltipContent>
              </Tooltip>
              <span aria-hidden="true" className="w-px self-stretch bg-separator" />
              <Tooltip
                open={
                  activeLabelIndex >= activeTabItems.length - 1
                    ? false
                    : undefined
                }
              >
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    aria-label="Next label"
                    disabled={activeLabelIndex >= activeTabItems.length - 1}
                    onClick={() => scrollToLabel(activeLabelIndex + 1)}
                    className="inline-flex h-full w-7 items-center justify-center text-fg-secondary transition-colors hover:bg-surface-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-30"
                  >
                    <Icon icon={ArrowDown01Icon} size={13} strokeWidth={2} />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="bottom">Next label</TooltipContent>
              </Tooltip>
            </div>
          )}
        </div>

        {filteredLabelTypesForTabs.map((type) => {
          const currentTabData = labelTagsData.filter(
            (item: LabelTagItem) => item.type === type,
          );
          if (!currentTabData.length) return null;

          return (
            <TabsContent
              key={type}
              value={type}
              className="relative mt-0 flex-1 min-h-0 overflow-hidden data-[state=inactive]:hidden"
            >
              <div
                ref={(el) => {
                  if (type === effectiveActiveTab) {
                    scrollContainerRef.current = el;
                  }
                }}
                onWheel={clearProgrammaticScroll}
                onTouchStart={clearProgrammaticScroll}
                onScroll={(event) =>
                  handleLabelsScroll(type, event.currentTarget)
                }
                className="h-full overflow-y-auto scroll-smooth"
              >
                {currentTabData.map((item, idx) => {
                  const itemStatus = getItemStatus(item);
                  const isRemoved = itemStatus === "removed";
                  const isAdded = itemStatus === "added";
                  const isModified = itemStatus === "modified";
                  const nameDiff = getFieldDiff(item, "name");
                  const descriptionDiff = getFieldDiff(item, "description");
                  const imageDiff = getImageDiff(item);
                  const itemDirty = isDirty(item._id);
                  const isItemSaving =
                    isPersisting && pendingSave?.itemId === item._id;
                  const canSaveItem =
                    itemDirty && !!item.image && !isRemoved && !isPersisting;
                  const itemSaveStatus = !showEditStatus
                    ? null
                    : isItemSaving
                      ? { label: "Saving", dotClass: "bg-info" }
                      : itemDirty
                        ? { label: "Unsaved", dotClass: "bg-warning" }
                        : lastSavedItemId === item._id
                          ? { label: "Saved", dotClass: "bg-success" }
                          : null;

                  return (
                    <section
                      key={item._id}
                      data-label-index={idx}
                      className={cn(
                        "flex h-full min-h-[500px] flex-col border-b border-separator last:border-b-0",
                        isRedlineView && isRemoved && redlineCardRemoved,
                        isRedlineView && isAdded && redlineCardAdded,
                        isRedlineView && isModified && redlineCardModified,
                      )}
                    >
                      <div className="flex h-[44px] shrink-0 items-center justify-between gap-3 border-b border-separator bg-subtle px-5">
                        <div className="flex min-w-0 items-center gap-2">
                          {currentTabData.length > 1 && (
                            <span className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-[4px] border border-stroke-primary bg-card px-1 font-ui text-[10.5px] font-medium text-muted-foreground tabular-nums dark:border-edge-2 dark:bg-surface-2">
                              {idx + 1}
                            </span>
                          )}
                          <span
                            className={cn(
                              "truncate text-[13px] leading-4 font-medium text-foreground",
                              isRedlineView &&
                                isRemoved &&
                                "text-diff-removed line-through",
                            )}
                          >
                            {isRedlineView && nameDiff ? (
                              <RedlineValue
                                value={item.name || "Untitled Label"}
                                diff={nameDiff}
                              />
                            ) : (
                              item.name || "Untitled Label"
                            )}
                          </span>
                          {redlineBadge(itemStatus)}
                          {(item.description ||
                            (isRedlineView && descriptionDiff)) && (
                            <>
                              <span
                                aria-hidden="true"
                                className="text-faint-foreground"
                              >
                                ·
                              </span>
                              <span className="truncate text-label text-muted-foreground">
                                {isRedlineView && descriptionDiff ? (
                                  <RedlineValue
                                    value={item.description || ""}
                                    diff={descriptionDiff}
                                    emptyLabel="Blank"
                                  />
                                ) : (
                                  item.description
                                )}
                              </span>
                            </>
                          )}
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          {itemSaveStatus ? (
                            <span className="hidden items-center gap-1.5 pr-0.5 text-label leading-4 font-medium text-muted-foreground sm:inline-flex">
                              {isItemSaving ? (
                                <Spinner className="size-3" />
                              ) : (
                                <span
                                  className={cn(
                                    "size-1.5 rounded-full",
                                    itemSaveStatus.dotClass,
                                  )}
                                />
                              )}
                              {itemSaveStatus.label}
                            </span>
                          ) : null}

                          {!isContentLocked && !isRedlineView && !isRemoved && (
                            <Button
                              type="button"
                              variant="invert"
                              size="sm"
                              disabled={!canSaveItem}
                              aria-busy={isItemSaving}
                              onClick={() => {
                                if (!item.image) return;
                                const annotation = currentEditorState[item._id];
                                if (!annotation) return;
                                handleSave(item, item.image, annotation);
                              }}
                              className="h-7 gap-1.5 rounded-sm px-2.5 has-[>svg]:px-2.5 text-label font-medium disabled:opacity-45"
                            >
                              {isItemSaving ? (
                                <Spinner className="size-3.5" />
                              ) : (
                                <Icon
                                  icon={SaveIcon}
                                  size={14}
                                  strokeWidth={1.9}
                                  className="size-3.5"
                                />
                              )}
                              Save
                            </Button>
                          )}

                          {!isRedlineView && !isRemoved && (
                            <DropdownMenu>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <span
                                    className="inline-flex"
                                    tabIndex={isContentLocked ? 0 : undefined}
                                  >
                                    <DropdownMenuTrigger asChild>
                                      <Button
                                        type="button"
                                        size="icon-xs"
                                        variant="outline"
                                        disabled={isContentLocked}
                                        aria-label={`Options for ${item.name || "label"}`}
                                        className="size-7 rounded-sm border-border bg-card text-fg-secondary shadow-[0_1px_2px_rgb(0_0_0/0.04)] hover:bg-surface-hover hover:text-foreground dark:border-edge-2 dark:bg-surface-2 dark:shadow-[0_1px_2px_rgb(0_0_0/0.35)]"
                                      >
                                        <Icon
                                          icon={MoreHorizontalIcon}
                                          size={14}
                                          strokeWidth={2}
                                        />
                                      </Button>
                                    </DropdownMenuTrigger>
                                  </span>
                                </TooltipTrigger>
                                <TooltipContent side="bottom">
                                  {isContentLocked
                                    ? lockedMessage
                                    : "Label options"}
                                </TooltipContent>
                              </Tooltip>
                              <DropdownMenuContent
                                align="end"
                                className="min-w-[176px]"
                                onCloseAutoFocus={(event) => {
                                  if (pendingMenuActionRef.current) {
                                    event.preventDefault();
                                    const action = pendingMenuActionRef.current;
                                    pendingMenuActionRef.current = null;
                                    if (action === "edit")
                                      setEditDialogOpen(true);
                                    else if (action === "delete")
                                      setDeleteDialogOpen(true);
                                  }
                                }}
                              >
                                <DropdownMenuItem
                                  onSelect={() => {
                                    setDialogTargetId(item._id);
                                    pendingMenuActionRef.current = "edit";
                                  }}
                                >
                                  <Icon
                                    icon={PencilEdit02Icon}
                                    size={14}
                                    strokeWidth={1.9}
                                  />
                                  Edit label
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  variant="destructive"
                                  onSelect={() => {
                                    setDialogTargetId(item._id);
                                    pendingMenuActionRef.current = "delete";
                                  }}
                                >
                                  <Icon
                                    icon={Delete02Icon}
                                    size={14}
                                    strokeWidth={1.9}
                                  />
                                  Delete label
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          )}
                        </div>
                      </div>

                      <div className="flex min-h-0 flex-1 flex-col overflow-hidden lg:flex-row">
                        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
                          {isRedlineView && imageDiff ? (
                            <div className="relative h-full w-full overflow-y-auto p-5">
                              <div className="max-w-md">
                                <RedlineValue
                                  value={item.image || ""}
                                  diff={imageDiff}
                                  isImage={true}
                                />
                              </div>
                            </div>
                          ) : item.image ? (
                            <Editor
                              key={`${item._id}:${artworkId(item)}`}
                              targetImageSrc={item.image}
                              annotation={
                                currentEditorState[item._id] ??
                                savedAnnotations[item._id] ??
                                item.annotation_state ??
                                null
                              }
                              legendItems={item.legend_items ?? []}
                              showLegendOverlay={!!legendOverlayById[item._id]}
                              onStateChange={(newAnnotation) => {
                                handleStateChange(item._id, newAnnotation);
                              }}
                            />
                          ) : (
                            <div className="flex flex-1 items-center justify-center p-5">
                              <ProductCardEmptyState
                                icon={Image01Icon}
                                title="No image available"
                                description="Add an image to this label to annotate it."
                              />
                            </div>
                          )}
                        </div>

                        <div className="flex min-h-0 w-full shrink-0 flex-col overflow-hidden border-t border-separator lg:w-[272px] lg:border-t-0 lg:border-l">
                          <LegendPanel
                            productId={productId}
                            labelTagId={item._id}
                            legendItems={item.legend_items ?? []}
                            isEditable={!isContentLocked && !isRedlineView}
                            overlayEnabled={!!legendOverlayById[item._id]}
                            onOverlayToggle={(value) =>
                              handleLegendOverlayToggle(item._id, value)
                            }
                          />
                        </div>
                      </div>
                    </section>
                  );
                })}
              </div>
            </TabsContent>
          );
        })}

        {dialogTargetLabel && (
          <>
            <DialogEditLabelTag
              productId={productId}
              labelTag={dialogTargetLabel}
              isContentLocked={isContentLocked}
              open={editDialogOpen}
              onOpenChange={setEditDialogOpen}
              hideTrigger
            />
            <DialogDeleteLabelTag
              productId={productId}
              labelTag={dialogTargetLabel}
              isContentLocked={isContentLocked}
              open={deleteDialogOpen}
              onOpenChange={setDeleteDialogOpen}
              hideTrigger
            />
          </>
        )}

        {rendering && pendingSave && (
          <Render
            targetImage={pendingSave.itemImage}
            annotation={pendingSave.annotation}
            mode="upload"
            onRendered={handleRendered}
            onError={handleRenderError}
            onComplete={() => {
              setRendering(false);
              if (!isRenderingRef.current) {
                setIsSaving(false);
              }
            }}
          />
        )}

        <SaveTaggedImageDialog
          open={saveDialogOpen}
          onOpenChange={(open) => {
            if ((isSaving || isUpdating) && !open) {
              return;
            }
            setSaveDialogOpen(open);
            if (!open) {
              setPendingSave(null);
            }
          }}
          onConfirm={handleConfirmSave}
          isPending={isSaving || isUpdating}
        />

        <UnsavedWorkbookChangesDialog
          open={unsavedDialogOpen}
          tabLabel="Label Tags"
          onOpenChange={(open) => {
            if (!open) handleUnsavedCancel();
          }}
          onSave={handleUnsavedSave}
          onDiscard={handleUnsavedDiscard}
          onCancel={handleUnsavedCancel}
          isSaving={isPersisting}
        />
      </Tabs>
    </div>
  );
}
