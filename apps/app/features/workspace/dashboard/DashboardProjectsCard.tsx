"use client";

import type { ProjectProps } from "@/features/workspace/common/ProjectCard";
import ProjectCreateDialog from "@/features/workspace/projects/ProjectCreateDialog";
import { useGetAllProjects } from "@/hooks/project/useGetAllProjects";
import { KanbanIcon } from "@hugeicons/core-free-icons";
import { Button } from "@uprevit/ui/components/ui/button";
import {
  DASHBOARD_LIST_LIMIT,
  DashboardListCard,
  type DashboardListItem,
} from "./DashboardListCard";
import { pluralize } from "@/utils/pluralize";

type DashboardProject = ProjectProps & {
  department?: { _id: string; department_name: string } | null;
  productCount?: number;
};

function toListItem(project: DashboardProject): DashboardListItem {
  const products = pluralize(project.productCount ?? 0, "product");
  const departmentName = project.department?.department_name;

  return {
    id: project._id,
    href: `/projects/${project._id}`,
    title: project.project_name,
    subtitle: departmentName ? `${departmentName} · ${products}` : products,
    image: project.image,
    users: project.users ?? [],
  };
}

export default function DashboardProjectsCard({
  hasDepartments = true,
}: {
  hasDepartments?: boolean;
}) {
  const { data, isPending, isError, refetch } = useGetAllProjects({
    limit: DASHBOARD_LIST_LIMIT,
    sort: "actionAt",
    order: "desc",
  });
  const projects: DashboardProject[] = data?.result?.projects ?? [];

  return (
    <DashboardListCard
      title="Projects"
      href="/projects"
      icon={KanbanIcon}
      location="Project"
      items={projects.map(toListItem)}
      isLoading={isPending}
      isError={isError && !data}
      onRetry={() => refetch()}
      emptyTitle="No projects yet"
      emptyDescription="Add a project once you have a department."
      emptyAction={
        hasDepartments ? (
          <ProjectCreateDialog />
        ) : (
          <Button variant="outline" size="sm" disabled>
            Add project
          </Button>
        )
      }
    />
  );
}
