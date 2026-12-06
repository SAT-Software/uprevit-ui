"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import type { IconSvgElement } from "@hugeicons/react";
import { Cancel01Icon } from "@hugeicons/core-free-icons";

import { cn } from "@uprevit/ui/lib/utils";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@uprevit/ui/components/ui/dialog";
import { FieldGroup } from "@uprevit/ui/components/ui/field";
import { ScrollArea } from "@uprevit/ui/components/ui/scroll-area";
import { Spinner } from "@uprevit/ui/components/ui/spinner";

const appDialogVariants = cva("", {
  variants: {
    variant: {
      form: "",
      "confirm-destructive": "",
      "confirm-warning": "",
      confirm: "",
      inform: "",
      custom: "",
    },
    size: {
      sm: "sm:max-w-md",
      md: "sm:max-w-lg",
      lg: "sm:max-w-xl",
      xl: "sm:max-w-[600px]",
    },
  },
  defaultVariants: {
    variant: "form",
    size: "lg",
  },
});

const confirmIconVariants = cva(
  "flex size-9 shrink-0 items-center justify-center rounded-lg",
  {
    variants: {
      variant: {
        "confirm-destructive":
          "border border-destructive/20 bg-destructive-soft text-destructive",
        "confirm-warning":
          "border border-warning/25 bg-warning-soft text-warning",
        confirm:
          "border border-stroke-primary bg-muted text-foreground dark:border-edge-2 dark:bg-surface-3",
        form: "bg-muted text-muted-foreground",
        inform: "bg-muted text-muted-foreground",
        custom: "bg-muted text-muted-foreground",
      },
    },
    defaultVariants: {
      variant: "confirm-destructive",
    },
  },
);

export type AppDialogVariant = NonNullable<
  VariantProps<typeof appDialogVariants>["variant"]
>;

export type AppDialogSize = NonNullable<
  VariantProps<typeof appDialogVariants>["size"]
>;

export type AppDialogAction = {
  label: string;
  loadingLabel?: string;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  loading?: boolean;
  disabled?: boolean;
  icon?: IconSvgElement;
  form?: string;
  type?: "button" | "submit";
  variant?: React.ComponentProps<typeof Button>["variant"];
  className?: string;
};

export type AppDialogConfirmContent = {
  heading?: string;
  message: React.ReactNode;
  icon?: IconSvgElement;
};

type AppDialogContentProps = Omit<
  React.ComponentPropsWithoutRef<typeof DialogContent>,
  "title"
> &
  VariantProps<typeof appDialogVariants> & {
    title: React.ReactNode;
    description?: string;
    subtitle?: string;
    confirmContent?: AppDialogConfirmContent;
    footer?: React.ReactNode;
    primaryAction?: AppDialogAction;
    secondaryAction?: AppDialogAction;
    wrapBodyInFieldGroup?: boolean;
    bodyClassName?: string;
    footerClassName?: string;
    headerExtra?: React.ReactNode;
  };

function AppDialogContent({
  title,
  description,
  subtitle,
  confirmContent,
  footer,
  primaryAction,
  secondaryAction,
  wrapBodyInFieldGroup = false,
  bodyClassName,
  footerClassName,
  headerExtra,
  variant = "form",
  size = "lg",
  className,
  children,
  ...props
}: AppDialogContentProps) {
  const resolvedConfirmVariant =
    variant === "confirm-destructive" ||
    variant === "confirm-warning" ||
    variant === "confirm"
      ? variant
      : "confirm-destructive";

  const showDefaultFooter =
    footer !== undefined ||
    primaryAction !== undefined ||
    secondaryAction !== undefined;

  const bodyContent = (
    <>
      {confirmContent ? (
        <AppDialogConfirmBody
          variant={resolvedConfirmVariant}
          heading={confirmContent.heading}
          message={confirmContent.message}
          icon={confirmContent.icon}
        />
      ) : null}
      {children}
    </>
  );

  return (
    <DialogContent
      className={cn(
        "grid max-h-[90vh] gap-0 overflow-hidden p-0",
        showDefaultFooter
          ? "grid-rows-[auto_minmax(0,1fr)_auto]"
          : "grid-rows-[auto_minmax(0,1fr)]",
        appDialogVariants({ size }),
        className,
      )}
      {...props}
    >
      <div className="shrink-0 border-b border-separator bg-card px-5 pt-5 pb-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <DialogTitle className="font-sans text-[17px] leading-6 font-medium tracking-[-0.02em] text-foreground">
              {title}
            </DialogTitle>
            {subtitle || description ? (
              <DialogDescription className="text-body-s leading-[18px] text-muted-foreground">
                {subtitle ?? description}
              </DialogDescription>
            ) : null}
          </div>
          <DialogClose asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label="Close dialog"
              className="size-7 shrink-0 rounded-md text-icon transition-colors duration-150 ease-out hover:bg-surface-hover hover:text-foreground"
            >
              <Icon icon={Cancel01Icon} size={15} strokeWidth={2} />
            </Button>
          </DialogClose>
        </div>
        {headerExtra ? <div className="mt-3">{headerExtra}</div> : null}
      </div>

      {bodyContent ? (
        <ScrollArea
          className={cn("h-full min-h-0", bodyClassName)}
          scrollFade
          type="always"
        >
          {wrapBodyInFieldGroup ? (
            <FieldGroup className="p-5">{bodyContent}</FieldGroup>
          ) : (
            bodyContent
          )}
        </ScrollArea>
      ) : null}

      {showDefaultFooter ? (
        <DialogFooter
          className={cn(
            "flex shrink-0 flex-row items-center justify-end gap-2 border-t border-separator bg-card px-5 py-3.5",
            footerClassName,
          )}
        >
          {footer ?? (
            <AppDialogFooterActions
              primaryAction={primaryAction}
              secondaryAction={secondaryAction}
            />
          )}
        </DialogFooter>
      ) : null}
    </DialogContent>
  );
}

