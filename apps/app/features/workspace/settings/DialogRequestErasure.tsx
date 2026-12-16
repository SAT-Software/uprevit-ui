"use client";

import { useId, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "react-oidc-context";
import { toast } from "sonner";
import { Mail01Icon, SentIcon, ShieldCheckIcon, Tick02Icon, UserAccountIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Dialog } from "@uprevit/ui/components/ui/dialog";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import { Input } from "@uprevit/ui/components/ui/input";
import { Label } from "@uprevit/ui/components/ui/label";
import { getErrorMessage, getResponseError } from "@/lib/api-error";
import type { User } from "@/types/user";
import { getInitials, SettingsDotChip } from "./SettingsPrimitives";

function IdentityField({ label, type, value, onChange, matches }: {
  label: string;
  type: "text" | "email";
  value: string;
  onChange: (value: string) => void;
  matches: boolean;
}) {
  const id = useId();
  const [touched, setTouched] = useState(false);
  const invalid = touched && !matches;
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id} className="text-body-s">{label}</Label>
      <div className="relative">
        <Icon icon={type === "email" ? Mail01Icon : UserAccountIcon} size={17} strokeWidth={1.7}
          className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-fg-secondary" aria-hidden />
        <Input
          id={id}
          value={value}
          type={type}
          autoComplete="off"
          spellCheck={false}
          className="h-10 px-9 focus-visible:ring-ring"
          aria-invalid={invalid}
          aria-describedby={invalid ? `${id}-help` : undefined}
          onBlur={() => setTouched(true)}
          onChange={(event) => onChange(event.target.value)}
        />
        {matches && (
          <span role="status" className="absolute top-1/2 right-3 -translate-y-1/2 text-success-strong">
            <Icon icon={Tick02Icon} size={17} aria-hidden />
            <span className="sr-only">{label} matches</span>
          </span>
        )}
      </div>
      {invalid && (
        <p id={`${id}-help`} role="alert" className="text-label text-destructive-strong">
          Enter the {type === "email" ? "email address" : "full name"} exactly as shown above.
        </p>
      )}
    </div>
  );
}

export function DialogRequestErasure({ user, onOpenChange }: {
  user: User;
  onOpenChange: (open: boolean) => void;
}) {
  const auth = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const formId = useId();
  const nameMatches = !!name.trim() && name.trim() === (user.name ?? "").trim();
  const emailMatches = !!email.trim() && email.trim().toLowerCase() === (user.email ?? "").trim().toLowerCase();
  const request = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/users/${user._id}/erasure`, {
        method: "POST",
        headers: { Authorization: `Bearer ${auth.user?.access_token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim() }),
      });
      if (!response.ok) throw await getResponseError(response, "Unable to send request");
    },
    onSuccess: () => {
      toast.success("Sent to a platform admin for review");
      onOpenChange(false);
    },
  });

  return (
    <Dialog open onOpenChange={(next) => !request.isPending && onOpenChange(next)}>
      <AppDialogContent
        title="Request data deletion"
        description="A platform admin will review this request before anything is deleted."
        size="md"
        className="motion-reduce:animate-none [&_p.text-muted-foreground]:text-fg-secondary"
        wrapBodyInFieldGroup={false}
        footerClassName="flex-wrap"
        primaryAction={{
          label: "Send request",
          loadingLabel: "Sending…",
          icon: SentIcon,
          form: formId,
          type: "submit",
          loading: request.isPending,
          disabled: !nameMatches || !emailMatches,
          className: "h-9 disabled:bg-muted disabled:text-fg-secondary disabled:opacity-100 disabled:[&_svg]:text-fg-secondary",
        }}
        secondaryAction={{ label: "Cancel", disabled: request.isPending, className: "h-9" }}
      >
        <form id={formId} className="grid min-w-0 gap-5 p-5" onSubmit={(event) => {
          event.preventDefault();
          if (nameMatches && emailMatches && !request.isPending) request.mutate();
        }}>
          <div className="flex min-w-0 flex-wrap items-center gap-3 rounded-xl border bg-subtle p-3">
            <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full border border-stroke-primary bg-muted text-body-m font-medium text-foreground dark:border-edge-2 dark:bg-surface-3">
              {getInitials(user.name)}
            </span>
            <div className="min-w-0 flex-1 basis-36 wrap-anywhere">
              <p className="text-body-m font-semibold">{user.name}</p>
              <p className="text-body-s text-fg-secondary">{user.email}</p>
            </div>
            <SettingsDotChip tone="neutral" className="normal-case">Removed</SettingsDotChip>
          </div>
          <fieldset className="grid min-w-0 gap-4">
            <legend className="mb-3 text-body-s text-fg-secondary">Retype both details to confirm this member.</legend>
            <IdentityField label="Full name" type="text" value={name} onChange={setName} matches={nameMatches} />
            <IdentityField label="Email address" type="email" value={email} onChange={setEmail} matches={emailMatches} />
          </fieldset>
          <p className="flex items-start gap-2 text-body-s text-fg-secondary">
            <Icon icon={ShieldCheckIcon} size={17} className="mt-0.5 shrink-0" aria-hidden />
            Once approved, the account cannot be restored. Required audit and approval records may remain.
          </p>
          {request.isError && (
            <p role="alert" className="text-body-s text-destructive-strong">
              {getErrorMessage(request.error, "Request not sent.")} Check the member’s details or refresh the member list.
            </p>
          )}
        </form>
      </AppDialogContent>
    </Dialog>
  );
}
