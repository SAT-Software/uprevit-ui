import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useAuth } from "react-oidc-context";
import { getResponseError } from "@/lib/api-error";
import type { DeletedSourceFilesApiResponse } from "@/types/source-files";

export function useGetDeletedSourceFiles(page: number) {
  const auth = useAuth();

  return useQuery<DeletedSourceFilesApiResponse>({
    queryKey: ["deleted-source-files", page],
    queryFn: async ({ signal }) => {
      const res = await fetch(`/api/source-files/deleted?page=${page}`, {
        headers: {
          Authorization: `Bearer ${auth.user?.access_token}`,
          "Content-Type": "application/json",
        },
        signal,
      });
      if (!res.ok) {
        throw await getResponseError(res, "Failed to fetch deleted source files");
      }
      return res.json();
    },
    enabled: auth.isAuthenticated,
    placeholderData: keepPreviousData,
  });
}
