"use client";

import {
  Add01Icon,
  ArrowDown01Icon,
  ArrowUp01Icon,
  FilterIcon,
  InformationCircleIcon,
} from "@hugeicons/core-free-icons";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import { cn } from "@uprevit/ui/lib/utils";
import type { ReactNode } from "react";
import { NEUTRAL_BADGE_SURFACE } from "@/components/common/ProductStatusBadge";
import {
  SECONDARY_ACTION_CLASS,
  WORKSPACE_PANEL_CLASS,
} from "@/features/workspace/common/WorkspaceListPrimitives";
import { pluralize } from "@/utils/pluralize";
import { LogicToggle } from "./LogicToggle";

type BaseCondition = { id: string; logic?: "AND" | "OR" };

export type ConditionRowRenderProps<T> = {
  position: number;
  onUpdate: (updates: Partial<Omit<T, "id">>) => void;
  onRemove: () => void;
};

export interface QueryBuilderProps<T extends BaseCondition> {
  conditions: T[];
  conditionLogic: "AND" | "OR";
  loadedQueryName?: string | null;
  onAddCondition: () => void;
  onLoadSavedQuery: () => void;
  onUpdateCondition: (id: string, updates: Partial<Omit<T, "id">>) => void;
  onRemoveCondition: (id: string) => void;
  onConditionLogicChange: (id: string, logic: "AND" | "OR") => void;
  renderCondition: (condition: T, props: ConditionRowRenderProps<T>) => ReactNode;
  describeCondition?: (condition: T) => string;
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  maxConditions?: number;
}

const SUMMARY_LIMIT = 4;
const COLLAPSE_TRANSITION = { duration: 0.24, ease: [0.22, 1, 0.36, 1] } as const;

function Collapsible({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={COLLAPSE_TRANSITION}
      className="overflow-hidden"
    >
      {children}
    </motion.div>
  );
}

