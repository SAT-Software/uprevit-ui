"use client";

import { toast } from "sonner";
import { useEffect, useId, useMemo, useState, type UIEvent } from "react";
import { useForm } from "react-hook-form";
import { useAuth } from "react-oidc-context";
import { isAdminProfile } from "@/utils/isAdmin";
import { useFileUpload } from "@/hooks/general/use-file-upload";
import { Button } from "@uprevit/ui/components/ui/button";
import { Dialog, DialogTrigger } from "@uprevit/ui/components/ui/dialog";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { Field, FieldError, FieldGroup } from "@uprevit/ui/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "@uprevit/ui/components/ui/input-group";
import Image from "next/image";
import { useCreateDepartment } from "@/hooks/department/useCreateDepartment";
import type { FileMetadata } from "@/hooks/general/use-file-upload";
import { useUploadFilesToS3 } from "@/hooks/s3-storage/useUploadFilesToS3";
import { useGetUsersInfinite } from "@/hooks/user/useGetUsersInfinite";
import AddUsersDropdown from "@/features/workspace/AddUsersDropdown";
import { FormFieldLabel } from "@/components/common/FormFieldLabel";
import { Icon } from "@uprevit/ui/components/common/Icon";
import {
  Delete02Icon,
  NewOfficeIcon,
  PlusSignSquareIcon,
  UploadSquare01Icon,
} from "@hugeicons/core-free-icons";
import { useWorkspaceAccess } from "@/hooks/user/useWorkspaceAccess";
import { getNextImageSrc } from "@/utils/isNextImageSrc";

const DEPARTMENT_IMAGE_ACCEPT =
  "image/png,image/jpg,image/jpeg,image/gif,image/webp";
const DEPARTMENT_IMAGE_MAX_SIZE = 500 * 1024;
const DEPARTMENT_IMAGE_HELPER_TEXT = "PNG, JPG, WEBP under 500 KB";

interface User {
  _id: string;
  name: string;
  profileAvatar: string;
}

type FormValues = {
  department_name: string;
  manager?: string;
  department_description: string;
};

