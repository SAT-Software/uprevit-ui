export const DEFAULT_MARKETING_SITE_URL = "https://uprevit.com";

export function getMarketingSiteUrl(hostname: string) {
  if (hostname === "localhost" || hostname === "127.0.0.1") {
    return "http://localhost:3001";
  }

  const match = hostname.match(/^(?:([a-z0-9-]+)-)?app\.uprevit\.com$/);
  if (!match) return DEFAULT_MARKETING_SITE_URL;

  return match[1]
    ? `https://${match[1]}.uprevit.com`
    : DEFAULT_MARKETING_SITE_URL;
}
