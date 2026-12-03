"use client";

import { toast } from "sonner";
import { useAuth } from "react-oidc-context";
import { isAdminProfile } from "@/utils/isAdmin";
import { useId, useMemo, useState } from "react";
import Link from "next/link";

import { Button, buttonVariants } from "@uprevit/ui/components/ui/button";
import { Dialog, DialogTrigger } from "@uprevit/ui/components/ui/dialog";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { Field, FieldGroup } from "@uprevit/ui/components/ui/field";
import {
  InputGroup,
  InputGroupInput,
} from "@uprevit/ui/components/ui/input-group";
import { useArchiveDepartment } from "@/hooks/department/useArchiveDepartment";
import { useArchiveProject } from "@/hooks/project/useArchiveProject";
import { cn } from "@uprevit/ui/lib/utils";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { ArchiveIcon } from "@hugeicons/core-free-icons";
import { FormFieldLabel } from "@/components/common/FormFieldLabel";

export type ArchiveEntityType = "project" | "department";

export interface DialogArchiveEntityProps {
  id: string;
  entityName: string;
  entityType: ArchiveEntityType;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactNode;
  hideTrigger?: boolean;
  linkedSummary?: string;
}

export default function DialogArchiveEntity({
  id,
  entityName,
  entityType,
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
  trigger,
  hideTrigger = false,
  linkedSummary,
}: DialogArchiveEntityProps) {
  const inputId = useId();
  const [value, setValue] = useState("");
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;

  const auth = useAuth();
  const isAdmin = isAdminProfile(auth.user?.profile);

  const departmentArchive = useArchiveDepartment();
  const projectArchive = useArchiveProject();

  const { mutateAsync, isPending } = useMemo(() => {
    switch (entityType) {
      case "department":
        return departmentArchive;
      case "project":
        return projectArchive;
      default:
        throw new Error(`Invalid entity type: ${entityType}`);
    }
  }, [entityType, departmentArchive, projectArchive]);

  const disabled = value.trim() !== entityName.trim() || isPending;

  function setOpenState(nextOpen: boolean) {
    if (!isControlled) {
      setUncontrolledOpen(nextOpen);
    }
    controlledOnOpenChange?.(nextOpen);
  }

  async function handleConfirm() {
    if (!isAdmin) {
      toast.warning("Insufficient privileges, contact Admin");
      return;
    }
    if (disabled) return;
    await mutateAsync(id);
    setOpenState(false);
    setValue("");
  }

  function handleOpenChange(nextOpen: boolean) {
    setOpenState(nextOpen);
    if (!nextOpen) {
      setValue("");
    }
  }

  const archiveLabel =
    entityType === "department" ? "Archive department" : "Archive project";

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {!hideTrigger && (
        <Tooltip>
          <TooltipTrigger asChild>
            <DialogTrigger asChild>
              {trigger ?? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    if (!isAdmin) {
                      e.preventDefault();
                      e.stopPropagation();
                      toast.warning("Insufficient privileges, contact Admin");
                      return;
                    }
                  }}
                >
                  <Icon
                    className="transition-colors duration-150 ease-out"
                    icon={ArchiveIcon}
                    size={16}
                    strokeWidth={2}
                  />
                  Archive
                </Button>
              )}
            </DialogTrigger>
          </TooltipTrigger>
          <TooltipContent>
            <div>
              Archive the {entityType}. This action is reversible and you can
              restore the {entityType} from{" "}
              <Link
                href="/archive"
                className={cn(
                  buttonVariants({ variant: "link" }),
                  "text-xs -mx-1",
                )}
              >
                Archive
              </Link>{" "}
              page.
            </div>
          </TooltipContent>
        </Tooltip>
      )}
      <AppDialogContent
        title={archiveLabel}
        variant="confirm-destructive"
        size="sm"
        primaryAction={{
          label: archiveLabel,
          loadingLabel: "Archiving…",
          onClick: handleConfirm,
          loading: isPending,
          disabled,
          variant: "destructive",
        }}
        secondaryAction={{
          label: "Cancel",
          disabled: isPending,
        }}
      >
        <FieldGroup className="gap-4 p-5">
          <div className="flex items-start gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-destructive-soft text-destructive">
              <Icon icon={ArchiveIcon} size={18} strokeWidth={1.8} />
            </div>
            <div className="min-w-0 space-y-1">
              <p className="text-body-m font-medium text-foreground">
                Archive {entityName}?
              </p>
              <p className="text-body-s leading-relaxed text-muted-foreground">
                Archiving {entityName} moves the {entityType}
                {linkedSummary ? ` and its ${linkedSummary}` : " and its linked records"} to{" "}
                <Link
                  href="/archive"
                  className="font-medium text-foreground underline underline-offset-2 hover:text-foreground/80"
                >
                  Archive
                </Link>
                . Admins can restore it anytime.
              </p>
            </div>
          </div>

          <Field>
            <FormFieldLabel
              htmlFor={inputId}
              label={`Type ${entityName} to confirm`}
            />
            <InputGroup size="md" className="bg-background">
              <InputGroupInput
                id={inputId}
                type="text"
                placeholder={entityName}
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