export default function CreateDepartmentDialog({
  trigger,
}: {
  trigger?: React.ReactNode;
} = {}) {
  const { canEdit } = useWorkspaceAccess();
  const id = useId();

  const [open, setOpen] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<User[]>([]);
  const [departmentImage, setDepartmentImage] = useState<
    File | FileMetadata | null
  >(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [userSearch, setUserSearch] = useState("");
  const [debouncedUserSearch, setDebouncedUserSearch] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedUserSearch(userSearch);
    }, 300);

    return () => window.clearTimeout(timer);
  }, [userSearch]);

  const {
    data: usersData,
    fetchNextPage: fetchNextUsersPage,
    hasNextPage: hasNextUsersPage,
    isFetching: isUsersFetching,
    isFetchingNextPage: isUsersFetchingNextPage,
    isPending: isUsersPending,
    isError: isUsersError,
  } = useGetUsersInfinite({
    enabled: open,
    search: debouncedUserSearch,
  });

  const { mutate: createDepartment, isPending } = useCreateDepartment();
  const { mutateAsync: uploadFileToS3 } = useUploadFilesToS3();
  const auth = useAuth();
  const userId = auth?.user?.profile?.userId;
  const workspaceId = auth?.user?.profile?.workspaceId;
  const isAdmin = isAdminProfile(auth.user?.profile);

  const users = useMemo(
    () => usersData?.pages.flatMap((page) => page.result?.users ?? []) ?? [],
    [usersData],
  );

  const handleUserListScroll = (event: UIEvent<HTMLDivElement>) => {
    const target = event.currentTarget;
    const nearBottom =
      target.scrollTop + target.clientHeight >= target.scrollHeight - 40;

    if (nearBottom && hasNextUsersPage && !isUsersFetching) {
      fetchNextUsersPage();
    }
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm<FormValues>({
    defaultValues: {
      department_name: "",
      manager: "",
      department_description: "",
    },
    mode: "onSubmit",
  });

  const descriptionLength = (watch("department_description") || "").length;

  const handleAddUser = (user: User) => {
    if (!selectedUsers.some((u) => u._id === user._id)) {
      setSelectedUsers([...selectedUsers, user]);
    }
  };

  const handleRemoveUser = (user: User) => {
    setSelectedUsers(selectedUsers.filter((u) => u._id !== user._id));
  };

  async function onSubmit(data: FormValues) {
    try {
      let imageKey = "";
      let imageSizeBytes: number | undefined;

      if (departmentImage instanceof File) {
        setUploadingImage(true);
        const uploadedImage = await uploadFileToS3({ file: departmentImage });
        imageKey = uploadedImage.key;
        imageSizeBytes = uploadedImage.size;
        setUploadingImage(false);
      }

      createDepartment(
        {
          department_name: data.department_name,
          department_description: data.department_description,
          manager: data.manager,
          users: selectedUsers.map((user) => user._id),
          image: imageKey,
          imageSizeBytes,
          admin_id: userId as string,
          workspace_id: workspaceId as string,
        },
        {
          onSuccess: () => {
            reset();
            setSelectedUsers([]);
            setUserSearch("");
            setDebouncedUserSearch("");
            setOpen(false);
          },
          onError: (error) => {
            console.error("Error creating department:", error);
          },
        },
      );
    } catch (error) {
      console.error("Error uploading department image:", error);
    } finally {
      setUploadingImage(false);
    }
  }

  if (!canEdit) return null;

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (nextOpen && !isAdmin) {
          toast.warning("Insufficient privileges, contact Admin");
          return;
        }
        setOpen(nextOpen);
      }}
    >
      <Tooltip>
        <TooltipTrigger asChild>
          <DialogTrigger asChild>
            {trigger ?? (
              <Button variant="default" size="sm">
                <Icon icon={PlusSignSquareIcon} size={16} strokeWidth={2} />
                Create Department
              </Button>
            )}
          </DialogTrigger>
        </TooltipTrigger>
        <TooltipContent>Create a new department</TooltipContent>
      </Tooltip>
      <AppDialogContent
        title="Create new department"
        variant="form"
        size="lg"
        primaryAction={{
          label: "Create department",
          loadingLabel: uploadingImage ? "Uploading…" : "Creating…",
          form: `mutate-department-form-${id}`,
          type: "submit",
          loading: uploadingImage || isPending,
          disabled: uploadingImage || isPending,
        }}
        secondaryAction={{
          label: "Cancel",
        }}
      >
        <form
          id={`mutate-department-form-${id}`}
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          <FieldGroup className="gap-4 p-5">
            <Field>
              <DepartmentImageUpload setDepartmentImage={setDepartmentImage} />
            </Field>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field data-invalid={!!errors.department_name}>
                <FormFieldLabel
                  htmlFor={`${id}-department-name`}
                  label="Department name"
                />
                <InputGroup size="md" className="bg-background">
                  <InputGroupInput
                    id={`${id}-department-name`}
                    placeholder="Enter department name"
                    type="text"
                    aria-invalid={errors.department_name ? "true" : "false"}
                    {...register("department_name", {
                      required: "Department name is required",
                    })}
                  />
                </InputGroup>
                <FieldError errors={[errors.department_name]} />
              </Field>

              <Field data-invalid={!!errors.manager}>
                <FormFieldLabel
                  htmlFor={`${id}-manager-name`}
                  label="Department manager"
                  optional
                />
                <InputGroup size="md" className="bg-background">
                  <InputGroupInput
                    id={`${id}-manager-name`}
                    placeholder="Enter manager's name"
                    type="text"
                    aria-invalid={errors.manager ? "true" : "false"}
                    {...register("manager")}
                  />
                </InputGroup>
              </Field>
            </div>

            <Field data-invalid={!!errors.department_description}>
              <FormFieldLabel
                htmlFor={`${id}-description`}
                label="Description"
              />
              <InputGroup size="md" className="bg-background">
                <InputGroupTextarea
                  id={`${id}-description`}
                  placeholder="Describe the department's purpose and responsibilities"
                  maxLength={220}
                  className="min-h-24 resize-none"
                  aria-invalid={
                    errors.department_description ? "true" : "false"
                  }
                  {...register("department_description", {
                    required: "Description is required",
                    maxLength: {
                      value: 220,
                      message: "Description must be at most 220 characters",
                    },
                  })}
                />
                <InputGroupAddon align="block-end">
                  <div className="flex w-full items-center justify-between gap-2">
                    {errors.department_description ? (
                      <FieldError errors={[errors.department_description]} />
                    ) : (
                      <span />
                    )}
                    <InputGroupText className="text-caption text-faint-foreground">
                      <span className="tabular-nums">
                        {220 - descriptionLength}
                      </span>{" "}
                      characters left
                    </InputGroupText>
                  </div>
                </InputGroupAddon>
              </InputGroup>
            </Field>

            <Field>
              <FormFieldLabel label="Members" optional />
              <div className="flex w-full items-center justify-between gap-3 rounded-lg border border-border bg-muted/20 px-3.5 py-2.5">
                <AddUsersDropdown
                  users={users.map((user) => ({
                    _id: user._id as string,
                    name: user.name,
                    profileAvatar: user.profileAvatar,
                  }))}
                  onAddUser={handleAddUser}
                  onRemoveUser={handleRemoveUser}
                  selectedUsers={selectedUsers}
                  userSearch={userSearch}
                  onUserSearchChange={setUserSearch}
                  onListScroll={handleUserListScroll}
                  isPending={isUsersPending}
                  isError={isUsersError}
                  isFetchingNextPage={isUsersFetchingNextPage}
                />
                <div className="flex flex-1 items-center justify-end">
                  {selectedUsers.length > 0 ? (
                    <div className="flex items-center gap-2">
                      <div className="flex items-center -space-x-2">
                        {selectedUsers.slice(0, 3).map((user) => {
                          const avatarSrc = getNextImageSrc(user.profileAvatar);
                          if (avatarSrc)
                            return (
                              <Image
                                key={user._id}
                                className="rounded-full ring-2 ring-card"
                                src={avatarSrc}
                                width={22}
                                height={22}
                                alt={user.name}
                              />
                            );
                          return (
                            <div
                              key={user._id}
                              className="flex size-[22px] items-center justify-center rounded-full border border-border bg-muted text-[10px] font-medium text-muted-foreground ring-2 ring-card"
                            >
                              {user.name.charAt(0).toUpperCase()}
                            </div>
                          );
                        })}
                      </div>
                      <p className="text-label font-medium text-muted-foreground tabular-nums">
                        {selectedUsers.length}{" "}
                        {selectedUsers.length === 1 ? "user" : "users"}
                      </p>
                    </div>
                  ) : (
                    <p className="text-label text-faint-foreground">
                      No members selected
                    </p>
                  )}
                </div>
              </div>
            </Field>
          </FieldGroup>
        </form>
      </AppDialogContent>
    </Dialog>
  );
}

