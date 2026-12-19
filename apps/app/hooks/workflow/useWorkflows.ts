import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { AuthContextProps, useAuth } from "react-oidc-context";
import { toast } from "sonner";
import { getErrorMessage, getResponseError } from "@/lib/api-error";
import type {
  GetWorkflowsResponse,
  UpdateWorkflowInput,
  Workflow,
  WorkflowCompletionMode,
  WorkflowDecisionInput,
  WorkflowDetail,
  WorkflowDiscussionItem,
  WorkflowDiscussionKind,
  WorkflowDiscussionScope,
  WorkflowEvent,
  WorkflowReadinessCheck,
  WorkflowSearchCondition,
  WorkflowStatus,
  WorkflowView,
} from "@/types/workflow";

const WORKFLOWS_QUERY_KEY = ["workflows"];
const ACTIVE_POLL_INTERVAL_MS = 30_000;
const LIST_POLL_INTERVAL_MS = 60_000;
const ATTACHMENT_URL_REFRESH_MS = 60 * 60_000;

const isActiveWorkflow = (status?: WorkflowStatus) =>
  status === "in_review" || status === "ready_to_complete";
const PRODUCT_QUERY_KEYS = [
  ["all-products"],
  ["products-infinite"],
  ["product-tab-data"],
  ["product-versions-infinite"],
  ["all-bookmarked-products"],
  ["products-in-bookmark-folder"],
];

export type WorkflowListParams = {
  view: WorkflowView;
  page: number;
  limit: number;
  search?: string;
  status?: WorkflowStatus | "in_progress";
  productLineageId?: string;
};

async function workflowRequest<T>(
  path: string,
  auth: AuthContextProps,
  fallbackMessage: string,
  init?: RequestInit,
): Promise<T> {
  const res = await fetch(`/api/workflows${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${auth.user?.access_token}`,
      "Content-Type": "application/json",
    },
  });
  if (!res.ok) {
    throw await getResponseError(res, fallbackMessage);
  }
  return res.json();
}

export function useWorkflows(params: WorkflowListParams, enabled = true) {
  const auth = useAuth();

  return useQuery({
    queryKey: [...WORKFLOWS_QUERY_KEY, "list", params],
    queryFn: async ({ signal }) => {
      const { page, limit, status } = params;
      const fetchPage = (
        filter: WorkflowStatus | undefined,
        pageNumber: number,
        size: number,
      ) => {
        const search = new URLSearchParams({
          view: params.view,
          page: String(pageNumber),
          limit: String(size),
        });
        if (params.search) search.set("search", params.search);
        if (filter) search.set("status", filter);
        if (params.productLineageId)
          search.set("productLineageId", params.productLineageId);

        return workflowRequest<GetWorkflowsResponse>(
          `?${search}`,
          auth,
          "Failed to fetch workflows",
          { signal },
        );
      };
      if (status !== "in_progress") return fetchPage(status, page, limit);

      const end = page * limit;
      const fetchThroughPage = async (filter: WorkflowStatus) => {
        const size = Math.min(end, 100);
        const { result } = await fetchPage(filter, 1, size);
        const { totalCount } = result.pagination;
        const workflows = [...result.workflows];
        for (let i = 2; (i - 1) * size < Math.min(totalCount, end); i++) {
          const next = await fetchPage(filter, i, size);
          workflows.push(...next.result.workflows);
        }
        return { workflows, totalCount };
      };
      const [review, ready] = await Promise.all([
        fetchThroughPage("in_review"),
        fetchThroughPage("ready_to_complete"),
      ]);
      const totalCount = review.totalCount + ready.totalCount;
      const totalPages = Math.ceil(totalCount / limit);
      const workflows = [...review.workflows, ...ready.workflows].sort(
        (a, b) =>
          Date.parse(b.dates.createdAt) - Date.parse(a.dates.createdAt) ||
          b._id.localeCompare(a._id),
      );
      return {
        result: {
          workflows: workflows.slice(end - limit, end),
          pagination: {
            currentPage: page,
            totalPages,
            totalCount,
            limit,
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1,
          },
        },
      };
    },
    placeholderData: keepPreviousData,
    enabled: auth.isAuthenticated && enabled,
    refetchInterval: LIST_POLL_INTERVAL_MS,
  });
}

export type WorkflowSearchRequest = {
  conditions: Omit<WorkflowSearchCondition, "id">[];
  page: number;
  limit: number;
};

export function useWorkflowSearch(request: WorkflowSearchRequest | null) {
  const auth = useAuth();

  return useQuery({
    queryKey: [...WORKFLOWS_QUERY_KEY, "search", request],
    queryFn: ({ signal }) =>
      workflowRequest<GetWorkflowsResponse>(
        "/query",
        auth,
        "Failed to search workflows",
        {
          method: "POST",
          body: JSON.stringify({
            conditions: request!.conditions,
            pagination: { page: request!.page, limit: request!.limit },
          }),
          signal,
        },
      ),
    placeholderData: keepPreviousData,
    staleTime: 0,
    enabled: auth.isAuthenticated && !!request,
  });
}

