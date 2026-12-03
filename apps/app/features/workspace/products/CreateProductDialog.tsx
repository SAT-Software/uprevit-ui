"use client";

import { useEffect, useId, useMemo, useState, type UIEvent } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { Button } from "@uprevit/ui/components/ui/button";
import { Dialog, DialogTrigger } from "@uprevit/ui/components/ui/dialog";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import { Field, FieldError, FieldGroup } from "@uprevit/ui/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "@uprevit/ui/components/ui/input-group";
import { Spinner } from "@uprevit/ui/components/ui/spinner";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@uprevit/ui/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@uprevit/ui/components/ui/popover";

import { useGetDepartmentsInfinite } from "@/hooks/department/useGetDepartmentsInfinite";
import { useGetProjectsInfinite } from "@/hooks/project/useGetProjectsInfinite";
import { Department } from "@/types/department";
import { Project } from "@/types/project";
import type { ProductTeamMember } from "@/types/product";
import { useCreateProduct } from "@/hooks/product/useCreateProduct";
import { useAuth } from "react-oidc-context";
import { FormFieldLabel } from "@/components/common/FormFieldLabel";
import { PRIMARY_CTA_CLASS } from "@/features/workspace/common/WorkspaceListPrimitives";
import { PRODUCT_TEAM_USER_TYPES } from "@/types/user";
import ProductMemberCombobox from "./ProductMemberCombobox";
import { Icon } from "@uprevit/ui/components/common/Icon";
import {
  CheckmarkCircle02Icon,
  DashedLineCircleIcon,
  PlusSignIcon,
  UnfoldMoreIcon,
} from "@hugeicons/core-free-icons";
import { cn } from "@uprevit/ui/lib/utils";
import { useWorkspaceAccess } from "@/hooks/user/useWorkspaceAccess";

interface FormValues {
  ppn: string;
  productName: string;
  description: string;
  department: string;
  project: string;
  version: number;
  status: string;
}

