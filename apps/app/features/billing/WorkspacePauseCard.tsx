"use client";

import { useState } from "react";
import { PauseIcon, PlayIcon } from "@hugeicons/core-free-icons";
import { Button } from "@uprevit/ui/components/ui/button";
import { Dialog } from "@uprevit/ui/components/ui/dialog";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { useWorkspacePauseAction } from "@/hooks/billing/useWorkspacePause";
import { formatBillingMoney } from "@/utils/billingFormat";
import { formatToLocalDate } from "@/utils/formatDateAndTimeLocal";
import type { WorkspacePause, WorkspaceResumePreview } from "@/types/billing";
import {
  SETTINGS_BUTTON_CLASS,
  SettingsCard,
  SettingsCardFooter,
  SettingsCardHeader,
  SettingsDetailRow,
  SettingsDotChip,
} from "@/features/workspace/settings/SettingsPrimitives";

const PAUSED_CHARGES =
  "While paused you pay only the platform fee, single sign-on if your workspace uses it, and stored files. Seats are not charged.";

function DialogConfirmWorkspacePause({
  onConfirm,
  onOpenChange,
  isPending,
}: {
  onConfirm: () => void;
  onOpenChange: (open: boolean) => void;
  isPending: boolean;
}) {
  return (
    <Dialog open onOpenChange={(next) => !isPending && onOpenChange(next)}>
      <AppDialogContent
        title="Pause workspace"
        variant="confirm-warning"
        size="sm"
        confirmContent={{
          heading: "Pause at the end of this billing month?",
          message: `Everyone keeps working until then. Once the pause starts, everyone can still view the workspace, but nobody can make changes, upload, download, invite or export until an admin resumes it. ${PAUSED_CHARGES}`,
          icon: PauseIcon,
        }}
        primaryAction={{ label: "Schedule pause", loadingLabel: "Scheduling…", loading: isPending, onClick: onConfirm }}
        secondaryAction={{ label: "Cancel", disabled: isPending }}
      />
    </Dialog>
  );
}

function DialogResumeWorkspace({
  preview,
  error,
  onConfirm,
  onOpenChange,
  isPending,
}: {
  preview?: WorkspaceResumePreview;
  error: string | null;
  onConfirm: () => void;
  onOpenChange: (open: boolean) => void;
  isPending: boolean;
}) {
  return (
    <Dialog open onOpenChange={(next) => !isPending && onOpenChange(next)}>
      <AppDialogContent
        title="Resume workspace"
        description="Your new billing month starts today. Unused platform and single sign-on charges from the paused month are credited."
        size="sm"
        primaryAction={{
          label: "Resume now",
          loadingLabel: "Resuming…",
          icon: PlayIcon,
          loading: isPending,
          disabled: !preview,
          onClick: onConfirm,
        }}
        secondaryAction={{ label: "Cancel", disabled: isPending }}
      >
        <dl className="flex flex-col gap-3 p-5">
          {error ? (
            <p role="alert" className="text-body-s text-destructive-strong">{error}</p>
          ) : !preview ? (
            <p className="text-body-s text-muted-foreground">Calculating the amount…</p>
          ) : (
            <>
              <SettingsDetailRow label="Full seats" value={preview.seats.full.toLocaleString()} />
              <SettingsDetailRow label="Approver seats" value={preview.seats.approver.toLocaleString()} />
              {preview.amountDue === null || preview.credits === null ? (
                <p className="text-label text-muted-foreground">
                  The amount appears on your next invoice once last month&apos;s invoice is finalized.
                </p>
              ) : (
                <>
                  <SettingsDetailRow label="Credits" value={formatBillingMoney(preview.credits, preview.currencyCode)} />
                  <SettingsDetailRow label="Estimated first invoice" value={formatBillingMoney(preview.amountDue, preview.currencyCode)} />
                  <p className="text-label text-muted-foreground">
                    Stored files used while paused are added to this invoice.
                  </p>
                </>
              )}
              {preview.discountsForSupport > 0 ? (
                <p className="text-label text-muted-foreground">
                  Some discounts can’t be reapplied automatically. Contact Uprevit support to review them.
                </p>
              ) : null}
              <SettingsDetailRow
                label="Next billing"
                value={preview.nextBillingAt ? formatToLocalDate(preview.nextBillingAt) : "—"}
              />
            </>
          )}
        </dl>
      </AppDialogContent>
    </Dialog>
  );
}

