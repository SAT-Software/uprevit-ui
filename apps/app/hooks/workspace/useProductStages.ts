import { useGetWorkspace } from "@/hooks/workspace/useGetWorkspace";
import type { ProductStage, Workspace } from "@/types/workspace";

const NO_STAGES: ProductStage[] = [];

export function useProductStages() {
  const { data, isPending, isLoadingError } = useGetWorkspace();
  const workspace = data?.workspace as Workspace | undefined;
  return {
    stages: workspace?.productStages ?? NO_STAGES,
    revision: workspace?.productStagesRevision ?? 0,
    isPending,
    isLoadingError,
  };
}
