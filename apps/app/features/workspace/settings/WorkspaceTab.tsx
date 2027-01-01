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
import {
  SETTINGS_IMAGE_ACCEPT,
  useSettingsImageUpload,
} from "./useSettingsImageUpload";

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
      <SettingsCard>
        <SettingsCardHeader
          title="Workspace details"
          description="Logo, company details, and support reference."
        />

        <SettingsFieldRow
          label="Workspace logo"
          description="PNG, JPG, GIF or WebP · Max 500 KB"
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
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={logo.open}
                className={SETTINGS_BUTTON_CLASS}
              >
                <Icon icon={Upload04Icon} size={14} strokeWidth={1.8} />
                Upload logo
              </Button>
              {logoUrl ? (
                <Button
                  type="button"
                  variant="ghost"
                  disabled={busy}
                  onClick={logo.remove}
                  className="h-8 px-2 text-label font-medium text-muted-foreground hover:text-foreground"
                >
                  Remove
                </Button>
              ) : null}
            </div>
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
          <div className="grid gap-3 sm:grid-cols-2">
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
          label="Description"
          description="Scope & markets covered."
          htmlFor={`${id}-description`}
          className="md:items-start"
        >
          <Textarea
            id={`${id}-description`}
            disabled={readOnly}
            maxLength={WORKSPACE_DESCRIPTION_MAX_LENGTH}
            aria-invalid={!!errors.description}
            className="min-h-[78px] resize-none rounded-sm border-border bg-card text-body-s leading-[19px] md:text-body-s dark:bg-surface-2"
            {...register("description", {
              required: "Workspace description is required",
            })}
          />
          <div className="flex items-center justify-between gap-2 text-caption leading-4">
            <span className="text-destructive">
              {errors.description?.message}
            </span>
            <span className="text-muted-foreground tabular-nums">
              {descriptionLength} / {WORKSPACE_DESCRIPTION_MAX_LENGTH} characters
            </span>
          </div>
        </SettingsFieldRow>

        <SettingsFieldRow
          label="Workspace ID"
          description="Share with Uprevit support."
          htmlFor={`${id}-workspace-id`}
        >
          <div className="flex items-center gap-2">
            <Input
              id={`${id}-workspace-id`}
              value={workspaceId}
              readOnly
              className={cn(SETTINGS_INPUT_CLASS, "min-w-0 flex-1 tabular-nums")}
            />
            <Button
              type="button"
              variant="outline"
              onClick={copyWorkspaceId}
              className={SETTINGS_BUTTON_CLASS}
            >
              <Icon icon={Copy01Icon} size={14} strokeWidth={1.8} />
              Copy
            </Button>
          </div>
        </SettingsFieldRow>

        <SettingsCardFooter>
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
    return <Skeleton className="h-[460px] rounded-xl" />;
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
    <WorkspaceForm key={workspace._id} workspace={workspace} readOnly={!canManageWorkspace} />
  );
}

export default WorkspaceTab;