export function WorkspacePauseCard({
  pause,
  canManage,
  actionPath,
  endsAt,
  className,
}: {
  pause: WorkspacePause | null;
  endsAt?: string | null;
  canManage: boolean;
  actionPath?: string;
  className?: string;
}) {
  const action = useWorkspacePauseAction(actionPath);
  const [dialog, setDialog] = useState<"pause" | "resume" | null>(null);
  const [preview, setPreview] = useState<WorkspaceResumePreview>();
  const [previewError, setPreviewError] = useState<string | null>(null);

  const openResume = () => {
    setPreview(undefined);
    setPreviewError(null);
    setDialog("resume");
    action.mutate({ action: "preview" }, {
      onSuccess: (data) => {
        if (data.preview) setPreview(data.preview);
        else setPreviewError("Could not calculate the amount. Close this dialog and try again.");
      },
      onError: (error) => setPreviewError(error instanceof Error ? error.message : "Could not calculate the amount"),
    });
  };

  const status = pause?.status ?? null;
  if (endsAt && !status) return null;
  const confirming = status === "scheduled" && pause?.pendingConfirmation;
  const description =
    status === "scheduled"
      ? `The pause starts on ${formatToLocalDate(pause!.startsAt)}. Everything works until then, and you can cancel it.`
      : status === "paused"
        ? `Paused since ${formatToLocalDate(pause!.startsAt)}. Resume any day; the billing month restarts on that day.`
        : status === "resuming"
          ? "Resuming the workspace. This can take a few minutes."
          : `Pause the workspace at the end of the billing month when you don't need it. ${PAUSED_CHARGES}`;

  return (
    <SettingsCard className={className}>
      <SettingsCardHeader
        title="Pause workspace"
        aside={
          status ? (
            <SettingsDotChip tone={status === "scheduled" ? "warning" : "neutral"}>
              {confirming ? "Confirming" : status === "scheduled" ? "Scheduled" : status === "paused" ? "Paused" : "Resuming"}
            </SettingsDotChip>
          ) : undefined
        }
      />
      <p className="px-5 py-4 text-body-s leading-5 text-muted-foreground">
        {endsAt && status !== "resuming"
          ? `Workspace access ends on ${formatToLocalDate(endsAt)}. ${
              status === "scheduled"
                ? "The scheduled pause starts only if the subscription is kept."
                : "The workspace stays paused until then, and can be resumed only if the subscription is kept."
            }`
          : confirming ? "Billing hasn’t confirmed the pause yet. Check again in a few minutes." : description}
      </p>
      {status && status !== "resuming" ? (
        <p className="px-5 pb-4 text-body-s leading-5 text-muted-foreground">{PAUSED_CHARGES}</p>
      ) : null}
      {canManage && status !== "resuming" && !endsAt ? (
        <SettingsCardFooter className="justify-end border-t border-separator">
          {status === null ? (
            <Button variant="outline" className={SETTINGS_BUTTON_CLASS} onClick={() => setDialog("pause")}>
              <Icon icon={PauseIcon} size={14} strokeWidth={1.8} />
              Pause workspace
            </Button>
          ) : status === "scheduled" ? (
            <Button
              variant="outline"
              className={SETTINGS_BUTTON_CLASS}
              disabled={action.isPending}
              onClick={() => action.mutate({ action: "cancel" })}
            >
              {action.isPending ? "Cancelling…" : "Cancel pause"}
            </Button>
          ) : (
            <Button className={SETTINGS_BUTTON_CLASS} onClick={openResume}>
              <Icon icon={PlayIcon} size={13} strokeWidth={1.8} />
              Resume workspace
            </Button>
          )}
        </SettingsCardFooter>
      ) : null}
      {dialog === "pause" ? (
        <DialogConfirmWorkspacePause
          isPending={action.isPending}
          onOpenChange={(open) => !open && setDialog(null)}
          onConfirm={() => action.mutate({ action: "request" }, { onSuccess: () => setDialog(null) })}
        />
      ) : null}
      {dialog === "resume" ? (
        <DialogResumeWorkspace
          preview={preview}
          error={previewError}
          isPending={action.isPending && Boolean(preview)}
          onOpenChange={(open) => !open && setDialog(null)}
          onConfirm={() =>
            preview &&
            action.mutate({ action: "resume", quote: preview.quote }, {
              onSuccess: () => setDialog(null),
              onError: (error) => {
                setPreview(undefined);
                setPreviewError(error.message);
              },
            })
          }
        />
      ) : null}
    </SettingsCard>
  );
}
