export function isRecoverableAuthPath(pathname: string) {
  return pathname !== "/" && pathname !== "/auth/callback";
}

export function getReturnPath(state: unknown): string | null {
  const returnTo =
    typeof state === "object" && state !== null && "returnTo" in state
      ? state.returnTo
      : undefined;
  if (typeof returnTo !== "string") return null;
  if (!returnTo.startsWith("/") || returnTo.startsWith("//") || returnTo.startsWith("/\\")) {
    return null;
  }

  try {
    const parsed = new URL(returnTo, "https://app.invalid");
    if (parsed.origin !== "https://app.invalid") return null;
    if (
      parsed.pathname === "/" ||
      parsed.pathname === "/auth/callback" ||
      parsed.pathname.startsWith("/api/")
    ) {
      return null;
    }
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return null;
  }
}
