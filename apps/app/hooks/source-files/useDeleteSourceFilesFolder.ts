import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useAuth } from "react-oidc-context";
import { toast } from "sonner";
import { getErrorMessage, getResponseError } from "@/lib/api-error";

export function useDeleteSourceFilesFolder(
  folderId?: string,
  options?: { redirectTo?: string | null },
) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const auth = useAuth();
  const redirectTo =
    options && "redirectTo" in options ? options.redirectTo : "/source-files";

  return useMutation({
    mutationFn: async (folderId: string) => {
      const accessToken = auth.user?.access_token;
      if (!accessToken) {
        throw new Error("User is not authenticated");
      }

      const res = await fetch(`/api/source-files/${folderId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      });
      if (!res.ok) {
        throw await getResponseError(res, "Failed to delete source files folder");
      }
      return res.json().catch(() => null);
    },
    onSuccess: () => {
      if (redirectTo) {
        router.push(redirectTo);
      }
      toast.success("Source files folder deleted successfully");

      queryClient.invalidateQueries({
        queryKey: ["source-files-folders"],
      });
      queryClient.invalidateQueries({
        queryKey: ["source-files-folders-infinite"],
      });

      queryClient.invalidateQueries({
        queryKey: ["source-files-folder", folderId],
      });

      queryClient.invalidateQueries({
        predicate: (query) =>
          Array.isArray(query.queryKey) &&
          query.queryKey[0] === "bookmarked-source-files-folders",
      });
    },
    onError: (error) => {
      const message = getErrorMessage(error, "Failed to delete source files folder");
      console.error(message);
      toast.error(message);
    },
  });
}
