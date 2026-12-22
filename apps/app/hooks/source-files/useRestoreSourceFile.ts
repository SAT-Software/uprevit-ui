import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "react-oidc-context";
import { toast } from "sonner";
import { getErrorMessage, getResponseError } from "@/lib/api-error";
import { invalidateSourceFiles } from "@/lib/invalidateSourceFiles";
import type { DeletedSourceFile } from "@/types/source-files";

export function useRestoreSourceFile() {
  const queryClient = useQueryClient();
  const auth = useAuth();

  return useMutation({
    scope: { id: "restore-source-file" },
    mutationFn: async (item: DeletedSourceFile) => {
      const accessToken = auth.user?.access_token;
      if (!accessToken) {
        throw new Error("User is not authenticated");
      }

      const res = await fetch(`/api/source-files/deleted/${item._id}/restore`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      });
      if (!res.ok) {
        throw await getResponseError(res, `Failed to restore ${item.type}`);
      }
      return res.json();
    },
    onSuccess: (data, item) => {
      const name = data?.result?.name ?? item.name;
      toast.success(item.type === "folder" ? "Folder restored" : "File restored", {
        description:
          name === item.name
            ? `${name} is back in ${item.folderName ?? "All folders"}.`
            : `Restored as ${name} because the original name is in use.`,
      });
    },
    onError: (error, item) => {
      const message = getErrorMessage(error, `Failed to restore ${item.type}`);
      console.error(message);
      toast.error(message);
    },
    onSettled: () => invalidateSourceFiles(queryClient),
  });
}