export default function CreateProductDialog({
  trigger,
  defaultDepartmentId,
  defaultDepartmentName,
  defaultProjectId,
  defaultProjectName,
}: {
  trigger?: React.ReactNode;
  defaultDepartmentId?: string;
  defaultDepartmentName?: string;
  defaultProjectId?: string;
  defaultProjectName?: string;
} = {}) {
  const { canEdit } = useWorkspaceAccess();
  const id = useId();
  const [open, setOpen] = useState(false);
  const [departmentPopoverOpen, setDepartmentPopoverOpen] = useState(false);
  const [projectPopoverOpen, setProjectPopoverOpen] = useState(false);
  const [departmentSearch, setDepartmentSearch] = useState("");
  const [debouncedDepartmentSearch, setDebouncedDepartmentSearch] =
    useState("");
  const [projectSearch, setProjectSearch] = useState("");
  const [debouncedProjectSearch, setDebouncedProjectSearch] = useState("");
  const [selectedDepartmentLabel, setSelectedDepartmentLabel] = useState<
    string | null
  >(defaultDepartmentName ?? null);
  const [selectedProjectLabel, setSelectedProjectLabel] = useState<
    string | null
  >(defaultProjectName ?? null);
  const [owner, setOwner] = useState<ProductTeamMember | null>(null);
  const auth = useAuth();
  const user = auth?.user?.profile;

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    reset,
    setValue,
    clearErrors,
  } = useForm<FormValues>({
    defaultValues: {
      ppn: "",
      productName: "",
      description: "",
      department: defaultDepartmentId ?? "",
      project: defaultProjectId ?? "",
      version: 1,
      status: "draft",
    },
    mode: "onSubmit",
  });

  useEffect(() => {
    if (defaultDepartmentId) {
      setValue("department", defaultDepartmentId);
    }
    if (defaultDepartmentName) {
      setSelectedDepartmentLabel(defaultDepartmentName);
    }
    if (defaultProjectId) {
      setValue("project", defaultProjectId);
    }
    if (defaultProjectName) {
      setSelectedProjectLabel(defaultProjectName);
    }
  }, [
    defaultDepartmentId,
    defaultDepartmentName,
    defaultProjectId,
    defaultProjectName,
    setValue,
  ]);

  const selectedDepartment = watch("department");
  const selectedProject = watch("project");
  const ppnValue = watch("ppn") || "";
  const descriptionLength = (watch("description") || "").length;
  const isPpnLengthValid = ppnValue.length === 10;
  const isPpnAlphanumeric =
    ppnValue.length > 0 && /^[a-zA-Z0-9]+$/.test(ppnValue);
  const isPpnValid = isPpnLengthValid && isPpnAlphanumeric;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedDepartmentSearch(departmentSearch);
    }, 300);

    return () => window.clearTimeout(timer);
  }, [departmentSearch]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedProjectSearch(projectSearch);
    }, 300);

    return () => window.clearTimeout(timer);
  }, [projectSearch]);

  useEffect(() => {
    register("department", { required: "Department is required" });
    register("project", { required: "Project is required" });
  }, [register]);

  const {
    data: departmentsData,
    fetchNextPage: fetchNextDepartmentPage,
    hasNextPage: hasNextDepartmentPage,
    isFetching: isDepartmentsFetching,
    isFetchingNextPage: isFetchingNextDepartmentPage,
    isPending: isDepartmentsPending,
    isError: isDepartmentsError,
  } = useGetDepartmentsInfinite({
    enabled: open,
    search: debouncedDepartmentSearch,
  });

  const {
    data: projectsData,
    fetchNextPage: fetchNextProjectPage,
    hasNextPage: hasNextProjectPage,
    isFetching: isProjectsFetching,
    isFetchingNextPage: isFetchingNextProjectPage,
    isPending: isProjectsPending,
    isError: isProjectsError,
  } = useGetProjectsInfinite({
    enabled: open && !!selectedDepartment,
    departmentId: selectedDepartment,
    search: debouncedProjectSearch,
  });

  const departments = useMemo(
    () =>
      departmentsData?.pages.flatMap(
        (page) => page.result?.departments ?? [],
      ) ?? [],
    [departmentsData],
  );

  const projects = useMemo(
    () =>
      projectsData?.pages.flatMap((page) => page.result?.projects ?? []) ?? [],
    [projectsData],
  );

  const { mutate: createProduct, isPending } = useCreateProduct();

  const handleDepartmentListScroll = (event: UIEvent<HTMLDivElement>) => {
    const target = event.currentTarget;
    const nearBottom =
      target.scrollTop + target.clientHeight >= target.scrollHeight - 40;

    if (nearBottom && hasNextDepartmentPage && !isDepartmentsFetching) {
      fetchNextDepartmentPage();
    }
  };

  const handleProjectListScroll = (event: UIEvent<HTMLDivElement>) => {
    const target = event.currentTarget;
    const nearBottom =
      target.scrollTop + target.clientHeight >= target.scrollHeight - 40;

    if (nearBottom && hasNextProjectPage && !isProjectsFetching) {
      fetchNextProjectPage();
    }
  };

  const onSubmit: SubmitHandler<FormValues> = (data) => {
    try {
      const productData = {
        product_plan_number: data.ppn,
        product_name: data.productName,
        product_description: data.description,
        department_id: data.department,
        workspace_id: user?.workspaceId as string,
        project_id: data.project,
        version: data.version,
        status: "draft" as const,
        ...(owner ? { owner_user_id: owner._id } : {}),
      };

      createProduct(productData, {
        onSuccess: () => {
          reset();
          setDepartmentSearch("");
          setDebouncedDepartmentSearch("");
          setProjectSearch("");
          setDebouncedProjectSearch("");
          setSelectedDepartmentLabel(null);
          setSelectedProjectLabel(null);
          setOwner(null);
          setOpen(false);
        },
        onError: (error) => {
          console.error(error);
        },
      });
    } catch (error) {
      console.error(error);
    }
  };

  if (!canEdit) return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button size="default" className={PRIMARY_CTA_CLASS}>
            <Icon icon={PlusSignIcon} size={15} strokeWidth={2.25} />
            New product
          </Button>
        )}
      </DialogTrigger>
      <AppDialogContent
        title="Create New Product"
        description="Create a new product by providing product details."
        variant="form"
        size="lg"
        className="sm:max-w-[580px]"
        primaryAction={{
          label: "Create Product",
          loadingLabel: "Creating…",
          form: `create-product-form-${id}`,
          type: "submit",
          loading: isPending,
          disabled: isPending,
          icon: PlusSignIcon,
        }}
        secondaryAction={{
          label: "Cancel",
        }}
      >
        <form
          id={`create-product-form-${id}`}
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          <FieldGroup className="gap-3.5 p-5">
            <Field data-invalid={!!errors.productName}>
              <FormFieldLabel
                htmlFor={`${id}-product-name`}
                label="Product Name"
              />
              <InputGroup size="md" className="bg-background">
                <InputGroupInput
                  id={`${id}-product-name`}
                  placeholder="Enter product name"
                  type="text"
                  aria-invalid={errors.productName ? "true" : "false"}
                  {...register("productName", {
                    required: "Product name is required",
                  })}
                />
              </InputGroup>
              <FieldError errors={[errors.productName]} />
            </Field>

            <Field data-invalid={!!errors.ppn}>
              <FormFieldLabel
                htmlFor={`${id}-ppn`}
                label="Product Plan Number (PPN)"
                tooltip="10-character unique product code · Permanent after creation"
              />
              <InputGroup size="md" className="bg-background">
                <InputGroupInput
                  id={`${id}-ppn`}
                  placeholder="PPN1234567"
                  type="text"
                  maxLength={10}
                  className="font-mono"
                  aria-invalid={errors.ppn ? "true" : "false"}
                  {...register("ppn", {
                    required: "PPN is required",
                    minLength: {
                      value: 10,
                      message: "PPN must be 10 alphanumeric characters",
                    },
                    maxLength: {
                      value: 10,
                      message: "PPN must be 10 alphanumeric characters",
                    },
                    pattern: {
                      value: /^[a-zA-Z0-9]{10}$/,
                      message: "PPN must contain letters and numbers only",
                    },
                  })}
                />
                <InputGroupAddon align="inline-end" className="gap-1.5 pr-2.5">
                  <InputGroupText className="font-mono text-[11.5px] leading-[14px] text-muted-foreground tabular-nums">
                    {ppnValue.length}/10
                  </InputGroupText>
                  {isPpnValid ? (
                    <Icon
                      icon={CheckmarkCircle02Icon}
                      size={14}
                      strokeWidth={2.2}
                      className="text-success"
                    />
                  ) : null}
                </InputGroupAddon>
              </InputGroup>
              <div className="flex flex-col gap-1.5 pt-0.5">
                <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[11.5px] leading-[14px]">
                  <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                    <Icon
                      icon={
                        isPpnLengthValid
                          ? CheckmarkCircle02Icon
                          : DashedLineCircleIcon
                      }
                      size={13}
                      strokeWidth={2}
                      className={cn(
                        "shrink-0",
                        isPpnLengthValid
                          ? "text-success-strong"
                          : "text-faint-foreground/60",
                      )}
                    />
                    10 characters
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                    <Icon
                      icon={
                        isPpnAlphanumeric
                          ? CheckmarkCircle02Icon
                          : DashedLineCircleIcon
                      }
                      size={13}
                      strokeWidth={2}
                      className={cn(
                        "shrink-0",
                        isPpnAlphanumeric
                          ? "text-success-strong"
                          : "text-faint-foreground/60",
                      )}
                    />
                    Letters &amp; numbers only
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                    <Icon
                      icon={
                        isPpnValid
                          ? CheckmarkCircle02Icon
                          : DashedLineCircleIcon
                      }
                      size={13}
                      strokeWidth={2}
                      className={cn(
                        "shrink-0",
                        isPpnValid
                          ? "text-success-strong"
                          : "text-faint-foreground/60",
                      )}
                    />
                    Unique in workspace
                  </span>
                </div>
                <p className="text-[11.5px] leading-[14px] text-faint-foreground">
                  Example:{" "}
                  <span className="font-mono text-muted-foreground">
                    PPN1234567
                  </span>{" "}
                  · Cannot be changed after creation.
                </p>
              </div>
              <FieldError errors={[errors.ppn]} />
            </Field>

            <Field data-invalid={!!errors.description}>
              <div className="flex items-center justify-between gap-2">
                <FormFieldLabel
                  htmlFor={`${id}-description`}
                  label="Description"
                  className="w-auto"
                />
                <span className="shrink-0 text-[11.5px] leading-[14px] text-faint-foreground tabular-nums">
                  {220 - descriptionLength} characters left
                </span>
              </div>
              <InputGroup size="md" className="bg-background">
                <InputGroupTextarea
                  id={`${id}-description`}
                  placeholder="Enter product description"
                  className="min-h-[72px] resize-none"
                  maxLength={220}
                  aria-invalid={errors.description ? "true" : "false"}
                  {...register("description", {
                    validate: (value) =>
                      value.trim().length > 0 ||
                      "Product description is required",
                    maxLength: {
                      value: 220,
                      message: "Description must be at most 220 characters",
                    },
                  })}
                />
              </InputGroup>
              <FieldError errors={[errors.description]} />
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field data-invalid={!!errors.department}>
                <FormFieldLabel
                  htmlFor={`${id}-department`}
                  label="Department"
                />
                <Popover
                  open={departmentPopoverOpen}
                  onOpenChange={setDepartmentPopoverOpen}
                >
                  <PopoverTrigger asChild>
                    <Button
                      id={`${id}-department`}
                      type="button"
                      variant="outline"
                      size="default"
                      role="combobox"
                      aria-expanded={departmentPopoverOpen}
                      className="h-9 w-full justify-between rounded-md bg-background px-3 text-body-s font-normal"
                    >
                      <span className="truncate">
                        {selectedDepartmentLabel ||
                          departments.find((d) => d._id === selectedDepartment)
                            ?.department_name ||
                          "Select department"}
                      </span>
                      <Icon
                        icon={UnfoldMoreIcon}
                        size={15}
                        className="ml-2 shrink-0 text-faint-foreground"
                      />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    className="w-(--radix-popover-trigger-width) p-0"
                    align="start"
                    onWheel={(event) => event.stopPropagation()}
                  >
                    <Command shouldFilter={false}>
                      <CommandInput
                        placeholder="Search departments…"
                        className="h-9"
                        value={departmentSearch}
                        onValueChange={setDepartmentSearch}
                      />
                      <CommandList onScroll={handleDepartmentListScroll}>
                        <CommandEmpty>
                          {isDepartmentsPending
                            ? "Loading departments…"
                            : isDepartmentsError
                              ? "Failed to load departments."
                              : "No department found."}
                        </CommandEmpty>
                        <CommandGroup>
                          {departments.map((dept: Department) => (
                            <CommandItem
                              key={dept._id}
                              value={dept.department_name}
                              onSelect={() => {
                                setValue("department", dept._id || "", {
                                  shouldDirty: true,
                                  shouldValidate: true,
                                });
                                setValue("project", "", { shouldDirty: true });
                                clearErrors("project");
                                setSelectedDepartmentLabel(
                                  dept.department_name,
                                );
                                setSelectedProjectLabel(null);
                                setProjectSearch("");
                                setDebouncedProjectSearch("");
                                setDepartmentPopoverOpen(false);
                              }}
                            >
                              <span className="truncate">
                                {dept.department_name}
                              </span>
                            </CommandItem>
                          ))}
                          {isFetchingNextDepartmentPage && (
                            <div className="flex items-center justify-center py-2">
                              <Spinner className="size-4" />
                            </div>
                          )}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
                <FieldError errors={[errors.department]} />
              </Field>

              <Field data-invalid={!!errors.project}>
                <FormFieldLabel
                  htmlFor={`${id}-project`}
                  label="Project"
                />
                <Popover
                  open={projectPopoverOpen}
                  onOpenChange={setProjectPopoverOpen}
                >
                  <PopoverTrigger asChild>
                    <Button
                      id={`${id}-project`}
                      type="button"
                      variant="outline"
                      size="default"
                      role="combobox"
                      aria-expanded={projectPopoverOpen}
                      disabled={!selectedDepartment}
                      className="h-9 w-full justify-between rounded-md bg-background px-3 text-body-s font-normal"
                    >
                      <span className="truncate">
                        {selectedProjectLabel ||
                          projects.find((p) => p._id === selectedProject)
                            ?.project_name ||
                          "Select project"}
                      </span>
                      <Icon
                        icon={UnfoldMoreIcon}
                        size={15}
                        className="ml-2 shrink-0 text-faint-foreground"
                      />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    className="w-(--radix-popover-trigger-width) p-0"
                    align="start"
                    onWheel={(event) => event.stopPropagation()}
                  >
                    <Command shouldFilter={false}>
                      <CommandInput
                        placeholder="Search projects…"
                        className="h-9"
                        value={projectSearch}
                        onValueChange={setProjectSearch}
                      />
                      <CommandList onScroll={handleProjectListScroll}>
                        <CommandEmpty>
                          {isProjectsPending
                            ? "Loading projects…"
                            : isProjectsError
                              ? "Failed to load projects."
                              : "No project found."}
                        </CommandEmpty>
                        <CommandGroup>
                          {projects.map((proj: Project) => (
                            <CommandItem
                              key={proj._id}
                              value={proj.project_name}
                              onSelect={() => {
                                setValue("project", proj._id || "", {
                                  shouldDirty: true,
                                  shouldValidate: true,
                                });
                                setSelectedProjectLabel(proj.project_name);
                                setProjectPopoverOpen(false);
                              }}
                            >
                              <span className="truncate">
                                {proj.project_name}
                              </span>
                            </CommandItem>
                          ))}
                          {isFetchingNextProjectPage && (
                            <div className="flex items-center justify-center py-2">
                              <Spinner className="size-4" />
                            </div>
                          )}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
                <FieldError errors={[errors.project]} />
              </Field>
            </div>

            <Field>
              <FormFieldLabel
                htmlFor={`${id}-owner`}
                label="Product Owner"
                tooltip="Accountable owner. Owners, contributors, and admins can edit."
              />
              <ProductMemberCombobox
                userTypes={PRODUCT_TEAM_USER_TYPES}
                id={`${id}-owner`}
                value={owner}
                placeholder={`${user?.name ?? "Me"} (Me)`}
                onSelect={setOwner}
              />
              <p className="text-[11.5px] leading-[15px] text-faint-foreground">
                Accountable owner. Owners, contributors, and admins can edit
                this product.
              </p>
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field>
                <FormFieldLabel
                  htmlFor={`${id}-version`}
                  label="Version"
                  className="[&_label]:text-muted-foreground"
                />
                <InputGroup size="md" className="bg-muted">
                  <InputGroupInput
                    id={`${id}-version`}
                    value="1.0"
                    type="text"
                    className="font-mono"
                    disabled
                    {...register("version")}
                  />
                </InputGroup>
              </Field>

              <Field>
                <FormFieldLabel
                  htmlFor={`${id}-status`}
                  label="Status"
                  className="[&_label]:text-muted-foreground"
                />
                <InputGroup size="md" className="bg-muted">
                  <InputGroupInput
                    id={`${id}-status`}
                    value="Draft"
                    type="text"
                    disabled
                    {...register("status")}
                  />
                </InputGroup>
              </Field>
            </div>
          </FieldGroup>
        </form>
      </AppDialogContent>
    </Dialog>
  );
}
