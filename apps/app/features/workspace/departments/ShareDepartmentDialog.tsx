"use client";

import { useState, useMemo } from "react";

import { Dialog, DialogTrigger } from "@uprevit/ui/components/ui/dialog";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import { Button } from "@uprevit/ui/components/ui/button";
import { Field, FieldGroup } from "@uprevit/ui/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@uprevit/ui/components/ui/input-group";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { Icon } from "@uprevit/ui/components/common/Icon";
import {
  Copy01Icon,
  Link01Icon,
  Share08Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { FormFieldLabel } from "@/components/common/FormFieldLabel";

export default function ShareDepartmentDialog({
  department,
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
  trigger,
  hideTrigger = false,
}: {
  department?: { _id: string; department_name?: string };
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactNode;
  hideTrigger?: boolean;
  children?: React.ReactNode;
}) {
  const [copied, setCopied] = useState(false);
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;
  const setOpen = (nextOpen: boolean) => {
    if (!isControlled) setUncontrolledOpen(nextOpen);
    controlledOnOpenChange?.(nextOpen);
  };

  const departmentLink = useMemo(() => {
    if (typeof window === "undefined") {
      return "/departments/sample-id";
    }
    return department?._id
      ? `${window.location.origin}/departments/${department._id}`
      : "/departments/sample-id";
  }, [department?._id]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(departmentLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy link:", err);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {!hideTrigger && (
        <Tooltip>
          <DialogTrigger asChild>
            <TooltipTrigger asChild>
              {trigger ?? (
                <Button variant="outline" size="sm">
                  <Icon
                    className="transition-colors duration-150 ease-out"
                    icon={Share08Icon}
                    size={16}
                    strokeWidth={2}
                  />
                  Share
                </Button>
              )}
            </TooltipTrigger>
          </DialogTrigger>
          <TooltipContent>
            Share department with any user of this workspace. Copy link and send.
          </TooltipContent>
        </Tooltip>
      )}
      <AppDialogContent
        title="Share department"
        subtitle="Copy the link below and send it to workspace members."
        variant="inform"
        size="md"
        secondaryAction={{
          label: "Close",
        }}
      >
        <FieldGroup className="gap-4 p-5">
          <Field>
            <FormFieldLabel
              htmlFor="department-link"
              label="Department link"
            />
            <div className="flex items-center gap-2">
              <InputGroup size="md" className="bg-background">
                <InputGroupAddon>
                  <Icon icon={Link01Icon} size={15} strokeWidth={2} className="text-icon" />
                </InputGroupAddon>
                <InputGroupInput
                  id="department-link"
                  value={departmentLink}
                  readOnly
                  className="text-body-s text-muted-foreground"
                />
              </InputGroup>
              <Button
                type="button"
                size="sm"
                onClick={handleCopyLink}
                className="h-9 shrink-0 gap-1.5 rounded-md border border-primary-700 px-3.5 text-body-s font-medium shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_1px_2px_rgb(106_18_220/0.25)] hover:bg-primary-hover"
              >
                <Icon
                  icon={copied ? Tick02Icon : Copy01Icon}
                  size={14}
                  strokeWidth={2}
                />
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>
          </Field>

          {department?.department_name ? (
            <div className="rounded-lg border border-separator bg-muted/50 px-3.5 py-2.5">
              <h4 className="text-body-s font-medium text-foreground">
                {department.department_name}
              </h4>
              <p className="mt-0.5 text-label text-muted-foreground">
                Department ID: {department._id}
              </p>
            </div>
          ) : null}
        </FieldGroup>
      </AppDialogContent>
    </Dialog>
  );
}
