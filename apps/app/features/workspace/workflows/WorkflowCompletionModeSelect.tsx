import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@uprevit/ui/components/ui/select";
import type { WorkflowCompletionMode } from "@/types/workflow";
import { WORKFLOW_COMPLETION_MODE_OPTIONS } from "@/utils/workflow/workflow-labels";

export function WorkflowCompletionModeSelect({
  id,
  value,
  disabled,
  onValueChange,
  showDescription = true,
}: {
  id?: string;
  value: WorkflowCompletionMode;
  disabled?: boolean;
  onValueChange: (value: WorkflowCompletionMode) => void;
  showDescription?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Select
        value={value}
        disabled={disabled}
        onValueChange={(next) => onValueChange(next as WorkflowCompletionMode)}
      >
        <SelectTrigger id={id} size="md" className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {WORKFLOW_COMPLETION_MODE_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {showDescription ? (
        <p className="text-label leading-4 text-muted-foreground">
          {
            WORKFLOW_COMPLETION_MODE_OPTIONS.find(
              (option) => option.value === value,
            )?.description
          }
        </p>
      ) : null}
    </div>
  );
}
