"use client";

import { useId } from "react";
import { useForm } from "react-hook-form";
import {
  AlertCircleIcon,
  Copy01Icon,
  Upload04Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@uprevit/ui/components/ui/avatar";
import { Button } from "@uprevit/ui/components/ui/button";
import { Input } from "@uprevit/ui/components/ui/input";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import { Spinner } from "@uprevit/ui/components/ui/spinner";
import { Textarea } from "@uprevit/ui/components/ui/textarea";
import { cn } from "@uprevit/ui/lib/utils";
import { toast } from "sonner";
import { ErrorState } from "@/components/common/ErrorState";
import { PRIMARY_CTA_CLASS } from "@/features/workspace/common/WorkspaceListPrimitives";
import { useGetWorkspace } from "@/hooks/workspace/useGetWorkspace";
import { useWorkspaceAccess } from "@/hooks/user/useWorkspaceAccess";
import { useUpdateWorkspace } from "@/hooks/workspace/useUpdateWorkspace";
import type { Workspace } from "@/types/workspace";
import { resolveAssetUrl } from "@/utils/resolveAssetUrl";
import {
  SETTINGS_BUTTON_CLASS,
  SETTINGS_FOOTER_BUTTON_CLASS,
  SETTINGS_INPUT_CLASS,
  SettingsCard,
  SettingsCardFooter,
  SettingsCardHeader,
  SettingsFieldRow,
  getInitials,
} from "./SettingsPrimitives";
import { ProductStagesCard } from "./ProductStagesCard";
import { SupportSettingsCard } from "./SupportSettingsCard";
import {
  SETTINGS_IMAGE_ACCEPT,
  useSettingsImageUpload,
} from "./useSettingsImageUpload";
import { WorkflowSettingsCard } from "./WorkflowSettingsCard";

const WORKSPACE_DESCRIPTION_MAX_LENGTH = 220;

type WorkspaceFormValues = Pick<
  Workspace,
  "workspaceName" | "companyName" | "description" | "logo"
>;

function toFormValues(workspace: Workspace): WorkspaceFormValues {
  return {
    workspaceName: workspace.workspaceName ?? "",
    companyName: workspace.companyName ?? "",
    description: workspace.description ?? "",
    logo:
      typeof workspace.logoKey === "string"
        ? workspace.logoKey
        : (workspace.logo ?? ""),
  };
}

function WorkspaceForm({ workspace, readOnly }: { workspace: Workspace; readOnly: boolean }) {
  const id = useId();
  const { mutate: updateWorkspace, isPending } = useUpdateWorkspace();
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isDirty },
  } = useForm<WorkspaceFormValues>({ defaultValues: toFormValues(workspace) });

  const logo = useSettingsImageUpload({
    label: "Logo",
    onChange: (key) => setValue("logo", key, { shouldDirty: true }),
  });

  const logoValue = watch("logo");
  const logoUrl =
    logo.preview || (logoValue ? resolveAssetUrl(logoValue, workspace.logo) : "");
  const descriptionLength = (watch("description") ?? "").length;
  const workspaceId = workspace._id ?? "";

  const copyWorkspaceId = async () => {
    try {
      await navigator.clipboard.writeText(workspaceId);
      toast.success("Workspace ID copied");
    } catch {
      toast.error("Failed to copy workspace ID");
    }
  };

  const onSubmit = (values: WorkspaceFormValues) => {
    if (readOnly) return;
    const payload = {
      ...values,
      _id: workspace._id,
      ...(logo.sizeBytes ? { logoSizeBytes: logo.sizeBytes } : {}),
    };
    updateWorkspace(payload as Workspace, {
      onSuccess: () => {
        reset(values);
        logo.reset();
      },
    });
  };

  const handleCancel = () => {
    reset();
    logo.reset();
  };

  const busy = readOnly || isPending || logo.uploading;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="contents">
      <fieldset disabled={isPending} className="contents">
      <SettingsCard className="flex-1">
        <SettingsCardHeader title="Workspace details" />

        <SettingsFieldRow
          label="Workspace logo"
          description="PNG, JPG, GIF or WebP · Max 500 KB"
          className="py-[18px]"
        >
          <div className="flex items-center gap-3.5">
            <div className="relative size-11 shrink-0">
              <Avatar className="size-11 rounded-[10px] border border-border bg-card">
                <AvatarImage
                  src={logoUrl}
                  alt={workspace.workspaceName}
                  className="object-contain p-1.5"
                />
                <AvatarFallback className="rounded-[10px] bg-foreground text-body-m font-semibold text-background">
                  {getInitials(workspace.workspaceName)}
                </AvatarFallback>
              </Avatar>
              {logo.uploading ? (
                <div className="absolute inset-0 flex items-center justify-center rounded-[10px] bg-black/40">
                  <Spinner className="size-4 text-white" />
                </div>
              ) : null}
            </div>
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={logo.open}
              className={SETTINGS_BUTTON_CLASS}
            >
              <Icon icon={Upload04Icon} size={13} strokeWidth={1.8} />
              Upload logo
            </Button>
            {logoUrl ? (
              <Button
                type="button"
                variant="ghost"
                disabled={busy}
                onClick={logo.remove}
                className="h-8 px-2.5 text-label font-medium text-muted-foreground hover:text-foreground"
              >
                Remove
              </Button>
            ) : null}
            <input
              ref={logo.inputRef}
              disabled={readOnly}
              type="file"
              accept={SETTINGS_IMAGE_ACCEPT}
              onChange={logo.handleFileChange}
              className="sr-only"
              aria-label="Upload workspace logo"
            />
          </div>
        </SettingsFieldRow>

        <SettingsFieldRow
          label="Name & company"
          description="Workspace and legal entity."
          htmlFor={`${id}-name`}
        >
          <div className="grid gap-2.5 sm:grid-cols-2">
            <Input
              id={`${id}-name`}
              disabled={readOnly}
              placeholder="Workspace name"
              aria-label="Workspace name"
              aria-invalid={!!errors.workspaceName}
              className={SETTINGS_INPUT_CLASS}
              {...register("workspaceName", {
                required: "Workspace name is required",
              })}
            />
            <Input
              placeholder="Company name"
              disabled={readOnly}
              aria-label="Company name"
              aria-invalid={!!errors.companyName}
              className={SETTINGS_INPUT_CLASS}
              {...register("companyName", {
                required: "Company name is required",
              })}
            />
          </div>
          {errors.workspaceName || errors.companyName ? (
            <p className="text-label text-destructive">
              {errors.workspaceName?.message ?? errors.companyName?.message}
            </p>
          ) : null}
        </SettingsFieldRow>

        <SettingsFieldRow
          label="Workspace ID"
          description="Share with Uprevit support."
          htmlFor={`${id}-workspace-id`}
        >
          <div className="relative">
            <Input
              id={`${id}-workspace-id`}
              value={workspaceId}
              readOnly
              className={cn(SETTINGS_INPUT_CLASS, "pr-20 tabular-nums")}
            />
            <Button
              type="button"
              variant="outline"
              onClick={copyWorkspaceId}
              className="absolute top-1/2 right-1.5 h-6 -translate-y-1/2 gap-1 rounded-sm border-border bg-card px-2 text-caption font-medium shadow-none hover:bg-surface-hover [&_svg]:text-fg-secondary"
            >
              <Icon icon={Copy01Icon} size={12} strokeWidth={1.8} />
              Copy
            </Button>
          </div>
        </SettingsFieldRow>

        <SettingsFieldRow
          label="Description"
          description="Scope & markets covered."
          htmlFor={`${id}-description`}
          className="border-b-0 md:items-start"
        >
          <Textarea
            id={`${id}-description`}
            disabled={readOnly}
            maxLength={WORKSPACE_DESCRIPTION_MAX_LENGTH}
            aria-invalid={!!errors.description}
            className="min-h-[78px] resize-none rounded-md bg-card text-body-s leading-[19px] md:text-body-s dark:bg-surface-2"
            {...register("description", {
              required: "Workspace description is required",
            })}
          />
          <div className="flex items-center justify-between gap-2 text-caption leading-4">
            <span className="text-destructive">
              {errors.description?.message}
            </span>
            <span className="text-faint-foreground tabular-nums">
              {descriptionLength} / {WORKSPACE_DESCRIPTION_MAX_LENGTH} characters
            </span>
          </div>
        </SettingsFieldRow>

        <SettingsCardFooter className="border-t border-separator">
          <Button
            type="button"
            variant="ghost"
            disabled={!isDirty || busy}
            onClick={handleCancel}
            className={cn(SETTINGS_FOOTER_BUTTON_CLASS, "text-muted-foreground")}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={!isDirty || busy}
            className={cn(PRIMARY_CTA_CLASS, SETTINGS_FOOTER_BUTTON_CLASS)}
          >
            {isPending ? <Spinner className="size-3.5" /> : null}
            {isPending ? "Saving…" : "Save changes"}
          </Button>
        </SettingsCardFooter>
      </SettingsCard>
      </fieldset>
    </form>
  );
}

function WorkspaceTab() {
  const { data, isPending, error, refetch } = useGetWorkspace();
  const { canManageWorkspace } = useWorkspaceAccess();
  const workspace = data?.workspace;

  if (isPending) {
    return (
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        <Skeleton className="h-[460px] flex-1 rounded-xl" />
        <div className="flex w-full flex-col gap-4 lg:w-[392px]">
          <Skeleton className="h-44 rounded-xl" />
          <Skeleton className="h-40 rounded-xl" />
        </div>
      </div>
    );
  }

  if ((error && !data) || !workspace) {
    return (
      <ErrorState
        icon={AlertCircleIcon}
        title="Failed to load workspace"
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
      <WorkspaceForm key={workspace._id} workspace={workspace} readOnly={!canManageWorkspace} />
      <fieldset disabled={!canManageWorkspace} className="flex w-full min-w-0 shrink-0 flex-col gap-4 lg:w-98">
        <WorkflowSettingsCard workspace={workspace} readOnly={!canManageWorkspace} />
        <ProductStagesCard key={workspace.productStagesRevision ?? 0} workspace={workspace} readOnly={!canManageWorkspace} />
        <SupportSettingsCard workspace={workspace} />
      </fieldset>
    </div>
  );
}

export default WorkspaceTab;
