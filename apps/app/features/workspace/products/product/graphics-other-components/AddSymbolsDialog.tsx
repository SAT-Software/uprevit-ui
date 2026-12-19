"use client";

import { useId, useMemo, useState } from "react";
import Image from "next/image";
import { Controller, useForm } from "react-hook-form";
import { useUpdateProductTabData } from "@/hooks/product/useUpdateProductTabData";
import { useUploadFilesToS3 } from "@/hooks/s3-storage/useUploadFilesToS3";
import { useGetStandardSymbols } from "@/hooks/standard-symbols/useGetStandardSymbols";
import type { StandardSymbol } from "@/types/standard-symbol";
import { Button } from "@uprevit/ui/components/ui/button";
import { PRIMARY_CTA_CLASS } from "@/features/workspace/common/WorkspaceListPrimitives";
import { Dialog, DialogClose, DialogTrigger } from "@uprevit/ui/components/ui/dialog";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import { Field, FieldError, FieldGroup } from "@uprevit/ui/components/ui/field";
import { InputGroup, InputGroupInput } from "@uprevit/ui/components/ui/input-group";
import { Label } from "@uprevit/ui/components/ui/label";
import {
  RadioGroup,
  RadioGroupItem,
} from "@uprevit/ui/components/ui/radio-group";
import { TagInput, Tag } from "@uprevit/ui/components/ui/tag-input";
import { Tabs, TabsList, TabsTrigger } from "@uprevit/ui/components/ui/tabs";
import { Spinner } from "@uprevit/ui/components/ui/spinner";
import { ScrollArea } from "@uprevit/ui/components/ui/scroll-area";
import { FormFieldLabel } from "@/components/common/FormFieldLabel";
import { Icon } from "@uprevit/ui/components/common/Icon";
import {
  Image01Icon,
  PlusSignIcon,
  Search02Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { cn } from "@uprevit/ui/lib/utils";
import { GraphicsImageUpload } from "./GraphicsImageUpload";
import { PRODUCT_TABS_TRIGGER_CLASS, ProductTabLabel } from "../ProductTabPrimitives";

type FormData = {
  componentName: string;
  textPresent: string;
  labelPresence: Tag[];
};

type ExistingSymbol = {
  componentName: string;
  standard_symbol_id?: string;
};

const normalizeSymbolText = (value: string) =>
  value.trim().replace(/\s+/g, " ").toLowerCase();

export default function AddSymbolsDialog({
  productId,
  isContentLocked = false,
  existingSymbols = [],
}: {
  productId: string;
  isContentLocked?: boolean;
  existingSymbols?: ExistingSymbol[];
}) {
  const id = useId();
  const customFormId = `add-symbols-form-${id}`;
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"library" | "custom">("library");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [customGraphicImage, setCustomGraphicImage] = useState<File | null>(
    null,
  );
  const [customLabelPresence, setCustomLabelPresence] = useState<Tag[]>([]);
  const [libraryLabelPresence, setLibraryLabelPresence] = useState<Tag[]>([]);
  const [libraryTextPresent, setLibraryTextPresent] = useState("yes");
  const [librarySearch, setLibrarySearch] = useState("");
  const [standardFilter, setStandardFilter] = useState<string | null>(null);
  const [selectedSymbolIds, setSelectedSymbolIds] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    reset,
  } = useForm<FormData>({
    defaultValues: {
      textPresent: "yes",
      labelPresence: [],
    },
  });

  const {
    data: standardSymbolsResponse,
    isLoading,
    error,
  } = useGetStandardSymbols();
  const standardSymbols = useMemo(
    () => standardSymbolsResponse?.result ?? [],
    [standardSymbolsResponse?.result],
  );

  const { mutate: addSymbolsData, isPending } = useUpdateProductTabData();
  const { mutateAsync: uploadFileToS3 } = useUploadFilesToS3();

  const existingStandardIds = useMemo(
    () =>
      new Set(
        existingSymbols
          .map((symbol) => symbol.standard_symbol_id)
          .filter((value): value is string => Boolean(value)),
      ),
    [existingSymbols],
  );
  const existingSymbolNames = useMemo(
    () =>
      new Set(
        existingSymbols.map((symbol) =>
          normalizeSymbolText(symbol.componentName),
        ),
      ),
    [existingSymbols],
  );

  const isAlreadyAdded = (symbol: StandardSymbol) =>
    existingStandardIds.has(symbol.id) ||
    existingSymbolNames.has(normalizeSymbolText(symbol.title));

  const filteredSymbols = useMemo(() => {
    const search = normalizeSymbolText(librarySearch);
    const inStandard = standardFilter
      ? standardSymbols.filter((symbol) => symbol.standard === standardFilter)
      : standardSymbols;
    if (!search) return inStandard;

    return inStandard.filter((symbol) => {
      const searchableText = [
        symbol.title,
        symbol.ref_number,
        symbol.standard,
        symbol.description,
        symbol.standard_description,
      ]
        .filter(Boolean)
        .join(" ");

      return normalizeSymbolText(searchableText).includes(search);
    });
  }, [librarySearch, standardFilter, standardSymbols]);

  const standardGroups = useMemo(() => {
    const counts = new Map<string, number>();
    standardSymbols.forEach((symbol) => {
      counts.set(symbol.standard, (counts.get(symbol.standard) ?? 0) + 1);
    });
    return Array.from(counts);
  }, [standardSymbols]);

  const selectedSymbols = standardSymbols.filter(
    (symbol) =>
      selectedSymbolIds.includes(symbol.id) && !isAlreadyAdded(symbol),
  );

  const resetLibraryState = () => {
    setLibraryLabelPresence([]);
    setLibraryTextPresent("yes");
    setLibrarySearch("");
    setStandardFilter(null);
    setSelectedSymbolIds([]);
  };

  const resetDialogState = () => {
    reset();
    setCustomLabelPresence([]);
    setCustomGraphicImage(null);
    resetLibraryState();
    setActiveTab("library");
  };

  const onOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) resetDialogState();
  };

  const toggleLibrarySymbol = (symbol: StandardSymbol) => {
    if (isAlreadyAdded(symbol)) return;

    setSelectedSymbolIds((current) =>
      current.includes(symbol.id)
        ? current.filter((symbolId) => symbolId !== symbol.id)
        : [...current, symbol.id],
    );
  };

  const onSubmitLibrary = () => {
    if (isPending || selectedSymbols.length === 0) return;

    addSymbolsData(
      {
        id: productId,
        action: "add_standard_symbols_graphics",
        tab: "symbols-graphics",
        data: {
          symbols: selectedSymbols.map((symbol) => ({
            id: symbol.id,
            text_present: libraryTextPresent === "yes",
            label_presence: libraryLabelPresence.map((tag) => tag.text),
          })),
        },
      },
      {
        onSuccess: () => {
          setOpen(false);
          resetDialogState();
        },
      },
    );
  };

  const onSubmitCustom = async (data: FormData) => {
    if (isPending || uploadingImage) return;

    setUploadingImage(true);
    try {
      let uploadedImageKey: string | undefined;
      let uploadedImageSizeBytes: number | undefined;

      if (customGraphicImage) {
        const s3UploadResult = await uploadFileToS3({
          file: customGraphicImage,
          contentType: customGraphicImage.type || "application/octet-stream",
          uploadScope: "product-assets",
          productId,
        });

        uploadedImageKey = s3UploadResult.key;
        uploadedImageSizeBytes = s3UploadResult.size;
      }
      setUploadingImage(false);

      addSymbolsData(
        {
          id: productId,
          action: "add_symbols_graphics",
          tab: "symbols-graphics",
          data: [
            {
              text: data.componentName,
              image: null,
              key: uploadedImageKey,
              sizeBytes: uploadedImageSizeBytes,
              entity: "Symbols",
              text_present: data.textPresent === "yes",
              label_presence: customLabelPresence.map((tag) => tag.text),
            },
          ],
        },
        {
          onSuccess: () => {
            setOpen(false);
            setUploadingImage(false);
            resetDialogState();
          },
          onError: () => {
            setUploadingImage(false);
          },
        },
      );
    } catch (submitError) {
      console.error("Failed to add symbols item:", submitError);
      setUploadingImage(false);
    }
  };


  const isCustomSaving = uploadingImage || isPending;
  const isLibrary = activeTab === "library";

  const sidebarItemClass = (active: boolean) =>
    cn(
      "flex h-[30px] shrink-0 cursor-pointer items-center justify-between gap-2 rounded-sm px-2 text-left text-[12.5px] leading-4 text-foreground transition-colors duration-150 ease-out",
      active
        ? "bg-card font-medium shadow-[inset_0_0_0_1px_var(--color-border)] dark:bg-surface-3"
        : "hover:bg-surface-hover",
    );

  const textPresentRadios = (
    value: string,
    onChange: (value: string) => void,
    prefix: string,
  ) => (
    <RadioGroup
      value={value}
      onValueChange={onChange}
      className="flex h-8 items-center gap-3.5"
    >
      {["yes", "no"].map((option) => (
        <div key={option} className="flex items-center gap-1.5">
          <RadioGroupItem value={option} id={`${id}-${prefix}-${option}`} />
          <Label
            htmlFor={`${id}-${prefix}-${option}`}
            className="text-[12.5px] font-normal capitalize"
          >
            {option}
          </Label>
        </div>
      ))}
    </RadioGroup>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button disabled={isContentLocked} className={PRIMARY_CTA_CLASS}>
          <Icon icon={PlusSignIcon} size={15} strokeWidth={2.25} />
          Add Symbol
        </Button>
      </DialogTrigger>
      <AppDialogContent
        title="Add symbol"
        description="Add symbols from the standard library or upload a custom symbol."
        variant="custom"
        className={isLibrary ? "sm:max-w-[860px]" : "sm:max-w-[520px]"}
        bodyClassName="overflow-hidden p-0 [&>[data-slot=scroll-area-viewport]]:overflow-hidden [&>[data-slot=scroll-area-scrollbar]]:hidden"
        footerClassName={cn(
          "px-[22px] py-3.5",
          isLibrary && "justify-between bg-subtle dark:bg-surface-2",
        )}
        headerExtra={
          <Tabs
            value={activeTab}
            onValueChange={(value) =>
              setActiveTab(value as "library" | "custom")
            }
            className="-mb-3.5"
          >
            <TabsList
              variant="line"
              className="gap-[18px] group-data-[orientation=horizontal]/tabs:h-auto"
            >
              <TabsTrigger value="library" className={cn(PRODUCT_TABS_TRIGGER_CLASS, "group-data-[variant=line]/tabs-list:after:-bottom-px")}>
                <ProductTabLabel>Library</ProductTabLabel>
              </TabsTrigger>
              <TabsTrigger value="custom" className={cn(PRODUCT_TABS_TRIGGER_CLASS, "group-data-[variant=line]/tabs-list:after:-bottom-px")}>
                <ProductTabLabel>Custom</ProductTabLabel>
              </TabsTrigger>
            </TabsList>
          </Tabs>
        }
        footer={
          <>
            {isLibrary ? (
              <div className="flex min-w-0 items-center gap-2">
                <p className="shrink-0 text-[12.5px] leading-4 font-medium text-foreground tabular-nums">
                  {selectedSymbols.length} selected
                </p>
                {selectedSymbols.length ? (
                  <>
                    <p className="min-w-0 truncate text-label leading-4 text-icon">
                      {selectedSymbols.map((symbol) => symbol.title).join(", ")}
                    </p>
                    <button
                      type="button"
                      onClick={() => setSelectedSymbolIds([])}
                      className="shrink-0 cursor-pointer text-label leading-4 text-icon underline underline-offset-2 transition-colors hover:text-foreground"
                    >
                      Clear
                    </button>
                  </>
                ) : null}
              </div>
            ) : null}
            <div className="flex shrink-0 items-center gap-2">
              <DialogClose asChild>
                <Button
                  type="button"
                  variant="outline"
                  disabled={isPending || uploadingImage}
                  className="h-[34px] rounded-md px-3.5 text-body-s font-medium"
                >
                  Cancel
                </Button>
              </DialogClose>
              {isLibrary ? (
                <Button
                  type="button"
                  onClick={onSubmitLibrary}
                  disabled={isPending || selectedSymbols.length === 0}
                  aria-busy={isPending}
                  className="h-[34px] rounded-md px-4 text-body-s font-medium"
                >
                  {isPending ? <Spinner className="size-3.5" /> : null}
                  {isPending
                    ? "Adding…"
                    : selectedSymbols.length > 1
                      ? `Add ${selectedSymbols.length} symbols`
                      : "Add symbol"}
                </Button>
              ) : (
                <Button
                  form={customFormId}
                  type="submit"
                  disabled={isCustomSaving || isContentLocked}
                  aria-busy={isCustomSaving}
                  className="h-[34px] rounded-md px-4 text-body-s font-medium"
                >
                  {isCustomSaving ? <Spinner className="size-3.5" /> : null}
                  {isPending
                    ? "Adding…"
                    : uploadingImage
                      ? "Uploading…"
                      : "Add symbol"}
                </Button>
              )}
            </div>
          </>
        }
      >
        {isLibrary ? (
          <div className="flex h-[560px] max-h-[calc(90vh-12rem)] flex-col">
            <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
              <ScrollArea className="max-h-[30%] w-full shrink-0 border-b border-separator bg-subtle sm:max-h-none sm:w-[210px] sm:border-r sm:border-b-0 dark:bg-surface-2">
                <div className="flex flex-col gap-px px-1.5 py-2">
                  <button
                    type="button"
                    onClick={() => setStandardFilter(null)}
                    className={sidebarItemClass(standardFilter === null)}
                  >
                    All symbols
                    <span className="text-[11.5px] leading-[14px] font-normal text-icon tabular-nums">
                      {standardSymbols.length}
                    </span>
                  </button>
                  <p className="px-2 pt-2 pb-1 text-caption leading-[14px] font-medium text-faint-foreground">
                    Standards
                  </p>
                  {standardGroups.map(([standard, count]) => (
                    <button
                      key={standard}
                      type="button"
                      onClick={() => setStandardFilter(standard)}
                      className={sidebarItemClass(standardFilter === standard)}
                    >
                      <span className="truncate">{standard}</span>
                      <span className="text-[11.5px] leading-[14px] font-normal text-icon tabular-nums">
                        {count}
                      </span>
                    </button>
                  ))}
                </div>
              </ScrollArea>

              <div className="flex min-h-0 min-w-0 flex-1 flex-col">
                <div className="flex h-11 shrink-0 items-center gap-2 border-b border-separator px-3.5">
                  <div className="flex h-7 min-w-0 flex-1 items-center gap-2 rounded-sm border border-border bg-card px-[9px] transition-colors focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20 dark:border-edge-3 dark:bg-surface-3">
                    <Icon
                      icon={Search02Icon}
                      size={12}
                      strokeWidth={2}
                      className="shrink-0 text-placeholder"
                    />
                    <input
                      type="text"
                      value={librarySearch}
                      onChange={(event) => setLibrarySearch(event.target.value)}
                      placeholder="Search title, reference, standard, or description"
                      aria-label="Search symbols"
                      className="h-full min-w-0 flex-1 bg-transparent text-[12.5px] leading-4 text-foreground outline-none placeholder:text-placeholder"
                    />
                  </div>
                  <span className="shrink-0 text-label leading-4 text-icon tabular-nums">
                    {filteredSymbols.length} symbols
                  </span>
                </div>

                <ScrollArea className="min-h-0 flex-1" scrollFade type="always">
                  {isLoading ? (
                    <div className="flex h-40 items-center justify-center gap-2 text-body-s text-muted-foreground">
                      <Spinner />
                      Loading symbols…
                    </div>
                  ) : error ? (
                    <div className="flex h-40 items-center justify-center text-body-s text-destructive">
                      {error.message}
                    </div>
                  ) : filteredSymbols.length ? (
                    <div className="grid grid-cols-2 gap-2.5 p-3.5 sm:grid-cols-4">
                      {filteredSymbols.map((symbol) => {
                        const alreadyAdded = isAlreadyAdded(symbol);
                        const selected = selectedSymbolIds.includes(symbol.id);

                        return (
                          <button
                            key={symbol.id}
                            type="button"
                            disabled={alreadyAdded}
                            aria-pressed={selected}
                            onClick={() => toggleLibrarySymbol(symbol)}
                            className={cn(
                              "group/symbol relative flex cursor-pointer flex-col gap-2 rounded-lg border border-border p-2 text-left transition-colors duration-150 ease-out",
                              selected
                                ? "border-foreground shadow-[inset_0_0_0_0.5px_var(--color-foreground)]"
                                : "hover:bg-subtle",
                              alreadyAdded && "cursor-not-allowed opacity-55",
                            )}
                          >
                            <div className="relative h-[72px] shrink-0 overflow-hidden rounded-sm bg-muted transition-colors group-hover/symbol:bg-foreground/[0.06]">
                              {symbol.image ? (
                                <Image
                                  src={symbol.image}
                                  alt={symbol.title}
                                  fill
                                  className="object-contain p-4"
                                  sizes="140px"
                                />
                              ) : (
                                <div className="flex size-full items-center justify-center text-faint-foreground">
                                  <Icon
                                    icon={Image01Icon}
                                    size={22}
                                    strokeWidth={1.5}
                                  />
                                </div>
                              )}
                            </div>
                            <div className="flex flex-col gap-px">
                              <p className="line-clamp-2 text-label leading-[15px] font-medium text-foreground">
                                {symbol.title}
                              </p>
                              <p className="text-[10.5px] leading-[13px] text-icon tabular-nums">
                                {alreadyAdded ? "Already added" : symbol.ref_number}
                              </p>
                            </div>
                            {selected ? (
                              <span className="absolute top-1.5 right-1.5 flex size-4 items-center justify-center rounded-tile bg-foreground text-background">
                                <Icon icon={Tick02Icon} size={10} strokeWidth={3} />
                              </span>
                            ) : null}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="flex h-40 items-center justify-center text-body-s text-muted-foreground">
                      No standard symbols found.
                    </div>
                  )}
                </ScrollArea>
              </div>
            </div>

            <div className="flex shrink-0 items-end gap-4 border-t border-separator bg-subtle px-[22px] py-3 dark:bg-surface-2">
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <label
                  htmlFor={`${id}-library-label-presence`}
                  className="text-label leading-4 font-medium text-foreground"
                >
                  Presence on labels{" "}
                  <span className="font-normal text-icon">
                    · applies to all selected
                  </span>
                </label>
                <TagInput
                  id={`${id}-library-label-presence`}
                  tags={libraryLabelPresence}
                  setTags={setLibraryLabelPresence}
                  placeholder="Add label and press Enter"
                />
              </div>
              <div className="flex shrink-0 flex-col gap-1.5">
                <p className="text-label leading-4 font-medium text-foreground">
                  Symbol text present
                </p>
                {textPresentRadios(
                  libraryTextPresent,
                  setLibraryTextPresent,
                  "library-text-present",
                )}
              </div>
            </div>
          </div>
        ) : (
          <form
            id={customFormId}
            onSubmit={handleSubmit(onSubmitCustom)}
            noValidate
          >
            <FieldGroup className="gap-4 px-[22px] py-4">
              <Field>
                <GraphicsImageUpload
                  key={open ? "custom-open" : "custom-closed"}
                  label="Symbol image"
                  tooltip="Upload a reference image for this custom symbol."
                  setNewImage={setCustomGraphicImage}
                />
              </Field>

              <Field data-invalid={!!errors.componentName}>
                <FormFieldLabel
                  htmlFor={`${id}-component-name`}
                  label="Symbol text"
                />
                <InputGroup size="md" className="bg-background">
                  <InputGroupInput
                    id={`${id}-component-name`}
                    placeholder="Enter symbol text"
                    type="text"
                    aria-invalid={errors.componentName ? "true" : "false"}
                    {...register("componentName", {
                      required: "Symbol text is required",
                    })}
                  />
                </InputGroup>
                <FieldError errors={[errors.componentName]} />
              </Field>

              <Field>
                <FormFieldLabel label="Symbol text present" />
                <Controller
                  name="textPresent"
                  control={control}
                  render={({ field }) =>
                    textPresentRadios(
                      field.value,
                      field.onChange,
                      "custom-text-present",
                    )
                  }
                />
              </Field>

              <Field>
                <FormFieldLabel
                  htmlFor={`${id}-custom-label-presence`}
                  label="Presence on labels"
                  optional
                />
                <TagInput
                  id={`${id}-custom-label-presence`}
                  tags={customLabelPresence}
                  setTags={setCustomLabelPresence}
                  placeholder="Add label and press Enter"
                />
                <input
                  type="hidden"
                  {...register("labelPresence")}
                  value={JSON.stringify(customLabelPresence)}
                />
              </Field>
            </FieldGroup>
          </form>
        )}
      </AppDialogContent>
    </Dialog>
  );
}
