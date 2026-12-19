import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "react-oidc-context";
import { toast } from "sonner";
import { getErrorMessage, getResponseError } from "@/lib/api-error";

interface UpdateSourceFilesFolderRequest {
  id: string;
  name?: string;
  product_id?: string | null;
}

export function useUpdateSourceFilesFolder(folderId: string) {
  const queryClient = useQueryClient();
  const auth = useAuth();

  return useMutation({
    mutationFn: async (sourceFilesFolder: UpdateSourceFilesFolderRequest) => {
      const accessToken = auth.user?.access_token;
      if (!accessToken) {
        throw new Error("User is not authenticated");
      }

      const payload: Record<string, unknown> = {};
      if (typeof sourceFilesFolder.name === "string") {
        payload.name = sourceFilesFolder.name;
      }
      if (Object.prototype.hasOwnProperty.call(sourceFilesFolder, "product_id")) {
        payload.product_id = sourceFilesFolder.product_id;
      }

      const res = await fetch(
        `/api/source-files/folder/${sourceFilesFolder.id}`,
        {
          method: "PATCH",
          body: JSON.stringify(payload),
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
        }
      );
      if (!res.ok) {
        throw await getResponseError(res, "Failed to update source files folder");
      }
      return res.json().catch(() => null);
    },
    onSuccess: (_data, variables) => {
      toast.success("Source files folder updated successfully");

      queryClient.invalidateQueries({
        queryKey: ["current-source-files-folder", folderId],
      });
      if (variables.id && variables.id !== folderId) {
        queryClient.invalidateQueries({
          queryKey: ["current-source-files-folder", variables.id],
        });
      }
      queryClient.invalidateQueries({
        queryKey: ["source-files-folder", folderId],
      });
      queryClient.invalidateQueries({
        queryKey: ["bookmarked-source-files-folders"],
      });
      queryClient.invalidateQueries({
        queryKey: ["source-files-folders"],
      });
      queryClient.invalidateQueries({
        queryKey: ["source-files-folders-infinite"],
      });
    },
    onError: (error) => {
      const message = getErrorMessage(error, "Failed to update source files folder");
      console.error(message);
      toast.error(message);
    },
  });
}
