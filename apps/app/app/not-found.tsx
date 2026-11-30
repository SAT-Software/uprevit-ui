import type { Metadata } from "next";
import { PublicErrorScreen } from "@/components/common/PublicErrorScreen";

export const metadata: Metadata = {
  title: "Page not found | Uprevit",
};

export default function NotFound() {
  return <PublicErrorScreen variant="not-found" />;
}
