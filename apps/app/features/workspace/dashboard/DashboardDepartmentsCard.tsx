"use client";

import CreateDepartmentDialog from "@/features/workspace/departments/CreateDepartmentDialog";
import type { DepartmentsProps } from "@/features/workspace/common/DepartmentCard";
import { useGetAllDepartments } from "@/hooks/department/useGetAllDepartments";
import { NewOfficeIcon } from "@hugeicons/core-free-icons";
import { Button } from "@uprevit/ui/components/ui/button";
import {
  DASHBOARD_LIST_LIMIT,
  DashboardListCard,
  type DashboardListItem,
} from "./DashboardListCard";
import { pluralize } from "@/utils/pluralize";

type DashboardDepartment = DepartmentsProps & {
  projectCount?: number;
  productCount?: number;
};

function toListItem(department: DashboardDepartment): DashboardListItem {
  return {
    id: department._id,
    href: `/departments/${department._id}`,
    title: department.department_name,
    subtitle: `${pluralize(department.projectCount ?? 0, "project")} · ${pluralize(department.productCount ?? 0, "product")}`,
    image: department.image,
    users: department.users ?? [],
  };
}

export default function DashboardDepartmentsCard() {
  const { data, isPending, isError, refetch } = useGetAllDepartments({
    limit: DASHBOARD_LIST_LIMIT,
    sort: "actionAt",
    order: "desc",
  });
  const departments: DashboardDepartment[] = data?.result?.departments ?? [];

  return (
    <DashboardListCard
      title="Departments"
      href="/departments"
      icon={NewOfficeIcon}
      location="Department"
      items={departments.map(toListItem)}
      isLoading={isPending}
      isError={isError && !data}
      onRetry={() => refetch()}
      emptyTitle="No departments yet"
      emptyDescription="Group products the way your company is organised."
      emptyAction={
        <CreateDepartmentDialog
          trigger={
            <Button
              size="sm"
              className="bg-foreground text-background hover:bg-foreground/90"
            >
              Create department
            </Button>
          }
        />
      }
    />
  );
}