function AppDialogConfirmBody({
  heading = "Are you sure?",
  message,
  icon,
  variant = "confirm-destructive",
}: AppDialogConfirmContent & {
  variant?: "confirm-destructive" | "confirm-warning" | "confirm";
}) {
  return (
    <div className="space-y-4 px-5 py-[18px]">
      <div className="flex items-start gap-3">
        {icon ? (
          <div className={confirmIconVariants({ variant })} aria-hidden="true">
            <Icon icon={icon} size={18} strokeWidth={1.9} />
          </div>
        ) : null}
        <div className="min-w-0 space-y-1">
          <h4 className="text-body-m leading-[18px] font-semibold text-foreground">
            {heading}
          </h4>
          <div className="text-[12.5px] leading-[18px] text-muted-foreground">
            {message}
          </div>
        </div>
      </div>
    </div>
  );
}

function AppDialogFooterActions({
  primaryAction,
  secondaryAction,
}: {
  primaryAction?: AppDialogAction;
  secondaryAction?: AppDialogAction;
}) {
  return (
    <>
      {secondaryAction ? (
        <DialogClose asChild>
          <Button
            type={secondaryAction.type ?? "button"}
            variant={secondaryAction.variant ?? "outline"}
            size="sm"
            disabled={secondaryAction.disabled || secondaryAction.loading}
            onClick={secondaryAction.onClick}
            className={cn(
              "h-[34px] rounded-md px-3.5 text-body-s transition-[color,background-color,border-color,transform] duration-150 ease-out active:scale-[0.97]",
              secondaryAction.className,
            )}
          >
            {secondaryAction.icon ? (
              <Icon icon={secondaryAction.icon} size={15} strokeWidth={2} />
            ) : null}
            {secondaryAction.loading && secondaryAction.loadingLabel
              ? secondaryAction.loadingLabel
              : secondaryAction.label}
          </Button>
        </DialogClose>
      ) : null}
      {primaryAction ? (
        <Button
          type={primaryAction.type ?? "button"}
          variant={primaryAction.variant ?? "default"}
          size="sm"
          form={primaryAction.form}
          disabled={primaryAction.disabled || primaryAction.loading}
          onClick={primaryAction.onClick}
          className={cn(
            "h-[34px] rounded-md px-3.5 text-body-s transition-[color,background-color,transform] duration-150 ease-out active:scale-[0.97]",
            primaryAction.className,
          )}
          aria-busy={primaryAction.loading}
        >
          {primaryAction.loading ? (
            <Spinner />
          ) : primaryAction.icon ? (
            <Icon icon={primaryAction.icon} size={15} strokeWidth={2} />
          ) : null}
          {primaryAction.loading && primaryAction.loadingLabel
            ? primaryAction.loadingLabel
            : primaryAction.label}
        </Button>
      ) : null}
    </>
  );
}

export {
  AppDialogContent,
  AppDialogConfirmBody,
  AppDialogFooterActions,
  appDialogVariants,
};
