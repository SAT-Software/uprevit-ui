"use client";

import { PanelState } from "@/components/common/PanelState";
import Link from "next/link";
import { useState } from "react";
import { NewOfficeIcon } from "@hugeicons/core-free-icons";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import { cn } from "@uprevit/ui/lib/utils";
import { PIPELINE_STATUSES, STAGE_META } from "@/data/analytics-config";
import {
  AnalyticsAxis,
  AnalyticsHoverCard,
  AnalyticsHoverRow,
  AnalyticsLegendItem,
  AnalyticsPanel,
  AnalyticsShowMore,
  axisTicks,
  percentOf,
} from "@/features/workspace/analytics/AnalyticsPrimitives";
import type { AnalyticsData } from "@/types/analytics";

const PAGE_SIZE = 10;
const LOADING_WIDTHS = ["92%", "70%", "49%", "38%", "26%"];
const NAME_CLASS =
  "w-[156px] shrink-0 truncate text-right text-[12.5px] leading-4 text-foreground";

export function AnalyticsDepartmentsChart({
  data = [],
  isLoading,
}: {
  data?: AnalyticsData["departments"];
  isLoading: boolean;
}) {
  const [visible, setVisible] = useState(PAGE_SIZE);
  const rows = data.slice(0, visible);
  const ticks = axisTicks(data[0]?.total ?? 0, 5);
  const scale = ticks[ticks.length - 1];

  return (
    <AnalyticsPanel
      title="Departments by status"
      info="Products in each department, split by status. Click a department to open it."
      aside={PIPELINE_STATUSES.map((status) => (
        <AnalyticsLegendItem
          key={status}
          label={STAGE_META[status].label}
          swatch={STAGE_META[status].swatch}
        />
      ))}
      footer={
        <AnalyticsShowMore
          total={data.length}
          visible={visible}
          step={PAGE_SIZE}
          noun="departments"
          onChange={setVisible}
        />
      }
    >
      {!isLoading && !rows.length ? (
        <PanelState
          icon={NewOfficeIcon}
          title="No department activity"
          description="Departments appear here once they have products."
        />
      ) : (
        <div className="flex flex-col gap-3.5 px-[18px] pt-[18px] pb-4">
          <ul className="flex flex-col gap-3.5">
            {isLoading
              ? LOADING_WIDTHS.map((width) => (
                  <li key={width} className="flex items-center gap-3.5">
                    <span className={NAME_CLASS}>
                      <Skeleton className="ml-auto h-3 w-24" />
                    </span>
                    <Skeleton className="h-6 rounded-tile" style={{ width }} />
                  </li>
                ))
              : rows.map((row) => (
                  <li key={row.department_id}>
                    <AnalyticsHoverCard
                      trigger={
                        <Link
                          href={`/departments/${row.department_id}`}
                          className="group flex items-center gap-3.5 rounded-[5px] outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <span className={NAME_CLASS}>{row.name}</span>
                          <span className="relative mr-8 flex h-6 flex-1 items-center gap-2">
                            <span
                              className="flex h-6 min-w-1 gap-0.5 transition-[filter] duration-150 ease-out group-hover:brightness-95 dark:group-hover:brightness-110"
                              style={{ width: percentOf(row.total, scale) }}
                            >
                              {PIPELINE_STATUSES.filter((status) => row[status]).map(
                                (status) => (
                                  <span
                                    key={status}
                                    className={cn(
                                      "h-full min-w-0.5 rounded-tile",
                                      STAGE_META[status].swatch,
                                    )}
                                    style={{ flexGrow: row[status], flexBasis: 0 }}
                                  />
                                ),
                              )}
                            </span>
                            <span className="text-label leading-4 font-medium text-foreground tabular-nums">
                              {row.total}
                            </span>
                          </span>
                        </Link>
                      }
                    >
                      <div className="flex items-center justify-between gap-4">
                        <span className="truncate text-[12.5px] leading-4 font-semibold text-foreground">
                          {row.name}
                        </span>
                        <span className="shrink-0 text-[11.5px] leading-[14px] font-medium text-muted-foreground tabular-nums">
                          {row.total} total
                        </span>
                      </div>
                      <div className="flex flex-col gap-1">
                        {PIPELINE_STATUSES.map((status) => (
                          <AnalyticsHoverRow
                            key={status}
                            label={STAGE_META[status].label}
                            swatch={STAGE_META[status].swatch}
                            value={row[status]}
                          />
                        ))}
                      </div>
                    </AnalyticsHoverCard>
                  </li>
                ))}
          </ul>
          <AnalyticsAxis
            ticks={ticks}
            className={cn("ml-[170px] mr-8", isLoading && "invisible")}
          />
        </div>
      )}
    </AnalyticsPanel>
  );
}