export function QueryBuilder<T extends BaseCondition>({
  conditions,
  conditionLogic,
  loadedQueryName,
  onAddCondition,
  onLoadSavedQuery,
  onUpdateCondition,
  onRemoveCondition,
  onConditionLogicChange,
  renderCondition,
  describeCondition,
  collapsed = false,
  onCollapsedChange,
  maxConditions = 10,
}: QueryBuilderProps<T>) {
  const canAddMore = conditions.length < maxConditions;
  const isCollapsed = collapsed && conditions.length > 0;
  const hiddenCount = conditions.length - SUMMARY_LIMIT;

  const summary = (
    <button
      type="button"
      onClick={() => onCollapsedChange?.(false)}
      className="flex w-full flex-wrap items-center gap-1.5 px-[18px] py-3 text-left outline-none transition-colors duration-150 ease-out hover:bg-subtle focus-visible:bg-subtle"
    >
      {conditions.slice(0, SUMMARY_LIMIT).map((condition, index) => (
        <span key={condition.id} className="flex min-w-0 items-center gap-1.5">
          {index > 0 ? (
            <span className="text-caption leading-[14px] font-semibold text-faint-foreground">
              {condition.logic || conditionLogic}
            </span>
          ) : null}
          <span
            className={cn(
              NEUTRAL_BADGE_SURFACE,
              "max-w-72 truncate rounded-sm px-2 py-[3px] text-label leading-4 font-medium",
            )}
          >
            {describeCondition?.(condition) ?? `Condition ${index + 1}`}
          </span>
        </span>
      ))}
      {hiddenCount > 0 ? (
        <span className="text-label leading-4 font-medium text-muted-foreground">
          +{hiddenCount} more
        </span>
      ) : null}
    </button>
  );

  const editor =
    conditions.length === 0 ? (
      <div className="p-[18px]">
        <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-stroke-strong bg-subtle px-6 py-10 text-center">
          <div className="flex size-[42px] items-center justify-center rounded-lg bg-card text-icon shadow-[inset_0_0_0_1px_var(--stroke-primary),0_1px_2px_rgb(0_0_0/0.04)]">
            <Icon icon={FilterIcon} size={18} strokeWidth={1.75} />
          </div>
          <div className="flex flex-col items-center gap-1">
            <p className="text-body-m leading-5 font-medium text-foreground">
              No conditions added yet
            </p>
            <p className="text-body-s leading-[18px] text-muted-foreground">
              Add conditions to filter and search products across attributes,
              compliance, and tabs.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <Button
              type="button"
              variant="outline"
              onClick={onAddCondition}
              className={cn(SECONDARY_ACTION_CLASS, "h-8 gap-1.5 rounded-[7px]")}
            >
              <Icon icon={Add01Icon} size={14} strokeWidth={2} />
              Add first condition
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={onLoadSavedQuery}
              className="h-8 rounded-[7px] px-2.5 text-[12.5px] font-medium text-muted-foreground hover:bg-surface-hover hover:text-foreground"
            >
              or load a saved query
            </Button>
          </div>
        </div>
      </div>
    ) : (
      <>
        <div className="flex flex-col gap-2 px-[18px] py-3.5">
          {conditions.map((condition, index) => (
            <div key={condition.id} className="flex flex-col gap-2">
              {renderCondition(condition, {
                position: index + 1,
                onUpdate: (updates) => onUpdateCondition(condition.id, updates),
                onRemove: () => onRemoveCondition(condition.id),
              })}
              {index < conditions.length - 1 ? (
                <LogicToggle
                  value={conditions[index + 1].logic || conditionLogic}
                  onChange={(logic) =>
                    onConditionLogicChange(conditions[index + 1].id, logic)
                  }
                />
              ) : null}
            </div>
          ))}
        </div>
        <div className="flex min-h-12 shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-separator bg-subtle px-[18px] py-2">
          <div className="flex items-center gap-2.5">
            <Button
              type="button"
              variant="outline"
              onClick={onAddCondition}
              disabled={!canAddMore}
              className="h-[30px] gap-1.5 rounded-[7px] border-dashed border-stroke-strong bg-card px-[11px] text-[12.5px] font-medium text-foreground shadow-none hover:bg-surface-hover [&_svg]:text-fg-secondary"
            >
              <Icon icon={Add01Icon} size={13} strokeWidth={2} />
              Add condition
            </Button>
            {canAddMore ? null : (
              <span className="text-label leading-4 text-muted-foreground">
                Limit of {maxConditions} conditions reached
              </span>
            )}
          </div>
          <span className="flex items-center gap-1.5 text-label leading-4 text-muted-foreground">
            <Icon
              icon={InformationCircleIcon}
              size={13}
              strokeWidth={1.75}
              className="shrink-0 text-faint-foreground"
            />
            Queries match products across active and archived records unless
            filtered.
          </span>
        </div>
      </>
    );


  return (
    <section className={cn(WORKSPACE_PANEL_CLASS, "flex shrink-0 flex-col")}>
      <div className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-separator px-[18px]">
        <div className="flex items-baseline gap-2">
          <h2 className="font-sans text-[15px] leading-5 font-medium text-foreground">
            Query conditions
          </h2>
          <span className="text-[12.5px] leading-4 text-muted-foreground tabular-nums">
            {pluralize(conditions.length, "condition")}
          </span>
        </div>
        <div className="flex min-w-0 items-center gap-2">
          {loadedQueryName ? (
            <span
              className={cn(
                NEUTRAL_BADGE_SURFACE,
                "inline-flex min-w-0 items-center gap-1.5 rounded-sm px-2 py-[3px] text-[11.5px] leading-[14px] font-medium",
              )}
            >
              <span className="size-1.5 shrink-0 rounded-full bg-faint-foreground" />
              <span className="truncate">{loadedQueryName}</span>
            </span>
          ) : null}
          {onCollapsedChange && conditions.length > 0 ? (
            <Button
              type="button"
              variant="ghost"
              aria-expanded={!isCollapsed}
              onClick={() => onCollapsedChange(!isCollapsed)}
              className="h-7 shrink-0 gap-1.5 rounded-[7px] px-2 text-[12.5px] font-medium text-muted-foreground hover:bg-surface-hover hover:text-foreground [&_svg]:text-faint-foreground"
            >
              <Icon
                icon={isCollapsed ? ArrowDown01Icon : ArrowUp01Icon}
                size={14}
                strokeWidth={1.75}
              />
              {isCollapsed ? "Edit conditions" : "Collapse"}
            </Button>
          ) : null}
        </div>
      </div>

      <MotionConfig reducedMotion="user">
        <AnimatePresence initial={false}>
          {isCollapsed ? (
            <Collapsible key="summary">{summary}</Collapsible>
          ) : (
            <Collapsible key="editor">{editor}</Collapsible>
          )}
        </AnimatePresence>
      </MotionConfig>
    </section>
  );
}
