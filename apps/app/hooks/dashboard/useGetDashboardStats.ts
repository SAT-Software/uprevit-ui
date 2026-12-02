import { useQuery } from "@tanstack/react-query";
import { AuthContextProps, useAuth } from "react-oidc-context";
import { getResponseError } from "@/lib/api-error";

export type DashboardStats = {
  total_departments: number;
  total_projects: number;
  total_products: number;
  total_source_files: number;
  total_archives: number;
  new_this_month: { departments: number; projects: number; products: number };
  in_review: { products: number; needs_you: number };
  my_todos: {
    pending_reviews: number;
    ready_to_complete: number;
    open_change_requests: number;
  };
};

async function getDashboardStats({
  auth,
  signal,
}: {
  auth: AuthContextProps;
  signal: AbortSignal;
}) {
  const response = await fetch(
    `/api/dashboard?id=${auth?.user?.profile.workspaceId}`,
    {
      headers: {
        Authorization: `Bearer ${auth?.user?.access_token}`,
        "Content-Type": "application/json",
      },
      signal,
    }
  );
  if (!response.ok) {
    throw await getResponseError(response, "Failed to fetch dashboard stats");
  }
  const data: { data: DashboardStats } = await response.json();
  return data;
}

export function useGetDashboardStats() {
  const auth = useAuth();
  const workspaceId = auth.user?.profile?.workspaceId as string | undefined;

  return useQuery({
    queryKey: ["dashboard-stats", workspaceId],
    queryFn: ({ signal }) => getDashboardStats({ auth, signal }),
    enabled: auth.isAuthenticated && Boolean(workspaceId),
  });
}
