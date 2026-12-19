"use client";

import { useCallback, useId, useState } from "react";
import { Dialog } from "@uprevit/ui/components/ui/dialog";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import { Field, FieldGroup } from "@uprevit/ui/components/ui/field";
import {
  InputGroup,
  InputGroupInput,
} from "@uprevit/ui/components/ui/input-group";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Checkbox } from "@uprevit/ui/components/ui/checkbox";
import { FormFieldLabel } from "@/components/common/FormFieldLabel";
import {
  Cancel01Icon,
  InformationCircleIcon,
  SaveIcon,
} from "@hugeicons/core-free-icons";

interface SaveQueryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (name: string, shared: boolean) => Promise<boolean>;
  isConditionsEmpty: boolean;
  placeholder?: string;
}

export function SaveQueryDialog({
  open,
  onOpenChange,
  onSave,
  isConditionsEmpty,
  placeholder = "e.g., OUS Products with CE Marking",
}: SaveQueryDialogProps) {
  const inputId = useId();
  const [name, setName] = useState("");
  const [shared, setShared] = useState(false);

  const [isSaving, setIsSaving] = useState(false);

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen && isSaving) return;
      if (!nextOpen) {
        setName("");
        setShared(false);
      }
      onOpenChange(nextOpen);
    },
    [isSaving, onOpenChange],
  );

  const handleSave = useCallback(async () => {
    if (!name.trim() || isSaving) return;

    setIsSaving(true);
    const saved = await onSave(name.trim(), shared);
    setIsSaving(false);
    if (!saved) return;
    setName("");
    setShared(false);
    onOpenChange(false);
  }, [name, shared, isSaving, onSave, onOpenChange]);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <AppDialogContent
        title="Save Query"
        description="Save your current query conditions for later use."
        variant="form"
        size="sm"
        primaryAction={{
          label: "Save Query",
          onClick: handleSave,
          disabled: !name.trim() || isConditionsEmpty,
          loading: isSaving,
          loadingLabel: "Saving…",
          icon: SaveIcon,
        }}
        secondaryAction={{
          label: "Cancel",
          icon: Cancel01Icon,
        }}
      >
        <FieldGroup className="gap-4 p-5">
          <div className="flex items-start gap-2 rounded-lg border border-separator bg-subtle p-3">
            <Icon
              icon={InformationCircleIcon}
              size={15}
              strokeWidth={1.8}
              className="mt-0.5 shrink-0 text-icon"
            />
            <p className="text-label leading-4 text-muted-foreground">
              Saved queries are stored in your workspace and are available on
              any device.
            </p>
          </div>

          <Field>
            <FormFieldLabel htmlFor={inputId} label="Query name" />
            <InputGroup size="md">
              <InputGroupInput
                id={inputId}
                placeholder={placeholder}
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSave()}
                autoFocus
              />
            </InputGroup>
          </Field>

          <label className="flex min-h-6 items-center gap-2 text-sm">
            <Checkbox
              checked={shared}
              onCheckedChange={(checked) => setShared(checked === true)}
            />
            Share with everyone in this workspace
          </label>
        </FieldGroup>
      </AppDialogContent>
    </Dialog>
  );
}
