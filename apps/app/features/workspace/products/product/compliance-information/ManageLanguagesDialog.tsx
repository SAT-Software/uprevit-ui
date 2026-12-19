"use client";

import { useMemo, useState } from "react";
import { PRODUCT_CARD_ACTION_CLASS } from "../ProductTabPrimitives";
import { Button } from "@uprevit/ui/components/ui/button";
import { Checkbox } from "@uprevit/ui/components/ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogTrigger,
} from "@uprevit/ui/components/ui/dialog";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import { ScrollArea } from "@uprevit/ui/components/ui/scroll-area";
import { Spinner } from "@uprevit/ui/components/ui/spinner";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@uprevit/ui/components/ui/toggle-group";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import {
  COMPLIANCE_LANGUAGES,
  COMPLIANCE_LANGUAGE_GROUPS,
} from "@/data/compliance-languages";
import { useUpdateProductTabData } from "@/hooks/product/useUpdateProductTabData";
import { cn } from "@uprevit/ui/lib/utils";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Search02Icon, TranslateIcon } from "@hugeicons/core-free-icons";
import { useProductAccess } from "@/hooks/product/useProductAccess";

type LanguageRecord = {
  code: string;
  name: string;
  country?: string;
};

type ManageLanguagesDialogProps = {
  productId: string;
  selectedLanguages: LanguageRecord[];
  isContentLocked?: boolean;
};

type CatalogView = "all" | "selected";

const sortLanguages = (languages: LanguageRecord[]) =>
  [...languages].sort((a, b) => a.name.localeCompare(b.name));

const SEGMENT_ITEM_CLASS =
  "h-6 min-w-0 rounded-tile border border-transparent px-2 text-label font-normal text-muted-foreground hover:bg-transparent hover:text-foreground data-[state=on]:border-stroke-primary data-[state=on]:bg-card data-[state=on]:font-medium data-[state=on]:text-foreground data-[state=on]:shadow-[0_1px_2px_rgb(0_0_0/0.05)] dark:data-[state=on]:border-edge-3 dark:data-[state=on]:bg-surface-3";

