"use client";

import { useId, useMemo, useState } from "react";
import { Button } from "@uprevit/ui/components/ui/button";
import { Dialog, DialogTrigger } from "@uprevit/ui/components/ui/dialog";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import { FieldGroup } from "@uprevit/ui/components/ui/field";
import { Input } from "@uprevit/ui/components/ui/input";
import { Label } from "@uprevit/ui/components/ui/label";
import { Switch } from "@uprevit/ui/components/ui/switch";
import {
  Cancel01Icon,
  LockIcon,
  PropertyEditIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { SETTINGS_BUTTON_CLASS } from "@/features/workspace/settings/SettingsPrimitives";
import type { WorkspaceFreezes, WorkspaceFreezesInput } from "@/types/billing";
import { PlatformBillingConfirmDialog } from "@/features/platform-admin/PlatformBillingConfirmDialog";

type FreezeForm = {
  usageFreezeEnabled: boolean;
  accessFreezeEnabled: boolean;
  endedAt: string;
};

const toDateInput = (iso: string | null) => (iso ? iso.slice(0, 10) : "");

const toForm = (freezes: WorkspaceFreezes): FreezeForm => ({
  usageFreezeEnabled: freezes.usageFreeze.enabled,
  accessFreezeEnabled: freezes.accessFreeze.enabled,
  endedAt: toDateInput(freezes.endedAt),
});

function describeFreezeChanges(
  form: FreezeForm,
  freezes: WorkspaceFreezes,
): string[] {
  const changes: string[] = [];
  if (form.usageFreezeEnabled !== freezes.usageFreeze.enabled) {
    changes.push(
      `Usage freeze: ${freezes.usageFreeze.enabled ? "on" : "off"} → ${form.usageFreezeEnabled ? "on" : "off"}`,
    );
  }
  if (form.accessFreezeEnabled !== freezes.accessFreeze.enabled) {
    changes.push(
      `Access freeze: ${freezes.accessFreeze.enabled ? "on" : "off"} → ${form.accessFreezeEnabled ? "on" : "off"}`,
    );
  }
  if (form.endedAt !== toDateInput(freezes.endedAt)) {
    changes.push(
      `Contract ended on: ${toDateInput(freezes.endedAt) || "not set"} → ${form.endedAt || "not set"}`,
    );
  }
  return changes;
}

export function DialogEditPlatformWorkspaceFreezes({
  freezes,
  isPending,
  onSave,
}: {
  freezes: WorkspaceFreezes;
  isPending: boolean;
  onSave: (input: WorkspaceFreezesInput) => Promise<void>;
}) {
  const formId = useId();
  const [open, setOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [form, setForm] = useState<FreezeForm>(() => toForm(freezes));

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      setForm(toForm(freezes));
    }
    setOpen(nextOpen);
  };

  const hasChanges = useMemo(
    () => describeFreezeChanges(form, freezes).length > 0,
    [form, freezes],
  );

  const changeSummary = useMemo(
    () => (open ? describeFreezeChanges(form, freezes) : []),
    [open, form, freezes],
  );

  const handleSaveClick = () => {
    if (!hasChanges) return;
    setConfirmOpen(true);
  };

  const handleConfirmSave = async () => {
    const payload: WorkspaceFreezesInput = {};
    if (form.usageFreezeEnabled !== freezes.usageFreeze.enabled) {
      payload.usageFreezeEnabled = form.usageFreezeEnabled;
    }
    if (form.accessFreezeEnabled !== freezes.accessFreeze.enabled) {
      payload.accessFreezeEnabled = form.accessFreezeEnabled;
    }
    if (form.endedAt !== toDateInput(freezes.endedAt)) {
      payload.endedAt = form.endedAt || null;
    }
    try {
      await onSave(payload);
      setConfirmOpen(false);
      setOpen(false);
    } catch {
      setConfirmOpen(false);
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogTrigger asChild>
          <Button variant="outline" className={SETTINGS_BUTTON_CLASS}>
            <Icon icon={PropertyEditIcon} size={13} strokeWidth={1.8} />
            Edit freezes
          </Button>
        </DialogTrigger>

        <AppDialogContent
          title="Edit workspace freezes"
          description="Edit freeze settings and the contract end date for this workspace."
          subtitle="These controls take effect immediately. They work independently of the billing account."
          variant="form"
          size="lg"
          primaryAction={{
            label: "Save changes",
            loadingLabel: "Saving…",
            form: formId,
            type: "submit",
            loading: isPending,
            disabled: isPending || !hasChanges,
            icon: Tick02Icon,
          }}
          secondaryAction={{
            label: "Cancel",
            disabled: isPending,
            icon: Cancel01Icon,
          }}
        >
          <form
            id={formId}
            onSubmit={(event) => {
              event.preventDefault();
              handleSaveClick();
            }}
            noValidate
          >
            <FieldGroup className="gap-3 p-4">
              <div className="flex items-center justify-between gap-3 rounded-lg border border-border p-3">
                <div className="space-y-1">
                  <Label htmlFor="usage-freeze">Usage freeze</Label>
                  <p className="text-xs text-muted-foreground">
                    Blocks invites, exports, and uploads.
                  </p>
                </div>
                <Switch
                  id="usage-freeze"
                  checked={form.usageFreezeEnabled}
                  onCheckedChange={(usageFreezeEnabled) =>
                    setForm((current) => ({ ...current, usageFreezeEnabled }))
                  }
                />
              </div>

              <div className="flex items-center justify-between gap-3 rounded-lg border border-border p-3">
                <div className="space-y-1">
                  <Label htmlFor="access-freeze">Access freeze</Label>
                  <p className="text-xs text-muted-foreground">
                    Blocks workspace login and all usage actions.
                  </p>
                </div>
                <Switch
                  id="access-freeze"
                  checked={form.accessFreezeEnabled}
                  onCheckedChange={(accessFreezeEnabled) =>
                    setForm((current) => ({ ...current, accessFreezeEnabled }))
                  }
                />
              </div>

              <div className="flex items-center justify-between gap-3 rounded-lg border border-border p-3">
                <div className="space-y-1">
                  <Label htmlFor="ended-at">Contract ended on</Label>
                  <p className="text-xs text-muted-foreground">
                    Stops workspace access on this date (UTC). Export requests close after 45 days. Delete data within 90 days.
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <Input
                    id="ended-at"
                    type="date"
                    className="w-40"
                    value={form.endedAt}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, endedAt: event.target.value }))
                    }
                  />
                  {form.endedAt && (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => setForm((current) => ({ ...current, endedAt: "" }))}
                    >
                      Clear
                    </Button>
                  )}
                </div>
              </div>
            </FieldGroup>
          </form>
        </AppDialogContent>
      </Dialog>

      <PlatformBillingConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Apply workspace freeze changes?"
        icon={LockIcon}
        confirmLabel="Confirm save"
        isPending={isPending}
        onConfirm={handleConfirmSave}
        description={
          <div className="space-y-2">
            <p>These changes take effect immediately for the workspace:</p>
            <ul className="list-disc space-y-1 pl-4">
              {changeSummary.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        }
      />
    </>
  );
}
