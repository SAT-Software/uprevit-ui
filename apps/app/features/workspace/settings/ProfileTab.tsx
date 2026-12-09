"use client";

import { useId } from "react";
import { useForm } from "react-hook-form";
import { useAuth } from "react-oidc-context";
import {
  AlertCircleIcon,
  CircleLock01Icon,
  Logout02Icon,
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
import { cn } from "@uprevit/ui/lib/utils";
import { ErrorState } from "@/components/common/ErrorState";
import { useSignOut } from "@/hooks/auth/useSignOut";
import { useGetUser } from "@/hooks/user/useGetUser";
import { useUpdateUser } from "@/hooks/user/useUpdateUser";
import { useGetWorkspace } from "@/hooks/workspace/useGetWorkspace";
import { resolveAssetUrl } from "@/utils/resolveAssetUrl";
import { PRIMARY_CTA_CLASS } from "@/features/workspace/common/WorkspaceListPrimitives";
import type { User } from "@/types/user";
import {
  SETTINGS_BUTTON_CLASS,
  SETTINGS_FOOTER_BUTTON_CLASS,
  SETTINGS_INPUT_CLASS,
  SettingsCard,
  SettingsCardFooter,
  SettingsCardHeader,
  SettingsDetailRow,
  SettingsDotChip,
  SettingsFieldRow,
  SettingsRoleChips,
  getInitials,
} from "./SettingsPrimitives";
import {
  SETTINGS_IMAGE_ACCEPT,
  useSettingsImageUpload,
} from "./useSettingsImageUpload";

type ProfileFormValues = Pick<
  User,
  "name" | "designation" | "unit" | "location" | "phone" | "profileAvatar"
>;

const STATUS_LABELS: Record<User["status"], string> = {
  active: "Active",
  invited: "Invited",
  inactive: "Removed",
};

function toFormValues(user: User): ProfileFormValues {
  return {
    name: user.name ?? "",
    designation: user.designation ?? "",
    unit: user.unit ?? "",
    location: user.location ?? "",
    phone: user.phone ?? "",
    profileAvatar:
      typeof user.profileAvatarKey === "string"
        ? user.profileAvatarKey
        : (user.profileAvatar ?? ""),
  };
}

function ProfileForm({ user }: { user: User }) {
  const id = useId();
  const { data: workspaceData } = useGetWorkspace();
  const workspaceName = workspaceData?.workspace?.workspaceName;
  const { mutate: updateUser, isPending } = useUpdateUser();
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isDirty },
  } = useForm<ProfileFormValues>({ defaultValues: toFormValues(user) });

  const avatar = useSettingsImageUpload({
    label: "Profile photo",
    onChange: (key) =>
      setValue("profileAvatar", key, { shouldDirty: true }),
  });

  const avatarValue = watch("profileAvatar");
  const avatarUrl =
    avatar.preview ||
    (avatarValue ? resolveAssetUrl(avatarValue, user.profileAvatar) : "");

  const onSubmit = (values: ProfileFormValues) => {
    const payload = {
      ...values,
      email: user.email,
      ...(avatar.sizeBytes ? { profileAvatarSizeBytes: avatar.sizeBytes } : {}),
    };
    updateUser(payload, {
      onSuccess: () => {
        reset(values);
        avatar.reset();
      },
    });
  };

  const handleCancel = () => {
    reset();
    avatar.reset();
  };

  const busy = isPending || avatar.uploading;

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="contents"
    >
      <fieldset disabled={isPending} className="contents">
      <SettingsCard className="flex-1">
        <SettingsCardHeader
          title="Personal information"
          description={`Changes update how you appear across ${workspaceName ?? "your workspace"} records and approvals.`}
          aside="Visible to workspace"
        />

        <SettingsFieldRow
          label="Profile photo"
          description="PNG, JPG, GIF or WebP · Max 500 KB"
          className="py-[18px]"
        >
          <div className="flex items-center gap-3.5">
            <div className="relative size-12 shrink-0">
              <Avatar className="size-12 border border-border">
                <AvatarImage src={avatarUrl} alt={user.name} />
                <AvatarFallback className="bg-muted text-body-s font-medium text-fg-secondary">
                  {getInitials(user.name)}
                </AvatarFallback>
              </Avatar>
              {avatar.uploading ? (
                <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40">
                  <Spinner className="size-4 text-white" />
                </div>
              ) : null}
            </div>
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={avatar.open}
              className={SETTINGS_BUTTON_CLASS}
            >
              <Icon icon={Upload04Icon} size={13} strokeWidth={1.8} />
              Change photo
            </Button>
            {avatarUrl ? (
              <Button
                type="button"
                variant="ghost"
                disabled={busy}
                onClick={avatar.remove}
                className="h-8 px-2.5 text-label font-medium text-muted-foreground hover:text-foreground"
              >
                Remove
              </Button>
            ) : null}
            <input
              ref={avatar.inputRef}
              type="file"
              accept={SETTINGS_IMAGE_ACCEPT}
              onChange={avatar.handleFileChange}
              className="sr-only"
              aria-label="Upload profile photo"
            />
          </div>
        </SettingsFieldRow>

        <SettingsFieldRow
          label="Full name"
          description="Shown on audit logs & reviews."
          htmlFor={`${id}-name`}
        >
          <Input
            id={`${id}-name`}
            aria-invalid={!!errors.name}
            className={SETTINGS_INPUT_CLASS}
            {...register("name", {
              required: "Full name is required",
              validate: (value) => value.trim() !== "" || "Full name is required",
            })}
          />
          {errors.name ? (
            <p className="text-label text-destructive">{errors.name.message}</p>
          ) : null}
        </SettingsFieldRow>

        <SettingsFieldRow
          label="Email address"
          description="Used to sign in. Contact an admin to change it."
          htmlFor={`${id}-email`}
        >
          <div className="relative">
            <Input
              id={`${id}-email`}
              value={user.email}
              readOnly
              className={cn(SETTINGS_INPUT_CLASS, "pr-9")}
            />
            <Icon
              icon={CircleLock01Icon}
              size={14}
              strokeWidth={1.7}
              className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-faint-foreground"
            />
          </div>
        </SettingsFieldRow>

        <SettingsFieldRow
          label="Role & unit"
          description="Designation and department."
          htmlFor={`${id}-designation`}
        >
          <div className="grid gap-2.5 sm:grid-cols-2">
            <Input
              id={`${id}-designation`}
              placeholder="Designation"
              aria-label="Designation"
              aria-invalid={!!errors.designation}
              className={SETTINGS_INPUT_CLASS}
              {...register("designation", {
                required: "Designation is required",
              })}
            />
            <Input
              placeholder="Unit"
              aria-label="Unit"
              className={SETTINGS_INPUT_CLASS}
              {...register("unit")}
            />
          </div>
          {errors.designation ? (
            <p className="text-label text-destructive">
              {errors.designation.message}
            </p>
          ) : null}
        </SettingsFieldRow>

        <SettingsFieldRow
          label="Location & phone"
          description="Office and contact number."
          htmlFor={`${id}-location`}
          className="border-b-0"
        >
          <div className="grid gap-2.5 sm:grid-cols-2">
            <Input
              id={`${id}-location`}
              placeholder="Location"
              aria-label="Location"
              className={SETTINGS_INPUT_CLASS}
              {...register("location")}
            />
            <Input
              type="tel"
              placeholder="Phone number"
              aria-label="Phone number"
              className={SETTINGS_INPUT_CLASS}
              {...register("phone")}
            />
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

