"use client";

import { useId, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "react-oidc-context";
import { toast } from "sonner";
import {
  Alert01Icon, CalendarCheckIcon, CalendarClockIcon, FileExportIcon,
  InboxCheckIcon, Refresh01Icon, Settings02Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import { Button } from "@uprevit/ui/components/ui/button";
import { Dialog, DialogTrigger } from "@uprevit/ui/components/ui/dialog";
import { Input } from "@uprevit/ui/components/ui/input";
import { Label } from "@uprevit/ui/components/ui/label";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import { Switch } from "@uprevit/ui/components/ui/switch";
import { SettingsCard, SettingsDotChip } from "@/features/workspace/settings/SettingsPrimitives";
import { WorkspaceExportProgress } from "@/features/workspace/settings/WorkspaceExportCard";
import { isActiveExportJob } from "@/hooks/exports/useExportJobs";
import { WORKSPACE_EXPORT_LINK_REFRESH_INTERVAL } from "@/hooks/workspace/useWorkspaceExport";
import { fetchPlatformAdmin } from "@/hooks/platform-admin/fetchPlatformAdmin";
import { getErrorMessage } from "@/lib/api-error";
import type { WorkspaceExport } from "@/types/export-job";
import { OffboardingRequest, type DeletionRequest } from "./OffboardingRequest";

type Policy = {
  hold?: boolean;
  exportStatus?: "none" | "requested" | "delivered";
  earlyRequest?: string;
  revision?: string;
};

type Details = {
  workspaceName: string;
  endedAt?: string;
  exportBy?: string;
  deleteBy?: string;
  locked: boolean;
  policy: Policy;
  contractEnded: boolean;
  export: WorkspaceExport | null;
  requests: DeletionRequest[];
};

type Actions = {
  pending: boolean;
  send: (input: Record<string, unknown>, onSuccess?: () => void) => void;
};

const exportLabels = { none: "Not requested", requested: "Requested", delivered: "Delivered" };

function Safeguards({ data, pending, send, error, reset }: Actions & { data: Details; error: unknown; reset: () => void }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(data.policy);
  const holdId = useId();
  const earlyId = useId();
  const early = draft.earlyRequest?.trim() ?? "";
  const invalid = early !== "" && !/^[a-zA-Z0-9_-]{3,80}$/.test(early);
  const stale = !pending && draft.revision !== data.policy.revision;
  const status = data.policy.exportStatus ?? "none";
  const dirty = (draft.exportStatus ?? "none") !== status || early !== (data.policy.earlyRequest ?? "") ||
    Boolean(draft.hold) !== Boolean(data.policy.hold);

  return (
    <SettingsCard className="gap-4 p-5 @3xl:col-span-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-body-m font-semibold">Safeguards</h2>
        <Dialog open={open} onOpenChange={(next) => {
          if (pending) return;
          reset();
          if (next) setDraft(data.policy);
          setOpen(next);
        }}>
          <DialogTrigger asChild>
            <Button disabled={data.locked || pending} variant="outline" className="h-8 rounded-md px-3 text-label">
              <Icon icon={Settings02Icon} aria-hidden />
              Edit safeguards
            </Button>
          </DialogTrigger>
          <AppDialogContent
            size="md"
            title="Edit safeguards"
            description="If you change these settings, cancel any existing workspace deletion request and start a new preview."
            className="motion-reduce:animate-none [&_p.text-muted-foreground]:text-fg-secondary"
            wrapBodyInFieldGroup={false}
            footerClassName="flex-wrap"
            primaryAction={{
              label: "Save changes",
              loading: pending,
              disabled: invalid || data.locked || stale || !dirty,
              className: "disabled:bg-muted disabled:text-fg-secondary disabled:opacity-100",
              onClick: () => send({
                action: "policy",
                hold: draft.hold ?? false,
                exportStatus: draft.exportStatus ?? "none",
                earlyRequest: early,
                revision: draft.revision,
              }, () => setOpen(false)),
            }}
            secondaryAction={{ label: "Cancel", disabled: pending }}
          >
            <div className="grid min-w-0 gap-5 p-5">
              {(stale || !!error) && (
                <p role="alert" className="text-body-s text-destructive-strong">
                  {stale ? "Safeguards changed while you were editing. Reopen this dialog to review the latest settings."
                    : getErrorMessage(error, "Could not save safeguards. Try again.")}
                </p>
              )}
              <div className="flex items-center justify-between gap-4">
                <div>
                  <Label htmlFor={holdId}>Legal hold</Label>
                  <p className="mt-1 text-body-s text-fg-secondary">Block member and workspace deletions.</p>
                </div>
                <Switch id={holdId} checked={draft.hold ?? false}
                  onCheckedChange={(hold) => setDraft({ ...draft, hold })} />
              </div>
              {data.endedAt && (
                <>
                  <label className="grid gap-2 text-body-s font-medium">
                    Customer export
                    <select
                      className="h-10 w-full rounded-lg border bg-card px-3 text-base font-normal focus-visible:ring-2 focus-visible:ring-ring md:text-body-m"
                      value={draft.exportStatus ?? "none"}
                      onChange={(event) => setDraft({ ...draft, exportStatus: event.target.value as Policy["exportStatus"] })}
                    >
                      <option value="none" disabled={status === "requested"}>Not requested</option>
                      <option value="requested">Requested</option>
                      <option value="delivered">Delivered</option>
                    </select>
                    <span className="font-normal text-fg-secondary">A pending export blocks workspace deletion until delivery.</span>
                  </label>
                  <div className="grid gap-2">
                    <Label htmlFor={earlyId}>Early deletion case ID (optional)</Label>
                    <Input id={earlyId} value={draft.earlyRequest ?? ""} autoComplete="off"
                      aria-invalid={invalid} aria-describedby={earlyId + "-help"}
                      onChange={(event) => setDraft({ ...draft, earlyRequest: event.target.value })} />
                    <p id={earlyId + "-help"} className={invalid ? "text-body-s text-destructive-strong" : "text-body-s text-fg-secondary"}>
                      {invalid ? "Use 3–80 letters, numbers, hyphens or underscores."
                        : "Only enter a case ID after verifying the customer’s written request to delete before the export window closes."}
                    </p>
                  </div>
                </>
              )}
            </div>
          </AppDialogContent>
        </Dialog>
      </div>
      <dl className="grid gap-3 text-body-s">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <dt className="text-fg-secondary">Legal hold</dt>
          <dd><SettingsDotChip className="normal-case" tone={data.policy.hold ? "warning" : "neutral"}>
            {data.policy.hold ? "Active" : "Off"}
          </SettingsDotChip></dd>
        </div>
        {data.endedAt && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <dt className="text-fg-secondary">Customer export</dt>
              <dd><SettingsDotChip className="normal-case" tone={status === "delivered" ? "success" : status === "requested" ? "warning" : "neutral"}>
                {exportLabels[status]}
              </SettingsDotChip></dd>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <dt className="text-fg-secondary">Early deletion</dt>
              <dd className="font-medium wrap-anywhere">{data.policy.earlyRequest ?? "Not requested"}</dd>
            </div>
          </>
        )}
      </dl>
    </SettingsCard>
  );
}

const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

function ContractTimeline({ data }: { data: Details }) {
  const milestones = [
    { label: "Contract end", value: data.endedAt, icon: CalendarCheckIcon },
    { label: "Export cutoff", value: data.exportBy, icon: FileExportIcon },
    { label: "Delete by", value: data.deleteBy, icon: CalendarClockIcon },
  ];
  return (
    <SettingsCard className="@container gap-5 p-5 @3xl:col-span-5">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-body-m font-semibold">Contract timeline</h2>
        {data.endedAt && <span className="rounded bg-muted px-1.5 py-0.5 text-label text-fg-secondary">UTC</span>}
      </div>
      {data.endedAt ? (
        <ol className="grid gap-4 @md:grid-cols-3 @md:gap-0">
          {milestones.map(({ label, value, icon }, index) => (
            <li key={label} className="relative flex items-center gap-3 @md:flex-col @md:items-start @md:gap-2">
              {index < 2 && <div aria-hidden className="absolute top-9 left-4.5 h-4 border-l border-border @md:top-4.5 @md:right-3 @md:left-12 @md:h-0 @md:border-t @md:border-l-0" />}
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border bg-subtle text-fg-secondary">
                <Icon icon={icon} size={19} strokeWidth={1.8} aria-hidden />
              </span>
              <div>
                <p className="text-label text-fg-secondary">{label}</p>
                {value && <time dateTime={value} className="text-body-m font-semibold tabular-nums">
                  {date.format(new Date(value))} <span className="text-label font-normal text-fg-secondary">{new Date(value).toISOString().slice(11, 16)}</span>
                </time>}
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className="max-w-prose text-body-s text-fg-secondary">
          Chargebee sets the end date when a subscription is cancelled. For a manual override, use <strong>Overview → Edit freezes</strong>.
        </p>
      )}
    </SettingsCard>
  );
}

function CustomerExport({ data, pending, send, refresh }: Actions & { data: Details; refresh: () => Promise<WorkspaceExport | null> }) {
  const active = !!data.export && isActiveExportJob(data.export.status);
  return (
    <SettingsCard className="gap-4 p-5">
      <div className="min-w-0">
        <h2 className="text-body-m font-semibold">Customer export</h2>
        <p className="mt-1 text-body-s text-fg-secondary">
          Exports departments, projects, products, the audit log and original uploads. Large exports are split into separate ZIP files. Workspace access stays blocked. When the export finishes, it is marked delivered and you get an email.
        </p>
      </div>
      <WorkspaceExportProgress
        data={data.export}
        refresh={refresh}
        action={
          <Button variant="outline" disabled={pending || data.locked || active}
            onClick={() => send({ action: "export" })}>
            <Icon icon={FileExportIcon} aria-hidden />
            {active ? "Exporting…" : data.export ? "Export again" : "Export workspace"}
          </Button>
        }
      />
    </SettingsCard>
  );
}

export function PlatformOffboardingSection({ workspaceId }: { workspaceId: string }) {
  const auth = useAuth();
  const client = useQueryClient();
  const path = `/api/platform-admin/workspaces/${workspaceId}/offboarding`;
  const query = useQuery({
    queryKey: ["platform-admin", "offboarding", workspaceId, auth.user?.profile.sub],
    queryFn: ({ signal }) => fetchPlatformAdmin<Details | { deletedAt: string }>(path, { auth, signal }),
    retry: false,
    refetchInterval: ({ state }) => {
      if (!state.data || !("requests" in state.data)) return false;
      if (state.data.requests.some((r) => ["preparing", "review", "queued"].includes(r.status))
        || (!!state.data.export && isActiveExportJob(state.data.export.status))) return 5000;
      return state.data.export?.downloadUrl ? WORKSPACE_EXPORT_LINK_REFRESH_INTERVAL : false;
    },
  });
  const action = useMutation({
    mutationFn: (body: Record<string, unknown>) => fetchPlatformAdmin(path, { auth, method: "POST", body }),
    onSettled: () => client.invalidateQueries({ queryKey: ["platform-admin"] }),
    onError: (error) => toast.error(getErrorMessage(error, "Refresh the requests and try again.")),
  });
  const data = query.data;
  if (query.isPending) return (
    <div className="grid gap-5" role="status">
      <span className="sr-only">Loading offboarding requests</span>
      <Skeleton className="h-44 motion-reduce:animate-none" />
      <Skeleton className="h-72 motion-reduce:animate-none" />
    </div>
  );
  if (query.isError || !data) return (
    <SettingsCard className="items-start gap-3 p-5">
      <h2 className="text-body-m font-semibold">Offboarding unavailable</h2>
      <p role="alert" className="text-body-s text-fg-secondary">
        {getErrorMessage(query.error, "Could not load requests.")} Check your platform permissions or try again.
      </p>
      <Button onClick={() => query.refetch()} variant="outline" disabled={query.isFetching}>
        <Icon icon={Refresh01Icon} aria-hidden /> Try again
      </Button>
    </SettingsCard>
  );
  if ("deletedAt" in data) return (
    <SettingsCard className="items-start gap-1 p-5" role="status">
      <h2 className="text-body-m font-semibold">Workspace data deleted</h2>
      <p className="text-body-s text-fg-secondary">
        Deletion was verified on {new Date(data.deletedAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}. Billing records and the deletion receipt are kept.
      </p>
    </SettingsCard>
  );
  const actions: Actions = {
    pending: action.isPending,
    send: (input, done) => action.mutate(input, { onSuccess: () => {
      done?.();
      toast.success(input.action === "policy" ? "Safeguards saved" : input.action === "approve" ? "Approval recorded" :
        input.action === "cancel" ? "Request cancelled" : input.action === "preview" ? "Preparing deletion preview" :
        input.action === "export" ? "Workspace export started" : "Request queued");
    } }),
  };
  const exporting = !!data.export && isActiveExportJob(data.export.status);
  const blocked = data.policy.hold ? "Legal hold is active. All deletions are blocked." :
    exporting ? "A customer export is running. Deletion unlocks when it is delivered." :
    data.policy.exportStatus === "requested" ? "Deliver the customer export and update safeguards before deleting this workspace." : null;
  return (
    <div className="@container grid gap-5 text-foreground">
      <div className="grid min-w-0 gap-5 @3xl:grid-cols-8">
        <ContractTimeline data={data} />
        <Safeguards data={data} {...actions} error={action.variables?.action === "policy" ? action.error : null} reset={() => action.variables?.action === "policy" && action.reset()} />
      </div>
      {data.contractEnded && (
        <CustomerExport data={data} {...actions} refresh={async () => {
          const current = await query.refetch();
          return current.isSuccess && "export" in current.data ? current.data.export : null;
        }} />
      )}
      {blocked && (
        <p role="status" className="flex items-start gap-2 rounded-lg bg-warning-soft p-3 text-body-s text-warning-strong">
          <Icon icon={Alert01Icon} className="mt-0.5 shrink-0" aria-hidden />{blocked}
        </p>
      )}
      {action.isError && action.variables?.action !== "policy" && (
        <p role="alert" className="text-body-s text-destructive-strong">
          {getErrorMessage(action.error, "Could not save changes.")} Check the details and try again.
        </p>
      )}
      {data.endedAt && !data.requests.some((r) => r.kind === "workspace") && (
        <SettingsCard className="flex-row flex-wrap items-center justify-between gap-3 p-5">
          <div className="min-w-0">
            <h2 className="text-body-m font-semibold">Workspace deletion</h2>
            <p className="mt-1 text-body-s text-fg-secondary">Two admins can approve immediately. If you give both approvals, wait 24 hours between them.</p>
          </div>
          <Button size="default" variant="outline" disabled={actions.pending || data.locked || !!blocked}
            onClick={() => actions.send({ action: "preview" })}>Preview deletion</Button>
        </SettingsCard>
      )}
      {!data.requests.length && (
        <SettingsCard className="items-center gap-2 px-5 py-9 text-center">
          <Icon icon={InboxCheckIcon} size={26} strokeWidth={1.6} className="text-fg-secondary" aria-hidden />
          <h2 className="text-body-m font-semibold">No pending requests</h2>
          <p className="max-w-prose text-body-s text-fg-secondary">Workspace admins can request deletion from the removed member’s actions in Settings.</p>
        </SettingsCard>
      )}
      {data.requests.map((request) => (
        <OffboardingRequest
          key={`${request.id}:${request.status}:${request.preview?.digest}:${request.approvals}:${data.policy.revision}`}
          request={request}
          workspaceName={data.workspaceName}
          locked={data.locked}
          blocked={Boolean(data.policy.hold || (request.kind === "workspace" && blocked))}
          {...actions}
        />
      ))}
    </div>
  );
}
