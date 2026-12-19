import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "react-oidc-context";
import { toast } from "sonner";
import { getErrorMessage, getResponseError } from "@/lib/api-error";

export function useRestoreDepartment() {
  const queryClient = useQueryClient();
  const auth = useAuth();

  return useMutation({
    mutationFn: async (input: string | { id: string; name?: string }) => {
      const departmentId = typeof input === "string" ? input : input.id;
      const accessToken = auth.user?.access_token;
      if (!accessToken) {
        throw new Error("User is not authenticated");
      }

      const res = await fetch(`/api/departments/${departmentId}`, {
        method: "PATCH",
        body: JSON.stringify({ isArchived: false }),
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      });
      if (!res.ok) {
        throw await getResponseError(res, "Failed to restore department");
      }
      return res.json().catch(() => null);
    },
    onSuccess: (_data, variables) => {
      const name = typeof variables === "string" ? undefined : variables.name;
      toast.success("Department restored", {
        description: name
          ? `${name} has been moved back to Departments.`
          : "The department has been moved back to Departments.",
      });
      queryClient.invalidateQueries({ queryKey: ["all-departments"] });
      queryClient.invalidateQueries({ queryKey: ["departments-infinite"] });
      queryClient.invalidateQueries({ queryKey: ["projects-infinite"] });
      queryClient.invalidateQueries({ queryKey: ["archived-departments"] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, "Failed to restore department");
      console.error(message);
      toast.error(message);
    },
  });
}
