"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { ErrorResponse, ErrorTimeout } from "oidc-client-ts";
import posthog from "posthog-js";
import { useAuth } from "react-oidc-context";
import { isRecoverableAuthPath } from "@/utils/authReturnPath";
import { SessionExpiredBanner } from "@/components/common/SessionExpiredBanner";

type RenewSource = "auto" | "manual";

type ClassifiedRenewalError = {
  kind: "terminal" | "transient";
  reason: string;
};

type SessionRenewalContextValue = {
  renewSession: (source?: RenewSource) => Promise<boolean>;
};

const RETRY_INTERVAL_MS = 30_000;

const SessionRenewalContext = React.createContext<SessionRenewalContextValue>({
  renewSession: async () => false,
});

function classifyRenewalError(error: unknown): ClassifiedRenewalError {
  if (error instanceof ErrorResponse) {
    if (error.error === "invalid_grant") {
      return { kind: "terminal", reason: "invalid_grant" };
    }
    return { kind: "transient", reason: error.error || "oidc_error" };
  }
  if (error instanceof ErrorTimeout) {
    return { kind: "transient", reason: "timeout" };
  }
  if (
    error instanceof Error &&
    /No silent_redirect_uri|refresh.?token/i.test(error.message)
  ) {
    return { kind: "terminal", reason: "missing_refresh_token" };
  }
  return { kind: "transient", reason: "network" };
}

function captureRenewFailure(reason: string, source: RenewSource) {
  try {
    posthog.capture("auth_session_renew_failed", { reason, source });
  } catch {
    return;
  }
}

export function SessionRenewalProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const auth = useAuth();
  const pathname = usePathname();
  const [sessionExpired, setSessionExpired] = React.useState(false);
  const [isRedirecting, setIsRedirecting] = React.useState(false);
  const pendingRetryRef = React.useRef(false);
  const retryingRef = React.useRef(false);
  const recoveringRef = React.useRef(false);
  const retryTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const attemptSilentRetryRef = React.useRef<() => Promise<void>>(async () => {});

  const clearRetryTimer = React.useCallback(() => {
    if (retryTimerRef.current !== null) {
      clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }
  }, []);

  const scheduleTransientRetry = React.useCallback(() => {
    if (!pendingRetryRef.current || retryTimerRef.current !== null) return;
    if (typeof document !== "undefined" && document.visibilityState !== "visible") {
      return;
    }
    retryTimerRef.current = setTimeout(() => {
      retryTimerRef.current = null;
      void attemptSilentRetryRef.current();
    }, RETRY_INTERVAL_MS);
  }, []);

  const handleFailure = React.useCallback(
    (
      error: unknown,
      source: RenewSource,
      options?: { captureTelemetry?: boolean },
    ) => {
      const classified = classifyRenewalError(error);
      if (options?.captureTelemetry !== false) {
        captureRenewFailure(classified.reason, source);
      }

      if (classified.kind === "terminal") {
        pendingRetryRef.current = false;
        clearRetryTimer();
        if (
          typeof window !== "undefined" &&
          isRecoverableAuthPath(window.location.pathname)
        ) {
          setSessionExpired(true);
        }
        return;
      }

      pendingRetryRef.current = true;
    },
    [clearRetryTimer],
  );

  const attemptSilentRetry = React.useCallback(async () => {
    if (!pendingRetryRef.current || retryingRef.current || recoveringRef.current) {
      return;
    }
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      return;
    }
    if (typeof document !== "undefined" && document.visibilityState !== "visible") {
      return;
    }

    retryingRef.current = true;
    clearRetryTimer();
    try {
      if (!(await auth.signinSilent())) return;
      pendingRetryRef.current = false;
      setSessionExpired(false);
    } catch (error) {
      const classified = classifyRenewalError(error);
      handleFailure(error, "auto", {
        captureTelemetry: classified.kind === "terminal",
      });
      scheduleTransientRetry();
    } finally {
      retryingRef.current = false;
    }
  }, [auth, clearRetryTimer, handleFailure, scheduleTransientRetry]);

  React.useEffect(() => {
    attemptSilentRetryRef.current = attemptSilentRetry;
  }, [attemptSilentRetry]);

  const renewSession = React.useCallback(
    async (source: RenewSource = "manual") => {
      try {
        if (!(await auth.signinSilent())) return false;
        pendingRetryRef.current = false;
        clearRetryTimer();
        setSessionExpired(false);
        return true;
      } catch (error) {
        handleFailure(error, source);
        scheduleTransientRetry();
        return false;
      }
    },
    [auth, clearRetryTimer, handleFailure, scheduleTransientRetry],
  );

  React.useEffect(() => {
    if (auth.error?.source === "signinRedirect" && recoveringRef.current) {
      recoveringRef.current = false;
      setIsRedirecting(false);
    }
    if (auth.error?.source !== "signinSilent") return;

    const error = auth.error.innerError ?? auth.error;
    const retry = pendingRetryRef.current;
    handleFailure(error, retry ? "auto" : "manual", {
      captureTelemetry: !retry || classifyRenewalError(error).kind === "terminal",
    });
    scheduleTransientRetry();
  }, [auth.error, handleFailure, scheduleTransientRetry]);

  React.useEffect(() => {
    const onSilentRenewError = (error: Error) => {
      handleFailure(error, "auto");
      scheduleTransientRetry();
    };
    const onUserLoaded = () => {
      pendingRetryRef.current = false;
      clearRetryTimer();
      setSessionExpired(false);
    };

    const removeError = auth.events.addSilentRenewError(onSilentRenewError);
    const removeLoaded = auth.events.addUserLoaded(onUserLoaded);

    return () => {
      removeError();
      removeLoaded();
      clearRetryTimer();
    };
  }, [auth.events, clearRetryTimer, handleFailure, scheduleTransientRetry]);

  React.useEffect(() => {
    const onOnline = () => {
      void attemptSilentRetry();
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void attemptSilentRetry();
      } else {
        clearRetryTimer();
      }
    };

    window.addEventListener("online", onOnline);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      window.removeEventListener("online", onOnline);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [attemptSilentRetry, clearRetryTimer]);

  const handleSignInAgain = React.useCallback(async () => {
    if (recoveringRef.current) return;
    recoveringRef.current = true;
    setIsRedirecting(true);
    clearRetryTimer();

    try {
      const returnTo = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      await auth.signinRedirect({
        state: isRecoverableAuthPath(window.location.pathname)
          ? { returnTo }
          : undefined,
      });
    } catch {
      recoveringRef.current = false;
      setIsRedirecting(false);
    }
  }, [auth, clearRetryTimer]);

  const contextValue = React.useMemo(
    () => ({ renewSession }),
    [renewSession],
  );

  const showBanner = sessionExpired && isRecoverableAuthPath(pathname);

  return (
    <SessionRenewalContext.Provider value={contextValue}>
      {children}
      {showBanner ? (
        <SessionExpiredBanner
          isRedirecting={isRedirecting}
          onSignInAgain={() => void handleSignInAgain()}
        />
      ) : null}
    </SessionRenewalContext.Provider>
  );
}

export function useRenewSession() {
  return React.useContext(SessionRenewalContext);
}
