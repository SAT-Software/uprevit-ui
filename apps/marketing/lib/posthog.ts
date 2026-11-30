import type { PostHog, PostHogConfig } from "posthog-js";

let instance: PostHog | null = null;
let pending: [string, Partial<PostHogConfig>] | null = null;
let failed = false;
const listeners = new Set<(posthog: PostHog) => void>();

function start() {
  if (!pending) return;
  const [token, config] = pending;
  failed = false;
  import("posthog-js")
    .then(({ default: posthog }) => {
      posthog.init(token, config);
      instance = posthog;
      listeners.forEach((listener) => listener(posthog));
      listeners.clear();
    })
    .catch(() => {
      failed = true;
    });
}

export function loadPostHog(token: string, config: Partial<PostHogConfig>) {
  pending = [token, config];
  start();
}

export function whenPostHogReady(listener: (posthog: PostHog) => void) {
  if (instance) {
    listener(instance);
    return () => {};
  }
  listeners.add(listener);
  if (failed) start();
  return () => {
    listeners.delete(listener);
  };
}