function DepartmentImageUpload({
  setDepartmentImage,
}: {
  setDepartmentImage: (file: File | FileMetadata | null) => void;
}) {
  const uploadId = useId();

  const [
    { files, errors },
    { removeFile, openFileDialog, clearErrors, getInputProps },
  ] = useFileUpload({
    accept: DEPARTMENT_IMAGE_ACCEPT,
    maxSize: DEPARTMENT_IMAGE_MAX_SIZE,
  });

  const imageFile = files[0]?.file;

  const currentImage =
    files[0]?.preview ||
    (imageFile && !(imageFile instanceof File) ? imageFile.url : null);

  useEffect(() => {
    const file = files[0]?.file;
    if (file instanceof File) {
      setDepartmentImage(file);
      return;
    }

    setDepartmentImage(null);
  }, [files, setDepartmentImage]);

  useEffect(() => {
    if (errors.length === 0) return;

    toast.error(errors[0]);
    clearErrors();
  }, [errors, clearErrors]);

  const handleRemove = () => {
    if (files[0]?.id) {
      removeFile(files[0].id);
    }
  };

  return (
    <div className="flex items-center gap-3.5">
      <div className="relative size-12 shrink-0 overflow-hidden rounded-lg border border-border bg-muted/40">
        {currentImage ? (
          <Image
            className="size-full object-cover"
            src={currentImage}
            alt={
              files[0]?.preview
                ? "Preview of uploaded department image"
                : "Department image"
            }
            width={48}
            height={48}
          />
        ) : (
          <div className="flex size-full items-center justify-center text-icon">
            <Icon icon={NewOfficeIcon} size={20} strokeWidth={1.6} />
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <FormFieldLabel
          htmlFor={uploadId}
          label="Department image"
          optional
        />

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-7 gap-1.5 rounded-sm border-border bg-card px-2.5 text-label font-medium text-foreground hover:bg-surface-hover"
            onClick={openFileDialog}
          >
            <Icon icon={UploadSquare01Icon} size={13} strokeWidth={2} />
            {currentImage ? "Replace image" : "Upload image"}
          </Button>

          {currentImage ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 gap-1 rounded-sm bg-destructive-soft px-2.5 text-label font-medium text-destructive hover:bg-destructive-soft/80 hover:text-destructive"
              onClick={handleRemove}
            >
              <Icon icon={Delete02Icon} size={13} strokeWidth={2} />
              Remove
            </Button>
          ) : (
            <span className="text-caption text-faint-foreground">
              {DEPARTMENT_IMAGE_HELPER_TEXT}
            </span>
          )}
        </div>
      </div>

      <input
        {...getInputProps({ id: uploadId })}
        className="sr-only"
        aria-label="Upload department image"
      />
    </div>
  );
}
