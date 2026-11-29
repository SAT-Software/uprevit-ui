import { useSyncExternalStore } from "react";
import {
  DEFAULT_MARKETING_SITE_URL,
  getMarketingSiteUrl,
} from "@/utils/marketingSiteUrl";

const subscribeToNothing = () => () => {};

export function useMarketingSiteUrl() {
  return useSyncExternalStore(
    subscribeToNothing,
    () => getMarketingSiteUrl(window.location.hostname),
    () => DEFAULT_MARKETING_SITE_URL,
  );
}
