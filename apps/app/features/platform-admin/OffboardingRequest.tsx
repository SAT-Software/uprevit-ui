import { useId, useState } from "react";
import {
  Analytics01Icon,
  ArrowDown01Icon,
  CloudIcon,
  Database01Icon,
  Delete02Icon,
  LockKeyIcon,
  NewOfficeIcon,
  ShieldCheckIcon,
  UserRemove01Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import { Checkbox } from "@uprevit/ui/components/ui/checkbox";
import { Input } from "@uprevit/ui/components/ui/input";
import { Label } from "@uprevit/ui/components/ui/label";
import { SettingsCard, SettingsDotChip } from "@/features/workspace/settings/SettingsPrimitives";

export type DeletionRequest = {
  id: string;
  kind: "member" | "workspace";
  status: "preparing" | "review" | "queued" | "failed";
  member?: { name: string; email: string };
  started: boolean;
  error?: string;
  approvals: number;
  alreadyApproved: boolean;
  finalApprovalFrom?: string;
  preview?: { digest: string; counts: Record<string, number> };
};

type Props = {
  request: DeletionRequest;
  workspaceName: string;
  pending: boolean;
  blocked: boolean;
  locked: boolean;
  send: (body: Record<string, unknown>) => void;
};

function Inventory({ counts }: { counts: Record<string, number> }) {
  const { Cognito, PostHog, ...stores } = counts;
  const entries = Object.entries(stores);
  const groups = [
    { label: "Workspace records", icon: Database01Icon, rows: entries.filter(([key]) => !key.startsWith("S3:")) },
    { label: "File versions", icon: CloudIcon, rows: entries.filter(([key]) => key.startsWith("S3:")) },
  ];

  return (
    <div className="divide-y divide-separator text-body-s">
      {groups.map(({ label, icon, rows }) => (
        <details key={label} className="group">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2.5 rounded-md hover:text-fg-secondary focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
            <Icon icon={icon} className="text-fg-secondary" aria-hidden />
            {label}
            <Icon icon={ArrowDown01Icon} size={14} className="text-fg-secondary group-open:rotate-180" aria-hidden />
            <span className="ml-auto font-semibold tabular-nums">
              <span className="sr-only">: </span>
              {rows.reduce((sum, [, value]) => sum + value, 0).toLocaleString()}
            </span>
          </summary>
          <dl className="mb-3 grid gap-2 rounded-lg bg-muted px-3 py-3 text-label">
            {rows.map(([key, count]) => (
              <div key={key} className="flex justify-between gap-3">
                <dt className="wrap-anywhere text-fg-secondary">{key.replace(/^S3: /, "")}</dt>
                <dd className="tabular-nums">{count.toLocaleString()}</dd>
              </div>
            ))}
          </dl>
        </details>
      ))}
      <dl className="divide-y divide-separator">
        {[
          { label: "Cognito logins", icon: LockKeyIcon, value: Cognito },
          { label: "PostHog profiles", icon: Analytics01Icon, value: PostHog },
        ].map(({ label, icon, value }) => (
          <div className="flex min-h-11 items-center justify-between gap-2" key={label}>
            <dt className="flex items-center gap-2.5">
              <Icon icon={icon} className="text-fg-secondary" aria-hidden />
              {label}
            </dt>
            <dd className="font-semibold tabular-nums">{value.toLocaleString()}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Approval({ request, workspaceName, pending, send }: Props) {
  const [value, setValue] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [touched, setTouched] = useState(false);
  const id = useId();
  const member = request.kind === "member";
  const final = member || request.approvals === 1;
  const matches = member ? !value || /^[a-zA-Z0-9_-]{3,80}$/.test(value) : value === workspaceName;
  const invalid = touched && !matches;

  return (
    <div className="flex min-w-0 flex-col gap-4 border-t border-separator bg-subtle p-5 @2xl:col-span-4 @2xl:border-t-0 @2xl:border-l @2xl:p-6">
      <div className="space-y-1">
        <h3 className="flex items-center gap-2 text-body-m font-semibold">
          <Icon icon={ShieldCheckIcon} size={18} aria-hidden />
          {final ? "Final approval" : "First approval"}
        </h3>
        <p className="text-body-s text-fg-secondary">
          {member ? "Approval permanently deletes this account. Keep the name in historical records only if a documented obligation requires it."
            : final ? "Your final approval starts permanent deletion."
              : "Give the final approval after 24 hours to start deletion. Another platform admin can give it sooner."}
        </p>
      </div>
      <div className="grid min-w-0 gap-2">
        <Label htmlFor={id} className="block text-body-s wrap-anywhere">
          {member ? "Name retention case ID (optional)" : <>Type <strong>{workspaceName}</strong> to confirm</>}
        </Label>
        <Input
          id={id}
          autoComplete="off"
          value={value}
          aria-invalid={invalid}
          aria-describedby={invalid ? `${id}-error` : undefined}
          onBlur={() => setTouched(true)}
          onChange={(event) => setValue(event.target.value)}
          className="h-10 focus-visible:ring-ring"
        />
        {invalid && (
          <p id={`${id}-error`} role="alert" className="text-label text-destructive-strong">
            {member ? "Use 3–80 letters, numbers, hyphens or underscores." : "Enter the workspace name exactly as shown, including capitalization."}
          </p>
        )}
      </div>
      <div className="flex items-start gap-2.5">
        <Checkbox id={`${id}-confirm`} className="mt-0.5 border-ring focus-visible:ring-ring dark:border-ring" checked={confirmed}
          onCheckedChange={(checked) => setConfirmed(checked === true)} />
        <Label htmlFor={`${id}-confirm`} className="cursor-pointer text-body-s leading-normal font-normal">
          {member ? "I verified the member’s identity and what must be retained."
            : "I verified the contract date, export delivery and any early deletion request."}
        </Label>
      </div>
      <Button
        size="lg"
        className="mt-auto h-auto min-h-10 w-full min-w-0 px-3 py-2 text-body-s whitespace-normal disabled:border disabled:bg-surface-sunken disabled:text-fg-secondary disabled:opacity-100 disabled:[&_svg]:text-fg-secondary"
        variant={final ? "destructive" : "invert"}
        disabled={pending || !matches || !confirmed}
        onClick={() => send({
          action: "approve", id: request.id, digest: request.preview?.digest, approvals: request.approvals, confirmed,
          ...(member ? { retentionReference: value } : { workspaceName: value }),
        })}
      >
        <Icon icon={final ? Delete02Icon : ShieldCheckIcon} aria-hidden />
        {member ? "Delete personal data" : final ? "Delete workspace data" : "Give first approval"}
      </Button>
    </div>
  );
}

export function OffboardingRequest(props: Props) {
  const { request, workspaceName, blocked, locked, pending, send } = props;
  const [cancelling, setCancelling] = useState(false);
  const member = request.kind === "member";
  const review = request.status === "review";
  const failed = request.status === "failed";
  const waitUntil = request.finalApprovalFrom && new Date(request.finalApprovalFrom);
  const canApprove = review && request.preview && !cancelling && !waitUntil &&
    !blocked && !locked && (!member || request.member);
  const act = (action: string) => send({ action, id: request.id });

  return (
    <SettingsCard className="@container">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-separator px-5 py-4 @2xl:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border bg-subtle">
            <Icon icon={member ? UserRemove01Icon : NewOfficeIcon} size={21} strokeWidth={1.7} aria-hidden />
          </span>
          <div className="min-w-0 wrap-anywhere">
            <h2 className="text-body-l font-semibold">
              {member ? request.member?.name ?? "Membership changed" : workspaceName}
            </h2>
            <p className="text-body-s text-fg-secondary">
              {member ? request.member?.email ?? "Check the original request before proceeding." : "Workspace deletion"}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <SettingsDotChip tone={failed ? "destructive" : review ? "warning" : "neutral"} className="normal-case">
            {failed ? "Needs attention" : review ? member ? "Awaiting review" : `${request.approvals} of 2 approvals` :
              request.status === "preparing" ? "Preparing preview" : "Deletion scheduled"}
          </SettingsDotChip>
          {!request.started && !cancelling && (review || failed) && (
            <Button variant="ghost" className="h-8 text-label text-fg-secondary" disabled={pending}
              onClick={() => setCancelling(true)}>Cancel request</Button>
          )}
        </div>
      </div>
      {cancelling ? (
        <div className="flex flex-wrap items-center gap-3 p-5">
          <p className="mr-auto text-body-s" role="status">Cancel this request and discard its approvals? No data will be deleted.</p>
          <Button variant="outline" disabled={pending} onClick={() => setCancelling(false)}>Keep request</Button>
          <Button variant="destructive" disabled={pending} onClick={() => act("cancel")}>Confirm cancellation</Button>
        </div>
      ) : review && request.preview ? (
        <div className={canApprove ? "grid @2xl:grid-cols-9" : undefined}>
          <div className="min-w-0 space-y-3 p-5 @2xl:col-span-5 @2xl:p-6">
            <h3 className="text-body-m font-semibold">Deletion preview</h3>
            <Inventory counts={request.preview.counts} />
            <p className="text-body-s text-fg-secondary">
              {member ? "Copied email addresses will be removed. Historical names are redacted unless a case ID is provided."
                : "Required billing records and a receipt of deletion will be kept."}
            </p>
            {waitUntil && <p role="status" className="text-body-s font-medium">You gave the first approval. Final approval opens {waitUntil.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}.</p>}
            {locked && <p role="status" className="text-body-s">Wait for the current deletion to finish before approving.</p>}
          </div>
          {canApprove && <Approval {...props} />}
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 p-5 text-body-s">
          <p role={failed ? "alert" : "status"} className="min-w-0 wrap-anywhere">
            {request.error ?? (failed ? "Deletion failed. Review the request before retrying." : review ? "Preview unavailable."
              : request.status === "preparing" ? "Counting records and files…" : "Waiting for deletion to finish and be verified.")}
          </p>
          {failed && (!member || request.member) && (
            <Button variant="outline" size="default" disabled={pending || blocked} onClick={() => act("retry")}>
              {request.started ? "Resume deletion" : "Refresh preview"}
            </Button>
          )}
        </div>
      )}
    </SettingsCard>
  );
}