export function useWorkflow(workflowId: string) {
  const auth = useAuth();

  return useQuery({
    queryKey: [...WORKFLOWS_QUERY_KEY, "detail", workflowId],
    queryFn: ({ signal }) =>
      workflowRequest<{ workflow: WorkflowDetail }>(
        `/${workflowId}`,
        auth,
        "Failed to fetch workflow",
        { signal },
      ),
    enabled: auth.isAuthenticated && !!workflowId,
    refetchInterval: (query) =>
      isActiveWorkflow(query.state.data?.workflow.status)
        ? ACTIVE_POLL_INTERVAL_MS
        : false,
  });
}

export function useWorkflowReadiness(workflowId: string, enabled = true) {
  const auth = useAuth();

  return useQuery({
    queryKey: [...WORKFLOWS_QUERY_KEY, "readiness", workflowId],
    queryFn: ({ signal }) =>
      workflowRequest<{
        readiness: { ready: boolean; checks: WorkflowReadinessCheck[] };
      }>(`/${workflowId}/readiness`, auth, "Failed to check readiness", {
        signal,
      }),
    enabled: auth.isAuthenticated && !!workflowId && enabled,
  });
}

export function useCreateWorkflow() {
  const queryClient = useQueryClient();
  const auth = useAuth();

  return useMutation({
    mutationFn: (body: {
      name: string;
      description: string;
      completionMode: WorkflowCompletionMode;
    }) =>
      workflowRequest<{ workflow: Workflow }>(
        "",
        auth,
        "Failed to create workflow",
        { method: "POST", body: JSON.stringify(body) },
      ),
    onSuccess: ({ workflow }) => {
      toast.success(`Workflow ${workflow.numberLabel} created`);
      queryClient.invalidateQueries({ queryKey: WORKFLOWS_QUERY_KEY });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Failed to create workflow"));
    },
  });
}

export function useUpdateWorkflow(workflowId: string) {
  const queryClient = useQueryClient();
  const auth = useAuth();

  return useMutation({
    mutationFn: (body: UpdateWorkflowInput) =>
      workflowRequest<{ workflow: Workflow }>(
        `/${workflowId}`,
        auth,
        "Failed to update workflow",
        { method: "PATCH", body: JSON.stringify(body) },
      ),
    onError: (error) => {
      toast.error(getErrorMessage(error, "Failed to update workflow"));
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: WORKFLOWS_QUERY_KEY });
    },
  });
}

export function useDeleteWorkflow() {
  const queryClient = useQueryClient();
  const auth = useAuth();

  return useMutation({
    mutationFn: (workflowId: string) =>
      workflowRequest(`/${workflowId}`, auth, "Failed to delete workflow", {
        method: "DELETE",
      }),
    onSuccess: () => {
      toast.success("Workflow draft deleted");
      queryClient.invalidateQueries({
        queryKey: [...WORKFLOWS_QUERY_KEY, "list"],
      });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Failed to delete workflow"));
    },
  });
}

export function useWorkflowHistory(
  workflowId: string,
  status: WorkflowStatus,
) {
  const auth = useAuth();

  return useQuery({
    queryKey: [...WORKFLOWS_QUERY_KEY, "history", workflowId, status],
    queryFn: ({ signal }) =>
      workflowRequest<{ events: WorkflowEvent[] }>(
        `/${workflowId}/history`,
        auth,
        "Failed to fetch workflow history",
        { signal },
      ),
    placeholderData: keepPreviousData,
    enabled: auth.isAuthenticated && !!workflowId && status !== "draft",
    refetchInterval: isActiveWorkflow(status) ? ACTIVE_POLL_INTERVAL_MS : false,
  });
}

function useWorkflowAction<TVariables>(
  workflowId: string,
  request: (variables: TVariables) => { path: string; body: unknown },
  messages: {
    success: (variables: TVariables, workflow: Workflow) => string;
    error: string;
  },
) {
  const queryClient = useQueryClient();
  const auth = useAuth();

  return useMutation({
    mutationFn: (variables: TVariables) => {
      const { path, body } = request(variables);
      return workflowRequest<{ workflow: Workflow }>(
        `/${workflowId}${path}`,
        auth,
        messages.error,
        { method: "POST", body: JSON.stringify(body) },
      );
    },
    onSuccess: ({ workflow }, variables) => {
      toast.success(messages.success(variables, workflow));
      for (const queryKey of PRODUCT_QUERY_KEYS) {
        queryClient.invalidateQueries({ queryKey });
      }
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, messages.error));
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: WORKFLOWS_QUERY_KEY });
    },
  });
}

export function useStartWorkflow(workflowId: string) {
  return useWorkflowAction(
    workflowId,
    () => ({ path: "/start", body: {} }),
    { success: () => "Workflow started", error: "Failed to start workflow" },
  );
}