export default function ManageLanguagesDialog({
  productId,
  selectedLanguages,
  isContentLocked = false,
}: ManageLanguagesDialogProps) {
  const { lockedMessage } = useProductAccess();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [view, setView] = useState<CatalogView>("all");
  const [selectedCodes, setSelectedCodes] = useState<string[]>([]);
  const { mutate: updateLanguages, isPending } = useUpdateProductTabData();

  const catalog = useMemo(() => {
    const entries = [...COMPLIANCE_LANGUAGES, ...selectedLanguages].map(
      (item) =>
        [
          item.code.toUpperCase(),
          {
            code: item.code.toUpperCase(),
            name: item.name,
            ...(item.country ? { country: item.country } : {}),
          },
        ] as const,
    );
    return new Map<string, LanguageRecord>(entries);
  }, [selectedLanguages]);

  const initialCodes = useMemo(
    () => new Set(selectedLanguages.map((item) => item.code.toUpperCase())),
    [selectedLanguages],
  );
  const selectedCodeSet = useMemo(() => new Set(selectedCodes), [selectedCodes]);

  const letterGroups = useMemo(() => {
    const searchValue = search.trim().toLowerCase();
    const visible = sortLanguages(Array.from(catalog.values())).filter(
      (item) =>
        (view === "all" || selectedCodeSet.has(item.code)) &&
        (!searchValue ||
          [item.code, item.name, item.country].some((value) =>
            value?.toLowerCase().includes(searchValue),
          )),
    );

    const groups = new Map<string, LanguageRecord[]>();
    visible.forEach((item) => {
      const letter = item.name.charAt(0).toUpperCase();
      groups.set(letter, [...(groups.get(letter) ?? []), item]);
    });
    return Array.from(groups);
  }, [catalog, search, view, selectedCodeSet]);

  const addedCount = selectedCodes.filter((code) => !initialCodes.has(code))
    .length;
  const removedCount = Array.from(initialCodes).filter(
    (code) => !selectedCodeSet.has(code),
  ).length;

  const toggleLanguage = (code: string) => {
    setSelectedCodes((current) =>
      current.includes(code)
        ? current.filter((item) => item !== code)
        : [...current, code],
    );
  };

  const toggleGroup = (codes: string[], allSelected: boolean) => {
    setSelectedCodes((current) => {
      if (allSelected) return current.filter((code) => !codes.includes(code));
      return Array.from(new Set([...current, ...codes]));
    });
  };

  const handleSave = () => {
    const languages = sortLanguages(
      selectedCodes
        .map((code) => catalog.get(code))
        .filter((item): item is LanguageRecord => Boolean(item)),
    );

    updateLanguages(
      {
        id: productId,
        action: "update_languages_information",
        tab: "languages-information",
        data: { languages },
      },
      {
        onSuccess: () => setOpen(false),
        onError: (error) => {
          console.error("Failed to update languages information:", error);
        },
      },
    );
  };

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (nextOpen) {
      setSearch("");
      setView("all");
      setSelectedCodes(Array.from(initialCodes));
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <Tooltip>
        <TooltipTrigger asChild>
          <span
            className="inline-flex"
            tabIndex={isContentLocked ? 0 : undefined}
          >
            <DialogTrigger asChild>
              <Button
                variant="outline"
                disabled={isContentLocked}
                className={PRODUCT_CARD_ACTION_CLASS}
              >
                <Icon icon={TranslateIcon} size={13} strokeWidth={1.9} />
                Manage Languages
              </Button>
            </DialogTrigger>
          </span>
        </TooltipTrigger>
        <TooltipContent side="bottom">
          {isContentLocked
            ? lockedMessage
            : "Manage product languages for packaging and labeling"}
        </TooltipContent>
      </Tooltip>
      <AppDialogContent
        title="Manage product languages"
        description="Select individual languages or apply preset market language groups."
        variant="custom"
        className="sm:max-w-[780px]"
        bodyClassName="overflow-hidden p-0"
        footerClassName="flex-wrap justify-between gap-y-3 bg-subtle px-[22px] py-3.5 dark:bg-surface-2"
        footer={
          <>
            <div className="flex flex-wrap items-center gap-2.5">
              <p className="text-[12.5px] leading-4 font-medium text-foreground tabular-nums">
                {selectedCodes.length} selected
              </p>
              <span aria-hidden className="h-3.5 w-px shrink-0 bg-border" />
              <div className="flex items-center gap-1.5">
                <span
                  className={cn(
                    "inline-flex h-[22px] items-center rounded-sm border border-stroke-primary bg-card px-[7px] text-[11.5px] leading-[14px] font-medium tabular-nums",
                    addedCount ? "text-success" : "text-placeholder",
                  )}
                >
                  +{addedCount} added
                </span>
                <span
                  className={cn(
                    "inline-flex h-[22px] items-center rounded-sm border border-stroke-primary bg-card px-[7px] text-[11.5px] leading-[14px] font-medium tabular-nums",
                    removedCount ? "text-destructive" : "text-placeholder",
                  )}
                >
                  {removedCount} removed
                </span>
              </div>
              <span aria-hidden className="h-3.5 w-px shrink-0 bg-border" />
              <button
                type="button"
                onClick={() => setSelectedCodes([])}
                disabled={isPending || selectedCodes.length === 0}
                className="cursor-pointer text-label leading-4 text-icon underline underline-offset-2 transition-colors hover:text-foreground disabled:pointer-events-none disabled:opacity-50"
              >
                Clear all
              </button>
            </div>
            <div className="flex items-center gap-2">
              <DialogClose asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isPending}
                  className="h-[34px] rounded-md px-3.5 text-body-s"
                >
                  Cancel
                </Button>
              </DialogClose>
              <Button
                type="button"
                size="sm"
                onClick={handleSave}
                disabled={isPending}
                aria-busy={isPending}
                className="h-[34px] rounded-md px-4 text-body-s"
              >
                {isPending ? <Spinner className="size-3.5" /> : null}
                {isPending ? "Saving…" : "Save languages"}
              </Button>
            </div>
          </>
        }
      >
        <div className="flex h-[70vh] flex-col sm:h-[440px] sm:flex-row">
          <section className="flex max-h-[35%] w-full shrink-0 flex-col border-b border-separator sm:max-h-none sm:w-[260px] sm:border-r sm:border-b-0 bg-subtle dark:bg-surface-2">
            <div className="flex h-10 shrink-0 items-center justify-between border-b border-separator px-3.5">
              <p className="text-[12.5px] leading-4 font-medium text-foreground">
                Market presets
              </p>
              <span className="text-[11.5px] leading-[14px] text-icon tabular-nums">
                {COMPLIANCE_LANGUAGE_GROUPS.length}
              </span>
            </div>
            <ScrollArea className="min-h-0 flex-1">
              <div className="flex flex-col gap-px p-1.5">
                {COMPLIANCE_LANGUAGE_GROUPS.map((group) => {
                  const missing = group.languages.filter(
                    (code) => !selectedCodeSet.has(code),
                  );
                  const selectedCount = group.languages.length - missing.length;
                  const allSelected = missing.length === 0;
                  const missingName =
                    missing.length === 1 ? catalog.get(missing[0])?.name : null;

                  return (
                    <label
                      key={group.id}
                      title={group.description}
                      className={cn(
                        "flex h-10 shrink-0 cursor-pointer items-center gap-2.5 rounded-sm px-2 transition-colors duration-150 ease-out",
                        allSelected
                          ? "bg-card shadow-[inset_0_0_0_1px_var(--color-border)] dark:bg-surface-3"
                          : "hover:bg-surface-hover",
                      )}
                    >
                      <Checkbox
                        checked={
                          allSelected
                            ? true
                            : selectedCount > 0
                              ? "indeterminate"
                              : false
                        }
                        onCheckedChange={() =>
                          toggleGroup(group.languages, allSelected)
                        }
                        className="size-3.5"
                      />
                      <div className="flex min-w-0 flex-1 flex-col">
                        <span
                          className={cn(
                            "truncate text-[12.5px] leading-4 text-foreground",
                            allSelected && "font-medium",
                          )}
                        >
                          {group.name}
                        </span>
                        <span className="truncate text-caption leading-[14px] text-icon tabular-nums">
                          {selectedCount} of {group.languages.length}
                          {missingName && selectedCount > 0
                            ? ` — add ${missingName}`
                            : ""}
                        </span>
                      </div>
                    </label>
                  );
                })}
              </div>
            </ScrollArea>
          </section>

          <section className="flex min-w-0 flex-1 flex-col">
            <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-separator px-3 py-1.5 sm:h-10 sm:flex-nowrap sm:py-0">
              <div className="flex h-7 min-w-0 flex-1 items-center gap-2 rounded-sm border border-border bg-card px-[9px] transition-colors focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20 dark:border-edge-3 dark:bg-surface-3">
                <Icon
                  icon={Search02Icon}
                  size={12}
                  strokeWidth={2}
                  className="shrink-0 text-placeholder"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search by code, language, or country"
                  aria-label="Search languages"
                  className="h-full min-w-0 flex-1 bg-transparent text-[12.5px] leading-4 text-foreground outline-none placeholder:text-placeholder"
                />
              </div>
              <ToggleGroup
                type="single"
                value={view}
                onValueChange={(value) => {
                  if (value) setView(value as CatalogView);
                }}
                aria-label="Catalog view"
                className="shrink-0 gap-0.5 rounded-sm bg-muted p-0.5 dark:bg-surface-2"
              >
                <ToggleGroupItem value="all" className={SEGMENT_ITEM_CLASS}>
                  All {catalog.size}
                </ToggleGroupItem>
                <ToggleGroupItem value="selected" className={SEGMENT_ITEM_CLASS}>
                  Selected {selectedCodes.length}
                </ToggleGroupItem>
              </ToggleGroup>
            </div>

            <ScrollArea className="min-h-0 flex-1">
              {letterGroups.length === 0 ? (
                <p className="px-3 py-10 text-center text-body-s text-muted-foreground">
                  {view === "selected" && !search
                    ? "No languages selected."
                    : "No languages match your search."}
                </p>
              ) : (
                <div className="flex flex-col pb-1.5">
                  {letterGroups.map(([letter, languages]) => (
                    <div key={letter} className="flex flex-col">
                      <p className="px-3 pt-2 pb-1 text-caption leading-[14px] font-medium text-faint-foreground">
                        {letter}
                      </p>
                      {languages.map((language) => (
                        <label
                          key={language.code}
                          className="flex h-[34px] shrink-0 cursor-pointer items-center gap-2.5 px-3 transition-colors duration-150 ease-out hover:bg-foreground/[0.03]"
                        >
                          <Checkbox
                            checked={selectedCodeSet.has(language.code)}
                            onCheckedChange={() =>
                              toggleLanguage(language.code)
                            }
                            className="size-3.5"
                          />
                          <span className="w-10 shrink-0 text-caption leading-[14px] text-muted-foreground">
                            {language.code}
                          </span>
                          <span className="min-w-0 flex-1 truncate text-[12.5px] leading-4 text-foreground">
                            {language.name}
                          </span>
                          {language.country ? (
                            <span className="hidden shrink-0 text-label leading-4 text-icon sm:inline">
                              {language.country}
                            </span>
                          ) : null}
                        </label>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </section>
        </div>
      </AppDialogContent>
    </Dialog>
  );
}
