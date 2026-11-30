import type { PostHog, PostHogConfig } from "posthog-js";

let instance: PostHog | null = null;
const listeners = new Set<(posthog: PostHog) => void>();

export function loadPostHog(token: string, config: Partial<PostHogConfig>) {
  void import("posthog-js").then(({ default: posthog }) => {
    posthog.init(token, config);
    instance = posthog;
    listeners.forEach((listener) => listener(posthog));
    listeners.clear();
  });
}

export function whenPostHogReady(listener: (posthog: PostHog) => void) {
  if (instance) {
    listener(instance);
    return () => {};
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