export function useDecideWorkflowAssignment(
  workflowId: string,
  { approveAgain = false }: { approveAgain?: boolean } = {},
) {
  return useWorkflowAction(
    workflowId,
    ({
      assignmentId,
      ...body
    }: WorkflowDecisionInput & { assignmentId: string }) => ({
      path: `/assignments/${assignmentId}/decision`,
      body,
    }),
    {
      success: ({ decision }, workflow) =>
        approveAgain
          ? "Approved again on the latest content"
          : decision === "reject"
          ? "Workflow rejected"
          : decision === "request_changes"
            ? "Changes requested"
            : workflow.status === "completed"
              ? "Approved. The workflow is complete and its Products are Released"
              : workflow.status === "ready_to_complete"
                ? "Approved. The workflow is ready to complete"
                : "Approved",
      error: "Failed to record decision",
    },
  );
}

export function useReplaceWorkflowApprover(workflowId: string) {
  return useWorkflowAction(
    workflowId,
    ({
      assignmentId,
      ...body
    }: {
      assignmentId: string;
      userId: string;
      reason: string;
    }) => ({ path: `/assignments/${assignmentId}/replace`, body }),
    { success: () => "Approver replaced", error: "Failed to replace approver" },
  );
}

export function useSendWorkflowReminder(workflowId: string) {
  const queryClient = useQueryClient();
  const auth = useAuth();

  return useMutation({
    mutationFn: (body: { assignmentIds: string[]; message?: string }) =>
      workflowRequest<{ notified: string[] }>(
        `/${workflowId}/reminders`,
        auth,
        "Failed to send reminder",
        { method: "POST", body: JSON.stringify(body) },
      ),
    onSuccess: ({ notified }) => {
      toast.success(`Reminder sent to ${notified.join(", ")}`);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Failed to send reminder"));
    },
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: [...WORKFLOWS_QUERY_KEY, "history", workflowId],
      });
    },
  });
}

export function useCancelWorkflow(workflowId: string) {
  return useWorkflowAction(
    workflowId,
    (reason: string) => ({ path: "/cancel", body: { reason } }),
    { success: () => "Workflow cancelled", error: "Failed to cancel workflow" },
  );
}

export function useCompleteWorkflow(workflowId: string) {
  return useWorkflowAction(
    workflowId,
    () => ({ path: "/complete", body: {} }),
    {
      success: () => "Workflow completed. Its Products are Released",
      error: "Failed to complete workflow",
    },
  );
}

export function useWorkflowDiscussion(
  workflowId: string,
  status: WorkflowStatus,
  kind?: WorkflowDiscussionKind,
) {
  const auth = useAuth();

  return useQuery({
    queryKey: [...WORKFLOWS_QUERY_KEY, "discussion", workflowId, status, kind],
    queryFn: ({ signal }) =>
      workflowRequest<{ items: WorkflowDiscussionItem[]; canComment: boolean }>(
        `/${workflowId}/discussion${kind ? `?kind=${kind}` : ""}`,
        auth,
        "Failed to fetch discussion",
        { signal },
      ),
    placeholderData: keepPreviousData,
    enabled: auth.isAuthenticated && !!workflowId && status !== "draft",
    refetchInterval: isActiveWorkflow(status)
      ? ACTIVE_POLL_INTERVAL_MS
      : ATTACHMENT_URL_REFRESH_MS,
  });
}

function useDiscussionMutation<TVariables>(
  workflowId: string,
  request: (variables: TVariables) => { path: string; body: unknown },
  messages: { success: string; error: string },
) {
  const queryClient = useQueryClient();
  const auth = useAuth();

  return useMutation({
    mutationFn: (variables: TVariables) => {
      const { path, body } = request(variables);
      return workflowRequest<{ item: WorkflowDiscussionItem }>(
        `/${workflowId}/discussion${path}`,
        auth,
        messages.error,
        { method: "POST", body: JSON.stringify(body) },
      );
    },
    onSuccess: () => {
      toast.success(messages.success);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, messages.error));
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: WORKFLOWS_QUERY_KEY }),
  });
}

export function useAddWorkflowComment(workflowId: string) {
  return useDiscussionMutation(
    workflowId,
    (body: {
      body: string;
      scope: WorkflowDiscussionScope;
      attachments?: string[];
    }) => ({
      path: "",
      body,
    }),
    { success: "Comment added", error: "Failed to add comment" },
  );
}

export function useReplyToDiscussion(workflowId: string) {
  return useDiscussionMutation(
    workflowId,
    ({
      itemId,
      ...body
    }: {
      itemId: string;
      body: string;
      attachments?: string[];
    }) => ({ path: `/${itemId}/replies`, body }),
    { success: "Reply added", error: "Failed to add reply" },
  );
}

export function useAddressChangeRequest(workflowId: string) {
  return useDiscussionMutation(
    workflowId,
    ({ itemId, note }: { itemId: string; note: string }) => ({
      path: `/${itemId}/address`,
      body: { note },
    }),
    {
      success: "Marked as addressed",
      error: "Failed to address change request",
    },
  );
}
