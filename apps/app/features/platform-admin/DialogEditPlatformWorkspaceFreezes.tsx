"use client";

import { useId, useMemo, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "react-oidc-context";
import { fetchPlatformAdmin } from "@/hooks/platform-admin/fetchPlatformAdmin";
import { getErrorMessage } from "@/lib/api-error";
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

type ChargebeeDate = { endedAt: string | null; previousEndedAt: string | null; chargebeeSubscriptionId: string; unchanged: boolean };

type FreezeForm = {
  usageFreezeEnabled: boolean;
  accessFreezeEnabled: boolean;
  endedAt: string;
  chargebee?: ChargebeeDate;
};

const toDateInput = (iso: string | null) => (iso ? iso.slice(0, 10) : "");
const displayDate = (iso: string | null) => iso ? `${new Date(iso).toISOString().slice(0, 19).replace("T", " ")} UTC` : "No scheduled end";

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
  if (form.chargebee) {
    if (!form.chargebee.unchanged) changes.push(`Contract end: ${displayDate(form.chargebee.previousEndedAt)} → ${displayDate(form.chargebee.endedAt)}. Chargebee will manage future changes.`);
  } else if (form.endedAt !== toDateInput(freezes.endedAt)) {
    changes.push(
      `Contract ended on: ${toDateInput(freezes.endedAt) || "not set"} → ${form.endedAt || "not set"}`,
    );
  }
  return changes;
}

export function DialogEditPlatformWorkspaceFreezes({
  workspaceId,
  subscriptionId,
  freezes,
  isPending,
  onSave,
}: {
  workspaceId: string;
  subscriptionId?: string | null;
  freezes: WorkspaceFreezes;
  isPending: boolean;
  onSave: (input: WorkspaceFreezesInput) => Promise<void>;
}) {
  const formId = useId();
  const auth = useAuth();
  const [open, setOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [form, setForm] = useState<FreezeForm>(() => toForm(freezes));
  const preview = useMutation({
    mutationFn: () => fetchPlatformAdmin<ChargebeeDate>(`/api/platform-admin/workspaces/${workspaceId}/freezes`, {
      auth, method: "POST", body: { previewChargebee: true, chargebeeSubscriptionId: subscriptionId },
    }),
    onMutate: () => setForm((current) => ({ ...current, chargebee: undefined, endedAt: toDateInput(freezes.endedAt) })),
    onSuccess: (chargebee) => setForm((current) => ({ ...current, chargebee, endedAt: toDateInput(chargebee.endedAt) })),
  });
  const needsPreview = Boolean(subscriptionId && freezes.endedAt && !form.endedAt && !form.chargebee);

  const handleOpenChange = (nextOpen: boolean) => {
    if (preview.isPending || isPending) return;
    if (nextOpen) {
      preview.reset();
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
    if (!hasChanges || preview.isPending || needsPreview) return;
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
    if (form.chargebee) {
      if (!form.chargebee.unchanged) {
        const { endedAt, previousEndedAt, chargebeeSubscriptionId } = form.chargebee;
        Object.assign(payload, { endedAt, previousEndedAt, chargebeeSubscriptionId });
      }
    } else if (form.endedAt !== toDateInput(freezes.endedAt)) {
      payload.endedAt = form.endedAt || null;
    }
    try {
      await onSave(payload);
      setConfirmOpen(false);
      setOpen(false);
    } catch {
      if (form.chargebee) setForm((current) => ({ ...current, chargebee: undefined, endedAt: toDateInput(freezes.endedAt) }));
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
          subtitle="Freezes take effect immediately. Changing access here does not cancel a subscription."
          variant="form"
          size="lg"
          primaryAction={{
            label: "Save changes",
            loadingLabel: "Saving…",
            form: formId,
            type: "submit",
            loading: isPending,
            disabled: isPending || preview.isPending || needsPreview || !hasChanges,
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

              <div className="flex flex-col gap-3 rounded-lg border border-border p-3">
                <div className="space-y-1">
                  <Label htmlFor="ended-at">Contract end date</Label>
                  <p className="text-xs text-muted-foreground">
                    Stops workspace access on this date (UTC). Export requests close after 45 days. Delete data within 90 days.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Input
                    id="ended-at"
                    type="date"
                    className="w-40"
                    disabled={preview.isPending}
                    value={form.endedAt}
                    onChange={(event) => {
                      preview.reset();
                      setForm((current) => ({ ...current, chargebee: undefined, endedAt: event.target.value }));
                    }}
                  />
                  {subscriptionId ? (
                    <Button type="button" size="sm" variant="outline" disabled={preview.isPending}
                      onClick={() => preview.mutate()}>
                      {preview.isPending ? "Checking Chargebee…" : "Use Chargebee date"}
                    </Button>
                  ) : form.endedAt && (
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
                {form.chargebee && <p role="status" className="text-body-s">Chargebee: {displayDate(form.chargebee.endedAt)}{form.chargebee.unchanged && " (already in use)"}</p>}
                {needsPreview && <p className="text-body-s">Use Chargebee date to remove the manual override.</p>}
                {preview.isError && <p role="alert" className="text-body-s text-destructive-strong">
                  {getErrorMessage(preview.error, "Could not verify the Chargebee date. Try again.")}
                </p>}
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
