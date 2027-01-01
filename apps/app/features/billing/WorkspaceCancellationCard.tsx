"use client";

import { useEffect, useState } from "react";
import { CalendarRemove01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import { Dialog } from "@uprevit/ui/components/ui/dialog";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import { useWorkspaceCancellationAction } from "@/hooks/billing/useWorkspaceCancellation";
import type { BillingAccountChargebee, WorkspaceCancellation } from "@/types/billing";
import { formatToLocalDateTime } from "@/utils/formatDateAndTimeLocal";
import {
  SETTINGS_BUTTON_CLASS,
  SETTINGS_FOOTER_BUTTON_CLASS,
  SettingsCard,
  SettingsCardFooter,
  SettingsCardHeader,
  SettingsDotChip,
} from "@/features/workspace/settings/SettingsPrimitives";

const EXPORT_NOTE =
  "For 45 days after the end date, a data export can be requested from contact@uprevit.com. All workspace data is deleted within 90 days of the end date.";

const KEEP_CUTOFF_MS = 60_000;

export function WorkspaceCancellationCard({
  cancellation,
  subscription,
  canManage,
  staffActionPath,
  className,
}: {
  cancellation: WorkspaceCancellation | null;
  subscription: BillingAccountChargebee | null;
  canManage: boolean;
  staffActionPath?: string;
  className?: string;
}) {
  const action = useWorkspaceCancellationAction(staffActionPath);
  const [confirming, setConfirming] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!cancellation) return;
    const timer = setInterval(() => setNow(Date.now()), 10_000);
    return () => clearInterval(timer);
  }, [cancellation]);

  const termEnd =
    subscription?.subscriptionStatus === "active" ? subscription.currentTermEnd : null;
  const canCancel = canManage && !cancellation && termEnd;
  if (!cancellation && !canCancel) return null;

  const timeLeft = cancellation ? new Date(cancellation.endsAt).getTime() - now : 0;
  const ended = cancellation !== null && timeLeft <= 0;
  const undoable = staffActionPath
    ? Boolean(cancellation?.requestedBy)
    : cancellation?.requestedBy === "workspace_admin";
  const beforeCutoff = timeLeft > KEEP_CUTOFF_MS;
  const canKeep = canManage && undoable && beforeCutoff;
  const changeNote = undoable
    ? !beforeCutoff
      ? " It can no longer be kept."
      : canManage || staffActionPath
        ? ""
        : " A workspace admin can still keep the subscription."
    : staffActionPath
      ? " This date was not set with Cancel subscription, so change it in Chargebee or in Edit freezes."
      : " Contact Uprevit support to change the end date.";

  return (
    <SettingsCard className={className}>
      <SettingsCardHeader
        title={
          <span className="flex items-center gap-2.5">
            <Icon
              icon={CalendarRemove01Icon}
              size={18}
              strokeWidth={1.8}
              className="text-destructive"
            />
            Cancel subscription
          </span>
        }
        aside={
          cancellation ? (
            <SettingsDotChip tone={ended ? "neutral" : "warning"}>
              {ended ? "Ended" : "Ending"}
            </SettingsDotChip>
          ) : undefined
        }
      />
      <p className="px-5 py-4 text-body-s leading-5 text-muted-foreground">
        {cancellation
          ? ended
            ? `Access stopped on ${formatToLocalDateTime(cancellation.endsAt)}. ${EXPORT_NOTE}`
            : `Access stops on ${formatToLocalDateTime(cancellation.endsAt)}. ${EXPORT_NOTE}${changeNote}`
          : "End the subscription after the current paid month. Everything keeps working until then, and you can change your mind before that day."}
      </p>
      {canCancel || canKeep ? (
        <SettingsCardFooter className="justify-end border-t border-separator">
          {canKeep ? (
            <Button
              className={SETTINGS_BUTTON_CLASS}
              disabled={action.isPending}
              onClick={() => action.mutate({ action: "keep" })}
            >
              {action.isPending ? "Saving…" : "Keep subscription"}
            </Button>
          ) : (
            <Button
              variant="destructive"
              className={SETTINGS_FOOTER_BUTTON_CLASS}
              onClick={() => setConfirming(true)}
            >
              Cancel subscription
            </Button>
          )}
        </SettingsCardFooter>
      ) : null}
      {confirming && canCancel ? (
        <Dialog open onOpenChange={(next) => !next && !action.isPending && setConfirming(false)}>
          <AppDialogContent
            title="Cancel subscription"
            variant="confirm-destructive"
            size="sm"
            confirmContent={{
              heading: `End the subscription on ${formatToLocalDateTime(termEnd)}?`,
              message: (
                <span className="flex flex-col gap-2">
                  <span>
                    That is the end of the paid month. Nothing changes until then, and the
                    subscription can be kept until one minute before it ends.
                  </span>
                  <span>
                    After that, nobody can open the workspace and it does not renew. Unpaid
                    invoices and this month&apos;s usage are still due.
                  </span>
                  <span>{EXPORT_NOTE}</span>
                </span>
              ),
              icon: CalendarRemove01Icon,
            }}
            primaryAction={{
              label: "Cancel subscription",
              loadingLabel: "Cancelling…",
              loading: action.isPending,
              variant: "destructive",
              onClick: () =>
                action.mutate(
                  { action: "cancel", endsAt: termEnd },
                  { onSuccess: () => setConfirming(false) },
                ),
            }}
            secondaryAction={{ label: "Go back", disabled: action.isPending }}
          />
        </Dialog>
      ) : null}
    </SettingsCard>
  );
}
