import { whenPostHogReady } from "@/lib/posthog";

export type AnalyticsEvent =
  | "cta_clicked"
  | "newsletter_signup_started"
  | "newsletter_signup_succeeded"
  | "newsletter_signup_failed"
  | "newsletter_confirm_succeeded"
  | "newsletter_confirm_failed"
  | "newsletter_unsubscribe_succeeded"
  | "newsletter_unsubscribe_failed"
  | "contact_form_started"
  | "contact_form_succeeded"
  | "contact_form_failed"
  | "contact_topic_selected"
  | "blog_post_viewed"
  | "blog_post_read"
  | "label_diff_compared"
  | "label_diff_compare_failed"
  | "label_diff_report_exported"
  | "standards_glossary_searched";

export type FailureReason =
  | "validation"
  | "verification"
  | "rate_limited"
  | "server"
  | "network";

export function track(
  event: AnalyticsEvent,
  properties?: Record<string, string | number | boolean | undefined>,
) {
  whenPostHogReady((posthog) => posthog.capture(event, properties));
}

export async function identifyLead(email: string, source: "contact" | "newsletter") {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(email.trim().toLowerCase()),
  );
  const hash = Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
  whenPostHogReady((posthog) => {
    if (!posthog.has_opted_in_capturing()) return;
    posthog.identify(`lead_${hash}`, undefined, { first_lead_source: source });
  });
}

export function failureReason(status: number): FailureReason {
  if (status === 429) return "rate_limited";
  if (status === 403) return "verification";
  if (status >= 400 && status < 500) return "validation";
  return "server";
}

export function trackCtaClicks() {
  document.addEventListener(
    "click",
    (event) => {
      const target = (event.target as Element | null)?.closest?.("[data-attr]");
      if (!target || target.matches("[type=submit]")) return;
      track("cta_clicked", {
        cta: target.getAttribute("data-attr") ?? undefined,
        href: target.getAttribute("href") ?? undefined,
        label: target.textContent?.trim().slice(0, 80) || undefined,
      });
    },
    { capture: true },
  );
}
