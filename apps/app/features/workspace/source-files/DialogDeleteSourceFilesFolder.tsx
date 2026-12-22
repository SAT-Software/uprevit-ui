"use client";

import type { ReactNode } from "react";
import { useId, useState } from "react";

import { Button } from "@uprevit/ui/components/ui/button";
import { Dialog, DialogTrigger } from "@uprevit/ui/components/ui/dialog";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import { Field, FieldGroup } from "@uprevit/ui/components/ui/field";
import {
  InputGroup,
  InputGroupInput,
} from "@uprevit/ui/components/ui/input-group";
import { useDeleteSourceFilesFolder } from "@/hooks/source-files/useDeleteSourceFilesFolder";
import { FormFieldLabel } from "@/components/common/FormFieldLabel";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Delete02Icon } from "@hugeicons/core-free-icons";
import { useWorkspaceAccess } from "@/hooks/user/useWorkspaceAccess";

interface DialogDeleteSourceFilesFolderProps {
  id: string;
  folderName: string;
  redirectTo?: string | null;
  trigger?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export default function DialogDeleteSourceFilesFolder({
  id,
  folderName,
  redirectTo = "/source-files",
  trigger,
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
}: DialogDeleteSourceFilesFolderProps) {
  const { canEdit } = useWorkspaceAccess();
  const inputId = useId();
  const [value, setValue] = useState("");
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;
  const setOpen = (next: boolean) => {
    if (!isControlled) setUncontrolledOpen(next);
    controlledOnOpenChange?.(next);
  };

  const deleteFolder = useDeleteSourceFilesFolder({ redirectTo });
  const disabled = value !== folderName || deleteFolder.isPending;

  async function handleConfirm() {
    if (disabled) return;
    await deleteFolder.mutateAsync(id);
    setOpen(false);
    setValue("");
  }

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (!nextOpen) {
      setValue("");
    }
  }

  if (!canEdit) return null;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {!isControlled ? (
        <DialogTrigger asChild>
          {trigger ?? (
            <Button variant="destructive">
              <Icon icon={Delete02Icon} size={15} strokeWidth={1.8} />
              Delete folder
            </Button>
          )}
        </DialogTrigger>
      ) : null}
      <AppDialogContent
        title="Delete folder?"
        variant="confirm-destructive"
        size="sm"
        confirmContent={{
          heading: "Delete folder?",
          message: (
            <>
              Deleting <strong className="font-medium text-foreground">{folderName}</strong>{" "}
              removes the folder and everything in it. You can restore it from
              Recently deleted for 30 days. After that, it is permanently
              removed.
            </>
          ),
          icon: Delete02Icon,
        }}
        primaryAction={{
          label: "Delete folder",
          loadingLabel: "Deleting…",
          onClick: handleConfirm,
          loading: deleteFolder.isPending,
          disabled,
          variant: "destructive",
        }}
        secondaryAction={{
          label: "Cancel",
          disabled: deleteFolder.isPending,
        }}
      >
        <FieldGroup className="gap-3 px-5 pb-5">
          <Field>
            <FormFieldLabel
              htmlFor={inputId}
              label={`Type ${folderName} to confirm`}
            />
            <InputGroup size="md" className="bg-card">
              <InputGroupInput
                id={inputId}
                type="text"
                placeholder={folderName}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                autoComplete="off"
              />
            </InputGroup>
          </Field>
        </FieldGroup>
      </AppDialogContent>
    </Dialog>
  );
}
