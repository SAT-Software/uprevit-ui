"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight01Icon,
  Blockchain03Icon,
  Delete02Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@uprevit/ui/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@uprevit/ui/components/ui/tooltip";
import { cn } from "@uprevit/ui/lib/utils";
import { toast } from "sonner";
import { EmptyState } from "@/components/common/EmptyState";
import { InfoTooltip } from "@/components/common/InfoTooltip";
import { ProductCombobox } from "@/components/common/ProductCombobox";
import { ProductProgressHoverCard } from "@/components/common/ProductProgressHoverCard";
import { ProductStatusBadge } from "@/components/common/ProductStatusBadge";
import { AuditMetaCell } from "@/components/table/AuditMetaCell";
import { WORKSPACE_PANEL_CLASS } from "@/features/workspace/common/WorkspaceListPrimitives";
import { ProductOwnerCell } from "@/features/workspace/products/ProductMemberAvatar";
import { useUpdateWorkflow } from "@/hooks/workflow/useWorkflows";
import type { WorkflowDetail, WorkflowProductDetail } from "@/types/workflow";
import { pluralize } from "@/utils/pluralize";
import {
  getProductProgressColor,
  PRODUCT_COMPLETION_TAB_COUNT,
} from "@/utils/product/product-lifecycle";
import { WORKFLOW_STATUS_LABELS } from "@/utils/workflow/workflow-labels";
import { ConfirmWorkflowRemovalDialog } from "./ConfirmWorkflowRemovalDialog";

function ProductNameCell({ product }: { product: WorkflowProductDetail }) {
  const warning = product.isArchived
    ? "Archived"
    : !product.isLatest
      ? "Newer version exists"
      : null;

  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <div className="flex size-[30px] shrink-0 items-center justify-center rounded-[7px] border border-stroke-primary bg-muted dark:border-edge-2 dark:bg-surface-2">
        <Icon
          icon={Blockchain03Icon}
          size={15}
          strokeWidth={1.6}
          className="text-icon"
        />
      </div>
      <div className="flex min-w-0 flex-col gap-0.5">
        <Link
          href={`/products/${product.productVersionId}/product-information`}
          className="truncate text-body-s leading-[17px] font-medium text-foreground hover:underline underline-offset-2"
          title={product.name}
          onClick={(event) => event.stopPropagation()}
        >
          {product.name}
        </Link>
        <span className="truncate font-ui tabular-nums text-[11.5px] leading-[14px] text-muted-foreground">
          {product.planNumber}
          {warning ? (
            <span className="font-ui text-warning-strong"> · {warning}</span>
          ) : null}
        </span>
      </div>
    </div>
  );
}

function ProductProgressCell({ product }: { product: WorkflowProductDetail }) {
  const percentage = Math.max(0, Math.min(100, product.completeCount ?? 0));
  const tabsCompleted = Math.round(
    (percentage / 100) * PRODUCT_COMPLETION_TAB_COUNT,
  );

  return (
    <div className="flex items-center gap-1">
      <ProductProgressHoverCard
        percentage={percentage}
        colorClass={getProductProgressColor(percentage, product.status)}
        size={16}
        progress={percentage}
        product_name={product.name}
        tabsCompleted={tabsCompleted}
        totalTabs={PRODUCT_COMPLETION_TAB_COUNT}
        href={`/products/${product.productVersionId}/product-information`}
      />
      <span className="text-[11.5px] leading-[14px] text-muted-foreground tabular-nums">
        {tabsCompleted}/{PRODUCT_COMPLETION_TAB_COUNT}
      </span>
    </div>
  );
}

