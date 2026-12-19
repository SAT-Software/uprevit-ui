"use client";

import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import { Input } from "@uprevit/ui/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@uprevit/ui/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { cn } from "@uprevit/ui/lib/utils";
import {
  WORKFLOW_SEARCH_FIELDS,
  WORKFLOW_SEARCH_OPERATORS,
  getWorkflowSearchField,
} from "@/data/workflow-search-config";
import type { ConditionRowRenderProps } from "@/features/workspace/reports/components/QueryBuilder/QueryBuilder";
import type {
  WorkflowSearchCondition,
  WorkflowSearchField,
  WorkflowSearchOperator,
  WorkflowStatus,
} from "@/types/workflow";

export const NO_VALUE_OPERATORS: WorkflowSearchOperator[] = [
  "exists",
  "not_exists",
];

const STATUS_DOT_CLASSES: Record<WorkflowStatus, string> = {
  draft: "bg-stage-draft",
  in_review: "bg-stage-review",
  ready_to_complete: "bg-stage-submitted",
  completed: "bg-stage-released",
  rejected: "bg-destructive",
  cancelled: "ring-[1.5px] ring-inset ring-faint-foreground",
};

export function WorkflowSearchConditionRow({
  condition,
  position,
  logic,
  onLogicChange,
  onUpdate,
  onRemove,
}: ConditionRowRenderProps<WorkflowSearchCondition> & {
  condition: WorkflowSearchCondition;
  logic?: "AND" | "OR";
  onLogicChange?: (next: "AND" | "OR") => void;
}) {
  const field = getWorkflowSearchField(condition.field);
  const operators = field ? WORKFLOW_SEARCH_OPERATORS[field.type] : [];
  const needsValue = !NO_VALUE_OPERATORS.includes(condition.operator);
  const currentLogic = logic ?? "AND";

  const handleFieldChange = (key: string) => {
    const nextField = getWorkflowSearchField(key);
    if (!nextField) return;
    onUpdate({
      field: key as WorkflowSearchField,
      operator: WORKFLOW_SEARCH_OPERATORS[nextField.type][0].value,
      value: "",
    });
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex w-[52px] shrink-0 justify-end">
        {position === 1 ? (
          <span className="text-[12.5px] leading-4 font-medium text-muted-foreground">
            Where
          </span>
        ) : onLogicChange ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={() =>
                  onLogicChange(currentLogic === "AND" ? "OR" : "AND")
                }
                className="inline-flex h-7 cursor-pointer items-center rounded-md px-1.5 text-[12.5px] leading-4 font-medium text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {currentLogic.toLowerCase()}
              </button>
            </TooltipTrigger>
            <TooltipContent>
              Switch to {currentLogic === "AND" ? "OR" : "AND"}
            </TooltipContent>
          </Tooltip>
        ) : (
          <span className="text-[12.5px] leading-4 font-medium text-muted-foreground">
            {currentLogic.toLowerCase()}
          </span>
        )}
      </div>

      <Select value={condition.field} onValueChange={handleFieldChange}>
        <SelectTrigger
          className="h-8 w-[180px] shrink-0 rounded-[7px] px-2.5 text-body-s shadow-[0_1px_2px_rgb(0_0_0/0.04)] [&>span]:truncate"
          aria-label={`Condition ${position} field`}
        >
          <SelectValue placeholder="Select field" />
        </SelectTrigger>
        <SelectContent>
          {WORKFLOW_SEARCH_FIELDS.map((option) => (
            <SelectItem key={option.key} value={option.key}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={condition.operator}
        onValueChange={(value) =>
          onUpdate({ operator: value as WorkflowSearchOperator })
        }
        disabled={!field}
      >
        <SelectTrigger
          className="h-8 w-[150px] shrink-0 rounded-[7px] px-2.5 text-body-s shadow-[0_1px_2px_rgb(0_0_0/0.04)] [&>span]:truncate"
          aria-label={`Condition ${position} operator`}
        >
          <SelectValue placeholder="Operator" />
        </SelectTrigger>
        <SelectContent>
          {operators.map((operator) => (
            <SelectItem key={operator.value} value={operator.value}>
              {operator.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {needsValue ? (
        field?.type === "select" ? (
          <Select
            value={condition.value}
            onValueChange={(value) => onUpdate({ value })}
          >
            <SelectTrigger
              className="h-8 min-w-[180px] flex-1 rounded-[7px] px-2.5 text-body-s shadow-[0_1px_2px_rgb(0_0_0/0.04)]"
              aria-label={`Condition ${position} value`}
            >
              <SelectValue placeholder="Select value" />
            </SelectTrigger>
            <SelectContent>
              {field.options?.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  <span className="flex items-center gap-2">
                    {field.key === "status" &&
                    option.value in STATUS_DOT_CLASSES ? (
                      <span
                        aria-hidden="true"
                        className={cn(
                          "size-1.5 shrink-0 rounded-full",
                          STATUS_DOT_CLASSES[option.value as WorkflowStatus],
                        )}
                      />
                    ) : null}
                    <span>{option.label}</span>
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : (
          <Input
            type={field?.type === "date" ? "date" : "text"}
            placeholder={field?.placeholder ?? "Enter value…"}
            value={condition.value}
            onChange={(event) => onUpdate({ value: event.target.value })}
            disabled={!field}
            aria-label={`Condition ${position} value`}
            className="h-8 min-w-[180px] flex-1 rounded-[7px] border-border bg-card px-2.5 text-body-s shadow-[0_1px_2px_rgb(0_0_0/0.04)] dark:border-edge-3 dark:bg-surface-2"
          />
        )
      ) : (
        <div className="min-w-[180px] flex-1" />
      )}

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={onRemove}
            className="size-8 shrink-0 rounded-[7px] text-icon hover:bg-surface-hover hover:text-destructive"
            aria-label="Remove condition"
          >
            <Icon icon={Cancel01Icon} size={15} strokeWidth={1.75} />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Remove condition</TooltipContent>
      </Tooltip>
    </div>
  );
}
