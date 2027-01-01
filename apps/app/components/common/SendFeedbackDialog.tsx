"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { useAuth } from "react-oidc-context";
import { toast } from "sonner";
import type { Ticket } from "posthog-js";
import {
  Add01Icon,
  AlertCircleIcon,
  Bug01Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  Idea01Icon,
  ImageAdd01Icon,
  MessageQuestionIcon,
  SentIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@uprevit/ui/components/ui/dialog";
import { Input } from "@uprevit/ui/components/ui/input";
import { Spinner } from "@uprevit/ui/components/ui/spinner";
import { Tabs, TabsList, TabsTrigger } from "@uprevit/ui/components/ui/tabs";
import { Textarea } from "@uprevit/ui/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@uprevit/ui/components/ui/toggle-group";
import { cn } from "@uprevit/ui/lib/utils";
import {
  SupportConversationsPanel,
  SupportTicketThread,
} from "@/components/common/SupportConversationsPanel";
import {
  PRODUCT_TAB_COUNT_CLASS,
  PRODUCT_TABS_TRIGGER_CLASS,
  ProductTabLabel,
} from "@/features/workspace/products/product/ProductTabPrimitives";
import { useGetSupportConfig } from "@/hooks/support/useGetSupportConfig";
import { useSupportTickets } from "@/hooks/support/useSupportConversations";
import { getSupportPrincipal, useSupportPrincipal } from "@/hooks/support/useSupportPrincipal";
import {
  SUPPORT_IMAGE_LIMIT,
  SUPPORT_IMAGE_MAX_BYTES,
  SUPPORT_IMAGE_TYPES,
  useSendSupportMessage,
} from "@/hooks/support/useSendSupportMessage";
import { useGetUser } from "@/hooks/user/useGetUser";
import { getErrorMessage } from "@/lib/api-error";
import { POSTHOG_TOKEN } from "@/lib/posthog/support";
import { getProfileValue } from "@/utils/authProfile";
import type { SupportCategory, SupportImageDraft } from "@/types/support";

const CATEGORIES: { value: SupportCategory; label: string; icon: typeof Bug01Icon }[] = [
  { value: "bug", label: "Bug", icon: Bug01Icon },
  { value: "feature", label: "Feature", icon: Idea01Icon },
  { value: "other", label: "Other", icon: MessageQuestionIcon },
];

const MESSAGE_MAX_LENGTH = 5000;
const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

const FIELD_CLASS = "h-9 rounded-md px-[11px] text-body-s shadow-none md:text-body-s";
const FOOTER_BUTTON_CLASS = "h-[34px] rounded-md px-3.5 text-body-s font-medium";
const DIALOG_TAB_CLASS = cn(
  PRODUCT_TABS_TRIGGER_CLASS,
  "h-10 gap-1.5 border-0 group-data-[orientation=horizontal]/tabs:after:bottom-0 group-data-[variant=line]/tabs-list:h-10 group-data-[variant=line]/tabs-list:pb-0 group-data-[variant=line]/tabs-list:after:bottom-0",
);

const SUPPORT_LABEL_CLASS = "text-body-s leading-4 font-medium text-foreground";

type DialogTab = "new" | "conversations";

function SupportField({
  label,
  htmlFor,
  optional,
  hint,
  error,
  children,
}: {
  label: string;
  htmlFor?: string;
  optional?: boolean;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {htmlFor ? (
            <label htmlFor={htmlFor} className={SUPPORT_LABEL_CLASS}>
              {label}
            </label>
          ) : (
            <span className={SUPPORT_LABEL_CLASS}>{label}</span>
          )}
          {optional ? (
            <span className="text-label leading-[14px] text-muted-foreground">Optional</span>
          ) : null}
        </div>
        {hint ? <span className="text-caption leading-[14px] text-muted-foreground">{hint}</span> : null}
      </div>
      {children}
      {error ? (
        <p id={htmlFor ? `${htmlFor}-error` : undefined} role="alert" className="text-label text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function SendFeedbackDialog({ children }: { children: React.ReactNode }) {
  const principal = getSupportPrincipal(useAuth());
  return <SendFeedbackDialogContent key={principal}>{children}</SendFeedbackDialogContent>;
}

function SendFeedbackDialogContent({ children }: { children: React.ReactNode }) {
  const id = useId();
  const formId = `send-feedback-form-${id}`;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const auth = useAuth();
  const { isCurrent } = useSupportPrincipal();
  const { data: userData } = useGetUser();
  const { data: config, isError: isConfigError } = useGetSupportConfig();
  const sendMessage = useSendSupportMessage(config);

  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<DialogTab>("new");
  const [name, setName] = useState<string>();
  const [email, setEmail] = useState<string>();
  const [category, setCategory] = useState<SupportCategory>("bug");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [images, setImages] = useState<SupportImageDraft[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const { data: tickets, hasNextPage } = useSupportTickets(config, open);

  const previewUrls = useRef(new Set<string>());
  useEffect(() => {
    const urls = previewUrls.current;
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  const revokePreview = (url: string) => {
    URL.revokeObjectURL(url);
    previewUrls.current.delete(url);
  };

  const profile = auth.user?.profile;
  const resolvedName = name ?? userData?.user?.name ?? getProfileValue(profile, "name") ?? "";
  const resolvedEmail = email ?? userData?.user?.email ?? getProfileValue(profile, "email") ?? "";
  const isSending = sendMessage.isPending;

  const unavailableReason = !POSTHOG_TOKEN
    ? "Support is not available in this environment."
    : isConfigError
      ? "We could not load support settings. Please try again in a moment."
      : config && !config.identityHash
        ? "Support is not set up for your account yet."
        : null;

  const fieldErrors: Partial<Record<"name" | "email" | "message", string>> = submitted
    ? {
        name: resolvedName.trim() ? undefined : "Name is required",
        email: EMAIL_PATTERN.test(resolvedEmail.trim()) ? undefined : "Enter a valid email address",
        message: message.trim() ? undefined : "Describe the issue or idea",
      }
    : {};

  const addImages = (files: File[]) => {
    const room = SUPPORT_IMAGE_LIMIT - images.length;
    if (files.length > room) {
      toast.error(`You can add up to ${SUPPORT_IMAGE_LIMIT} images`);
    }
    const accepted = files.slice(0, Math.max(room, 0)).filter((file) => {
      if (!SUPPORT_IMAGE_TYPES.includes(file.type)) {
        toast.error(`${file.name} is not a PNG, JPEG, GIF or WebP image`);
        return false;
      }
      if (file.size === 0 || file.size > SUPPORT_IMAGE_MAX_BYTES) {
        toast.error(`${file.name} must be 5 MB or smaller`);
        return false;
      }
      return true;
    });
    const added = accepted.map((file) => {
      const previewUrl = URL.createObjectURL(file);
      previewUrls.current.add(previewUrl);
      return { localId: crypto.randomUUID(), file, previewUrl };
    });
    setImages((current) => [...current, ...added]);
  };

  const removeImage = (image: SupportImageDraft) => {
    revokePreview(image.previewUrl);
    setImages((current) => current.filter(({ localId }) => localId !== image.localId));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    setError(null);
    if (!resolvedName.trim() || !EMAIL_PATTERN.test(resolvedEmail.trim()) || !message.trim()) {
      return;
    }

    sendMessage.mutate(
      {
        draft: { name: resolvedName, email: resolvedEmail, category, title, message, images },
        onImageUploaded: (localId, attachmentId) => {
          if (!isCurrent()) return;
          setImages((current) =>
            current.map((image) => (image.localId === localId ? { ...image, attachmentId } : image)),
          );
        },
      },
      {
        onSuccess: (ticketNumber) => {
          if (!isCurrent()) return;
          images.forEach((image) => revokePreview(image.previewUrl));
          setImages([]);
          setTitle("");
          setMessage("");
          setCategory("bug");
          setSubmitted(false);
          setSent(ticketNumber);
        },
        onError: (sendError) => {
          if (isCurrent()) setError(getErrorMessage(sendError, "Your message could not be sent. Please try again."));
        },
      },
    );
  };

  const ticketCount = tickets?.length;
  const activeTicket = selectedTicket
    ? (tickets?.find((ticket) => ticket.id === selectedTicket.id) ?? selectedTicket)
    : null;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          setSelectedTicket(null);
          setSent(null);
        }
      }}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="ph-no-capture flex h-[min(740px,90vh)] max-h-[90vh] flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-[620px]">
        {activeTicket ? (
          <SupportTicketThread
            key={activeTicket.id}
            config={config}
            ticket={activeTicket}
            onBack={() => setSelectedTicket(null)}
          />
        ) : (
          <>
            <div className="flex shrink-0 items-start justify-between gap-4 px-[22px] pt-[18px] pb-3.5">
              <div className="flex min-w-0 flex-col gap-[3px]">
                <DialogTitle className="font-sans text-[17px] leading-[22px] font-semibold tracking-[-0.015em] text-foreground">
                  Contact support
                </DialogTitle>
                <DialogDescription className="text-body-s leading-[18px] text-muted-foreground">
                  {tab === "new"
                    ? "Report a bug, request a feature, or ask the Uprevit team a question."
                    : "Track your open support requests and replies from the Uprevit team."}
                </DialogDescription>
              </div>
              <DialogClose asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Close dialog"
                  className="size-7 shrink-0 rounded-md text-icon hover:bg-surface-hover hover:text-foreground"
                >
                  <Icon icon={Cancel01Icon} size={15} strokeWidth={2} />
                </Button>
              </DialogClose>
            </div>

            <Tabs
              value={tab}
              onValueChange={(value) => {
                setTab(value as DialogTab);
                setSent(null);
              }}
              className="shrink-0 gap-0 px-[22px] shadow-[inset_0_-1px_0_var(--color-separator)]"
            >
              <TabsList
                variant="line"
                className="h-10 justify-start gap-5 bg-transparent p-0 group-data-[orientation=horizontal]/tabs:h-10"
              >
                <TabsTrigger value="new" className={DIALOG_TAB_CLASS}>
                  <ProductTabLabel>New message</ProductTabLabel>
                </TabsTrigger>
                <TabsTrigger value="conversations" className={DIALOG_TAB_CLASS}>
                  <ProductTabLabel>Your conversations</ProductTabLabel>
                  {ticketCount ? (
                    <span className={cn(PRODUCT_TAB_COUNT_CLASS, "font-sans")}>
                      {hasNextPage ? `${ticketCount}+` : ticketCount}
                    </span>
                  ) : null}
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="min-h-0 flex-1 overflow-y-auto">
              {tab === "conversations" ? (
                <SupportConversationsPanel
                  config={config}
                  enabled={open}
                  onSelect={setSelectedTicket}
                />
              ) : sent ? (
                <div className="flex min-h-full flex-col items-center justify-center gap-3 px-6 py-12 text-center">
                  <div className="flex size-11 items-center justify-center rounded-full bg-success-soft text-success dark:bg-success/15">
                    <Icon icon={CheckmarkCircle02Icon} size={22} strokeWidth={1.8} />
                  </div>
                  <div className="flex flex-col gap-1">
                    <p className="text-body-m font-semibold text-foreground">Ticket {sent} submitted</p>
                    <p className="max-w-sm text-label leading-[18px] text-muted-foreground">
                      Thanks for reaching out. Replies from the Uprevit team will appear under Your conversations.
                    </p>
                  </div>
                </div>
              ) : (
                <form id={formId} onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 px-[22px] py-5">
                  {unavailableReason || error ? (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive-soft px-3 py-2.5 text-body-s text-destructive-strong dark:bg-destructive/10"
                    >
                      <Icon icon={AlertCircleIcon} size={15} strokeWidth={1.8} className="mt-px shrink-0" />
                      <p>{unavailableReason ?? error}</p>
                    </div>
                  ) : null}

                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <SupportField label="Name" htmlFor={`${id}-name`} error={fieldErrors.name}>
                      <Input
                        id={`${id}-name`}
                        value={resolvedName}
                        onChange={(event) => setName(event.target.value)}
                        disabled={isSending}
                        aria-invalid={Boolean(fieldErrors.name)}
                        aria-describedby={fieldErrors.name ? `${id}-name-error` : undefined}
                        autoComplete="name"
                        className={FIELD_CLASS}
                      />
                    </SupportField>
                    <SupportField
                      label="Email"
                      htmlFor={`${id}-email`}
                      hint="For replies by email"
                      error={fieldErrors.email}
                    >
                      <Input
                        id={`${id}-email`}
                        type="email"
                        value={resolvedEmail}
                        onChange={(event) => setEmail(event.target.value)}
                        disabled={isSending}
                        aria-invalid={Boolean(fieldErrors.email)}
                        aria-describedby={fieldErrors.email ? `${id}-email-error` : undefined}
                        autoComplete="email"
                        className={FIELD_CLASS}
                      />
                    </SupportField>
                  </div>

                  <SupportField label="Category">
                    <ToggleGroup
                      type="single"
                      aria-label="Category"
                      value={category}
                      onValueChange={(value) => {
                        if (value) setCategory(value as SupportCategory);
                      }}
                      disabled={isSending}
                      className="grid grid-cols-3 gap-2"
                    >
                      {CATEGORIES.map((option) => (
                        <ToggleGroupItem
                          key={option.value}
                          value={option.value}
                          className="h-[38px] gap-[7px] border border-stroke-primary bg-subtle text-body-s font-normal text-muted-foreground transition-colors duration-150 ease-out hover:bg-subtle hover:text-foreground focus-visible:ring-2 data-[state=on]:border-[1.5px] data-[state=on]:border-foreground data-[state=on]:bg-card data-[state=on]:font-medium data-[state=on]:text-foreground data-[state=on]:shadow-[0_1px_2px_rgb(0_0_0/0.05)] dark:border-edge-2 dark:bg-surface-2 dark:data-[state=on]:bg-surface-3 [&_svg]:size-[15px]"
                        >
                          <Icon icon={option.icon} size={15} strokeWidth={1.7} />
                          {option.label}
                        </ToggleGroupItem>
                      ))}
                    </ToggleGroup>
                  </SupportField>

                  <SupportField label="Title" htmlFor={`${id}-title`} optional>
                    <Input
                      id={`${id}-title`}
                      value={title}
                      maxLength={150}
                      placeholder="A short summary"
                      onChange={(event) => setTitle(event.target.value)}
                      disabled={isSending}
                      className={FIELD_CLASS}
                    />
                  </SupportField>

                  <SupportField label="Message" htmlFor={`${id}-message`} error={fieldErrors.message}>
                    <Textarea
                      id={`${id}-message`}
                      value={message}
                      maxLength={MESSAGE_MAX_LENGTH}
                      placeholder="What happened, what did you expect, and how can we reproduce it?"
                      onChange={(event) => setMessage(event.target.value)}
                      disabled={isSending}
                      aria-invalid={Boolean(fieldErrors.message)}
                      aria-describedby={fieldErrors.message ? `${id}-message-error` : undefined}
                      className="min-h-[112px] rounded-md bg-card px-3 py-2.5 text-body-s leading-5 md:text-body-s dark:bg-surface-2"
                    />
                  </SupportField>

                  <SupportField label="Screenshots" optional hint="Only images you attach are shared">
                    <div className="flex flex-wrap items-center gap-2.5">
                      {images.map((image) => (
                        <div
                          key={image.localId}
                          className="relative size-[76px] shrink-0 overflow-hidden rounded-md border border-stroke-primary bg-muted dark:border-edge-2"
                        >
                          <Image src={image.previewUrl} alt={image.file.name} fill unoptimized className="object-cover" />
                          {image.attachmentId ? (
                            <span className="absolute bottom-1 left-1 flex size-3.5 items-center justify-center rounded-full bg-success text-white">
                              <Icon icon={Tick02Icon} size={9} strokeWidth={2.6} />
                            </span>
                          ) : null}
                          <button
                            type="button"
                            aria-label={`Remove ${image.file.name}`}
                            disabled={isSending}
                            onClick={() => removeImage(image)}
                            className="absolute top-1 right-1 flex size-[18px] cursor-pointer items-center justify-center rounded-full border border-border bg-card text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.08)] disabled:opacity-50"
                          >
                            <Icon icon={Cancel01Icon} size={10} strokeWidth={2.2} />
                          </button>
                        </div>
                      ))}
                      {images.length < SUPPORT_IMAGE_LIMIT ? (
                        <button
                          type="button"
                          disabled={isSending}
                          onClick={() => fileInputRef.current?.click()}
                          className="flex size-[76px] shrink-0 cursor-pointer flex-col items-center justify-center gap-[5px] rounded-md border border-dashed border-border bg-subtle text-caption font-medium text-muted-foreground transition-colors duration-150 ease-out hover:text-foreground disabled:pointer-events-none disabled:opacity-50 dark:bg-surface-2"
                        >
                          <Icon icon={ImageAdd01Icon} size={17} strokeWidth={1.6} />
                          Add image
                        </button>
                      ) : null}
                      <p className="max-w-[220px] text-label leading-[17px] text-muted-foreground">
                        Up to {SUPPORT_IMAGE_LIMIT} PNG, JPEG, GIF or WebP images, 5 MB each.
                      </p>
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept={SUPPORT_IMAGE_TYPES.join(",")}
                      multiple
                      hidden
                      onChange={(event) => {
                        addImages(Array.from(event.target.files ?? []));
                        event.target.value = "";
                      }}
                    />
                  </SupportField>
                </form>
              )}
            </div>

            <div className="flex shrink-0 items-center justify-between gap-3 border-t border-separator bg-subtle px-[22px] py-3.5 dark:bg-surface-2">
              <p className="min-w-0 truncate text-label leading-4 text-muted-foreground">
                {tab === "conversations"
                  ? "Select any conversation to open the full thread."
                  : "Replies appear here and in your email."}
              </p>
              <div className="flex shrink-0 items-center gap-2">
                {tab === "conversations" ? (
                  <Button
                    type="button"
                    onClick={() => setTab("new")}
                    className={cn(FOOTER_BUTTON_CLASS, "gap-[7px] border-transparent")}
                  >
                    <Icon icon={Add01Icon} size={14} strokeWidth={1.8} />
                    New message
                  </Button>
                ) : sent ? (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setSent(null)}
                      className={FOOTER_BUTTON_CLASS}
                    >
                      Send another
                    </Button>
                    <Button
                      type="button"
                      onClick={() => {
                        setSent(null);
                        setTab("conversations");
                      }}
                      className={cn(FOOTER_BUTTON_CLASS, "border-transparent")}
                    >
                      View conversations
                    </Button>
                  </>
                ) : (
                  <>
                    <DialogClose asChild>
                      <Button
                        type="button"
                        variant="outline"
                        disabled={isSending}
                        className={FOOTER_BUTTON_CLASS}
                      >
                        Close
                      </Button>
                    </DialogClose>
                    <Button
                      type="submit"
                      form={formId}
                      disabled={isSending || !config?.identityHash || Boolean(unavailableReason)}
                      aria-busy={isSending}
                      className={cn(FOOTER_BUTTON_CLASS, "gap-[7px] border-transparent")}
                    >
                      {isSending ? <Spinner /> : <Icon icon={SentIcon} size={14} strokeWidth={1.8} />}
                      {isSending ? "Sending…" : "Send message"}
                    </Button>
                  </>
                )}
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