export function WorkflowProductsTab({ workflow }: { workflow: WorkflowDetail }) {
  const router = useRouter();
  const { mutate: updateWorkflow, isPending } = useUpdateWorkflow(workflow._id);
  const [removeOpen, setRemoveOpen] = useState(false);
  const [removeTarget, setRemoveTarget] =
    useState<WorkflowProductDetail | null>(null);

  const confirmRemoveProduct = () => {
    if (!removeTarget) return;
    const { lineageId, name } = removeTarget;
    updateWorkflow(
      { action: "remove-product", lineageId },
      {
        onSuccess: () => {
          setRemoveOpen(false);
          toast.success(`${name} removed`);
        },
      },
    );
  };

  const productCountLabel = pluralize(workflow.products.length, "product");
  const footerNote =
    workflow.status === "in_review" || workflow.status === "ready_to_complete"
      ? `All ${productCountLabel} ${workflow.products.length === 1 ? "is" : "are"} locked to this workflow while ${WORKFLOW_STATUS_LABELS[workflow.status]}. Completing the workflow releases all versions together.`
      : workflow.status === "completed"
        ? `All ${productCountLabel} ${workflow.products.length === 1 ? "was" : "were"} released together when this workflow completed.`
        : null;

  return (
    <section className={cn(WORKSPACE_PANEL_CLASS, "flex flex-col")}>
      <div className="flex min-h-[44px] flex-wrap items-center justify-between gap-2 border-b border-separator bg-muted/50 px-4 py-1.5">
        <div className="flex items-center gap-1.5">
          <h2 className="text-[13.5px] leading-[18px] font-semibold text-foreground">
            Products
          </h2>
          <InfoTooltip content="The latest version of each product is reviewed and released together." />
        </div>
        {workflow.canEdit ? (
          <div className="w-72">
            <ProductCombobox
              value=""
              placeholder="Add a product…"
              icon={Blockchain03Icon}
              statuses={["draft", "submitted"]}
              excludeIds={workflow.products.flatMap((product) => [
                product.lineageId,
                product.productVersionId,
              ])}
              disabled={isPending}
              className="h-7 rounded-sm px-2 text-label"
              onValueChange={(productId, product) =>
                productId &&
                updateWorkflow(
                  { action: "add-product", productId },
                  {
                    onSuccess: () =>
                      toast.success(
                        `${product?.product_name ?? "Product"} added`,
                      ),
                  },
                )
              }
            />
          </div>
        ) : null}
      </div>

      {workflow.products.length === 0 ? (
        <EmptyState
          embedded
          icon={Blockchain03Icon}
          title="No products yet"
          description={
            workflow.canEdit
              ? "Add the products this workflow should approve."
              : "The initiator hasn't added any products."
          }
          className="min-h-[260px]"
        />
      ) : (
        <div className="overflow-x-auto">
          <Table className="w-full min-w-[920px] table-fixed">
            <TableHeader className="border-b border-separator">
              <TableRow className="border-b-0 hover:bg-transparent">
                <TableHead className="h-9 min-w-[240px] px-4 py-0 text-label font-medium text-muted-foreground">
                  Product
                </TableHead>
                <TableHead className="h-9 w-[72px] px-3 py-0 text-label font-medium text-muted-foreground">
                  Version
                </TableHead>
                <TableHead className="h-9 w-[124px] px-3 py-0 text-label font-medium text-muted-foreground">
                  Status
                </TableHead>
                <TableHead className="h-9 w-[124px] px-3 py-0 text-label font-medium text-muted-foreground">
                  Progress
                </TableHead>
                <TableHead className="h-9 w-[144px] px-3 py-0 text-label font-medium text-muted-foreground">
                  Owner
                </TableHead>
                <TableHead className="h-9 w-[156px] px-3 py-0 text-label font-medium text-muted-foreground">
                  Created
                </TableHead>
                <TableHead className="h-9 w-[156px] px-3 py-0 text-label font-medium text-muted-foreground">
                  Modified
                </TableHead>
                <TableHead className="h-9 w-11 px-3 py-0 text-right">
                  <span className="sr-only">
                    {workflow.canEdit ? "Remove" : "Open"}
                  </span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {workflow.products.map((product) => (
                <TableRow
                  key={product.lineageId}
                  onClick={() =>
                    router.push(
                      `/products/${product.productVersionId}/product-information`,
                    )
                  }
                  className="group cursor-pointer border-b border-separator transition-colors duration-150 ease-out last:border-b-0 hover:bg-surface-hover"
                >
                  <TableCell className="px-4 py-[13px]">
                    <ProductNameCell product={product} />
                  </TableCell>
                  <TableCell className="px-3 py-[13px]">
                    <span className="inline-flex rounded-[5px] bg-muted px-1.5 py-0.5 font-ui tabular-nums text-[11.5px] leading-[14px] font-medium text-fg-secondary dark:bg-surface-3">
                      v{product.version}
                    </span>
                  </TableCell>
                  <TableCell className="px-3 py-[13px]">
                    {product.status ? (
                      <ProductStatusBadge status={product.status} />
                    ) : (
                      <span className="text-label text-muted-foreground">
                        Missing
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="px-3 py-0">
                    <ProductProgressCell product={product} />
                  </TableCell>
                  <TableCell className="px-3 py-[13px]">
                    <ProductOwnerCell
                      owner={product.team.find(
                        (member) => member.relationship === "product_owner",
                      )}
                    />
                  </TableCell>
                  <TableCell className="px-3 py-[13px]">
                    <AuditMetaCell
                      name={product.createdBy}
                      date={product.createdOn}
                    />
                  </TableCell>
                  <TableCell className="px-3 py-[13px]">
                    <AuditMetaCell
                      name={product.modifiedBy}
                      date={product.modifiedOn}
                    />
                  </TableCell>
                  <TableCell
                    className="px-3 py-0 text-right"
                    onClick={(event) => {
                      if (workflow.canEdit) event.stopPropagation();
                    }}
                  >
                    {workflow.canEdit ? (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            size="icon-xs"
                            variant="ghost"
                            aria-label={`Remove ${product.name}`}
                            disabled={isPending}
                            className="size-7 rounded-md text-icon hover:bg-destructive-soft hover:text-destructive"
                            onClick={() => {
                              setRemoveTarget(product);
                              setRemoveOpen(true);
                            }}
                          >
                            <Icon icon={Delete02Icon} size={14} strokeWidth={1.8} />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          Remove it and its Product Team approvers
                        </TooltipContent>
                      </Tooltip>
                    ) : (
                      <div className="flex justify-end">
                        <Icon
                          icon={ArrowRight01Icon}
                          size={14}
                          strokeWidth={1.75}
                          className="text-faint-foreground transition-colors duration-150 ease-out group-hover:text-foreground"
                        />
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {footerNote && workflow.products.length > 0 ? (
        <div className="border-t border-separator bg-muted/40 px-4 py-[11px]">
          <p className="text-label leading-4 text-muted-foreground">
            {footerNote}
          </p>
        </div>
      ) : null}

      {workflow.canEdit ? (
        <ConfirmWorkflowRemovalDialog
          open={removeOpen}
          onOpenChange={setRemoveOpen}
          title="Remove product"
          message={
            <>
              Are you sure you want to remove{" "}
              <strong>{removeTarget?.name}</strong> from this workflow? Its
              Product Team approvers will be removed too.
            </>
          }
          onConfirm={confirmRemoveProduct}
          isPending={isPending}
        />
      ) : null}
    </section>
  );
}
