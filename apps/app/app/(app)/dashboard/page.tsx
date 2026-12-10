"use client";

import { DashboardDueInvoiceNotice } from "@/features/billing/DueInvoiceBanner";
import { DashboardHero } from "@/features/workspace/dashboard/DashboardHero";
import DashboardDepartmentsCard from "@/features/workspace/dashboard/DashboardDepartmentsCard";
import DashboardProductsTable from "@/features/workspace/dashboard/DashboardProductsTable";
import DashboardProjectsCard from "@/features/workspace/dashboard/DashboardProjectsCard";
import { DashboardStats } from "@/features/workspace/dashboard/DashboardStats";
import { useGetDashboardStats } from "@/hooks/dashboard/useGetDashboardStats";

function DashboardPage() {
  const { data, isPending, isError, refetch } = useGetDashboardStats();
  const stats = data?.data;
  const retry = () => refetch();

  return (
    <div className="flex min-w-0 flex-col">
      <DashboardHero
        stats={stats}
        isLoading={isPending}
        isError={isError && !stats}
        onRetry={retry}
      />
      <div className="flex min-w-0 flex-col gap-3 px-5 pt-4 pb-5">
        <DashboardDueInvoiceNotice />
        <DashboardStats
          stats={stats}
          isLoading={isPending}
          isError={isError && !stats}
          onRetry={retry}
        />
        <div className="flex min-w-0 flex-col gap-3 min-[1200px]:flex-row">
          <DashboardDepartmentsCard />
          <DashboardProjectsCard
            hasDepartments={stats ? stats.total_departments > 0 : true}
          />
        </div>
        <DashboardProductsTable />
      </div>
    </div>
  );
}

export default DashboardPage;