function ProfileSkeleton() {
  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
      <Skeleton className="h-[480px] flex-1 rounded-xl" />
      <div className="flex w-full flex-col gap-4 lg:w-[356px]">
        <Skeleton className="h-40 rounded-xl" />
        <Skeleton className="h-32 rounded-xl" />
      </div>
    </div>
  );
}

function ProfileTab() {
  const auth = useAuth();
  const signOut = useSignOut();
  const { data, isPending, error, refetch } = useGetUser();
  const { data: workspaceData } = useGetWorkspace();
  const user = data?.user as User | undefined;

  if (isPending) return <ProfileSkeleton />;

  if ((error && !data) || !user) {
    return (
      <ErrorState
        icon={AlertCircleIcon}
        title="Failed to load profile"
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
      <ProfileForm key={user._id} user={user} />

      <aside className="flex w-full shrink-0 flex-col gap-4 lg:w-[356px]">
        <SettingsCard>
          <SettingsCardHeader
            title="Workspace access"
            className="px-[18px]"
            aside={
              <SettingsDotChip
                tone={
                  user.status === "active"
                    ? "success"
                    : user.status === "invited"
                      ? "warning"
                      : "neutral"
                }
              >
                {STATUS_LABELS[user.status] ?? user.status}
              </SettingsDotChip>
            }
          />
          <dl className="flex flex-col gap-3 px-[18px] py-4">
            <SettingsDetailRow
              label="Assigned roles"
              value={
                <SettingsRoleChips
                  userType={user.userType}
                  isManager={user.isManager}
                  className="justify-end"
                />
              }
            />
            <SettingsDetailRow
              label="Workspace"
              value={workspaceData?.workspace?.workspaceName ?? "—"}
            />
          </dl>
        </SettingsCard>

        <SettingsCard>
          <div className="flex flex-col gap-1 border-b border-separator px-[18px] py-4">
            <h2 className="text-body-m leading-[18px] font-semibold text-foreground">
              Current session
            </h2>
            <p className="text-label leading-[17px] text-muted-foreground">
              Signed in on this browser as{" "}
              <span className="break-all">{user.email}</span>.
            </p>
          </div>
          <SettingsCardFooter className="px-[18px]">
            {auth.isAuthenticated ? (
              <Button
                type="button"
                variant="destructive"
                onClick={signOut}
                className={cn(SETTINGS_FOOTER_BUTTON_CLASS, "gap-1.5")}
              >
                <Icon icon={Logout02Icon} size={14} strokeWidth={1.8} />
                Sign out
              </Button>
            ) : null}
          </SettingsCardFooter>
        </SettingsCard>
      </aside>
    </div>
  );
}

export default ProfileTab;
