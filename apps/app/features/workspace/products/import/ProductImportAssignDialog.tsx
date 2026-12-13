"use client";

import { useEffect, useMemo, useState, type UIEvent } from "react";
import { Cancel01Icon, CheckmarkCircle02Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { AppDialogContent } from "@uprevit/ui/components/common/app-dialog";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Dialog } from "@uprevit/ui/components/ui/dialog";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@uprevit/ui/components/ui/command";
import { Spinner } from "@uprevit/ui/components/ui/spinner";
import { cn } from "@uprevit/ui/lib/utils";
import { useGetProjectsInfinite } from "@/hooks/project/useGetProjectsInfinite";
import type { Project } from "@/types/project";
import type { ImportProjectChoice } from "@/types/product-import";

interface ProductImportAssignDialogProps {
  open: boolean;
  count: number;
  onOpenChange: (open: boolean) => void;
  onAssign: (project: ImportProjectChoice) => void;
  onCloseAutoFocus: (event: Event) => void;
}

export function ProductImportAssignDialog({ open, count, onOpenChange, onAssign, onCloseAutoFocus }: ProductImportAssignDialogProps) {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selected, setSelected] = useState<ImportProjectChoice | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search), 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      setSearch("");
      setSelected(null);
    }
    onOpenChange(next);
  };

  const { data, fetchNextPage, hasNextPage, isFetching, isFetchingNextPage, isPending, isError } =
    useGetProjectsInfinite({ enabled: open, search: debouncedSearch });
  const projects = useMemo(
    () => data?.pages.flatMap((page) => (page.result?.projects ?? []) as Project[]) ?? [],
    [data],
  );

  const handleScroll = (event: UIEvent<HTMLDivElement>) => {
    const target = event.currentTarget;
    if (target.scrollTop + target.clientHeight >= target.scrollHeight - 40 && hasNextPage && !isFetching) {
      fetchNextPage();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <AppDialogContent
        title="Assign a project"
        description={`The ${count === 1 ? "selected product goes" : `${count} selected products go`} into this project and its department.`}
        size="md"
        className="z-[110]"
        onCloseAutoFocus={onCloseAutoFocus}
        primaryAction={{
          label: "Assign project",
          icon: CheckmarkCircle02Icon,
          disabled: !selected,
          onClick: () => {
            if (!selected) return;
            onAssign(selected);
            handleOpenChange(false);
          },
        }}
        secondaryAction={{ label: "Cancel", icon: Cancel01Icon }}
      >
        <div className="p-4">
          <Command shouldFilter={false} className="rounded-lg border border-stroke-primary dark:border-edge-2">
            <CommandInput placeholder="Search projects…" value={search} onValueChange={setSearch} aria-label="Search projects" />
            <CommandList onScroll={handleScroll} className="max-h-72 p-1">
              <CommandEmpty>
                {isPending ? "Loading projects…" : isError ? "Projects couldn't be loaded. Close this dialog and try again." : "No project matches your search."}
              </CommandEmpty>
              <CommandGroup>
                {projects.map((project) => {
                  const isSelected = selected?._id === project._id;
                  return (
                    <CommandItem
                      key={project._id}
                      value={project._id}
                      onSelect={() => setSelected({ _id: project._id!, project_name: project.project_name, project_number: project.project_number })}
                      aria-selected={isSelected}
                      data-checked={isSelected || undefined}
                      className="h-9 justify-between gap-3 rounded-md px-2.5 text-body-s data-[checked=true]:bg-muted data-[checked=true]:font-medium dark:data-[checked=true]:bg-surface-3"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <span
                          aria-hidden
                          className={cn(
                            "flex size-4 shrink-0 items-center justify-center rounded-[4px] border",
                            isSelected ? "border-transparent bg-invert text-invert-foreground" : "border-stroke-primary bg-card dark:border-edge-2",
                          )}
                        >
                          {isSelected && <Icon icon={Tick02Icon} size={10} strokeWidth={3} className="!size-2.5" />}
                        </span>
                        <span className="min-w-0 truncate" title={project.project_name}>{project.project_name}</span>
                      </span>
                      <span className="shrink-0 font-ui text-label font-normal text-muted-foreground tabular-nums">{project.project_number}</span>
                    </CommandItem>
                  );
                })}
                {isFetchingNextPage && (
                  <div className="flex justify-center py-2">
                    <Spinner className="size-4" />
                  </div>
                )}
              </CommandGroup>
            </CommandList>
          </Command>
        </div>
      </AppDialogContent>
    </Dialog>
  );
}
