"use client";

import { useState } from "react";
import {
  Cancel01Icon,
  Copy01Icon,
  Tick02Icon,
  UserSettings01Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import { Button } from "@uprevit/ui/components/ui/button";
import { Dialog, DialogTrigger } from "@uprevit/ui/components/ui/dialog";
import { cn } from "@uprevit/ui/lib/utils";
import { toast } from "sonner";
import { SECONDARY_ACTION_CLASS } from "@/features/workspace/common/WorkspaceListPrimitives";

const BOOTSTRAP_COMMAND = `npm run bootstrap:platform-admin -- \\
  --email colleague@company.com \\
  --cognito-sub <cognito-sub> \\
  --name "Colleague Name" \\
  --role operator`;

export function PlatformOperatorSetupDialog() {
  const [copied, setCopied] = useState(false);

  const handleCopyCommand = async () => {
    try {
      await navigator.clipboard.writeText(BOOTSTRAP_COMMAND);
      setCopied(true);
      toast.success("Command copied to clipboard");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy command");
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className={cn(SECONDARY_ACTION_CLASS, "gap-1.5")}>
          <Icon icon={UserSettings01Icon} size={14} strokeWidth={1.8} className="text-icon" />
          Operator setup
        </Button>
      </DialogTrigger>
      <AppDialogContent
        title="Add platform operator"
        description="Manual steps to add a platform operator via Cognito and the backend bootstrap script."
        subtitle="Adding a platform operator requires a one-time manual setup. Follow these steps to grant a teammate access to the platform admin area."
        variant="inform"
        size="lg"
        secondaryAction={{
          label: "Close",
          icon: Cancel01Icon,
        }}
      >
        <ol className="list-decimal space-y-3 p-4 pl-9 text-body-s leading-5 text-muted-foreground">
          <li>
            In AWS Cognito, add their user to the{" "}
            <span className="font-medium text-foreground">platform-admin</span>{" "}
            group.
          </li>
          <li>
            Copy their Cognito{" "}
            <span className="font-medium text-foreground">sub</span> from the user
            pool user details.
          </li>
          <li>
            From the backend repo{" "}
            <span className="font-medium text-foreground">src/</span>, with{" "}
            <span className="font-medium text-foreground">MONGODB_URI</span> and{" "}
            <span className="font-medium text-foreground">DB_NAME</span> set, run:
            <div className="relative mt-2 overflow-hidden rounded-md border border-stroke-primary bg-subtle dark:border-edge-2 dark:bg-surface-2">
              <pre className="overflow-x-auto p-3 pr-11 font-sans text-label leading-[18px] text-foreground">
                {BOOTSTRAP_COMMAND}
              </pre>
              <Button
                type="button"
                variant="outline"
                size="icon-xs"
                aria-label="Copy bootstrap command"
                onClick={handleCopyCommand}
                className="absolute top-2 right-2 size-7 rounded-sm border-border bg-card text-icon shadow-none hover:bg-surface-hover hover:text-foreground dark:border-edge-3 dark:bg-surface-3"
              >
                <Icon
                  icon={copied ? Tick02Icon : Copy01Icon}
                  size={13}
                  strokeWidth={2}
                />
              </Button>
            </div>
          </li>
          <li>
            They must also have an{" "}
            <strong className="font-medium text-foreground">active</strong>{" "}
            workspace user record (dual-hat operator) to access platform admin.
          </li>
        </ol>
      </AppDialogContent>
    </Dialog>
  );
}
