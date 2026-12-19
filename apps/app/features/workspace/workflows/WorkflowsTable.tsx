"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight01Icon,
  ArrowRight02Icon,
  Blockchain03Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@uprevit/ui/components/ui/hover-card";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@uprevit/ui/components/ui/table";
import {
  formatShortDate,
  formatShortName,
  HOVER_CARD_FOOTER_LINK_CLASS,
} from "@/features/workspace/common/WorkspaceListPrimitives";
import { ProductMemberAvatar } from "@/features/workspace/products/ProductMemberAvatar";
import { WorkflowDecisionBadge } from "@/features/workspace/workflows/WorkflowDecisionBadge";
import { WorkflowStatusBadge } from "@/features/workspace/workflows/WorkflowStatusBadge";
import type { Workflow, WorkflowDecision } from "@/types/workflow";
import { pluralize } from "@/utils/pluralize";

const getMyDecision = (
  workflow: Workflow,
  userId: string | undefined,
): WorkflowDecision => {
  const decisions = workflow.assignments
    .filter((assignment) => assignment.userId === userId)
    .map((assignment) => assignment.decision);
  if (decisions.includes("rejected")) return "rejected";
  if (decisions.includes("changes_requested")) return "changes_requested";
  if (decisions.includes("pending")) return "pending";
  return "approved";
};

function formatTime(isoDate?: string | null) {
  if (!isoDate) return "";
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function WorkflowProductsCell({ workflow }: { workflow: Workflow }) {
  const products = workflow.products;
  const preview = products.slice(0, 4);
  const remaining = Math.max(products.length - preview.length, 0);

  if (products.length === 0) {
    return (
      <div className="flex items-center gap-1.5 text-muted-foreground">
        <Icon
          icon={Blockchain03Icon}
          size={14}
          strokeWidth={1.6}
          className="shrink-0 text-faint-foreground"
        />
        <span className="text-body-s leading-4 tabular-nums">0</span>
      </div>
    );
  }

  return (
    <div onClick={(event) => event.stopPropagation()}>
      <HoverCard openDelay={200} closeDelay={100}>
        <HoverCardTrigger asChild>
          <Link
            href={`/workflows/${workflow._id}?tab=products`}
            className="inline-flex items-center gap-1.5 rounded-sm py-0.5 text-foreground transition-colors hover:text-foreground/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Icon
              icon={Blockchain03Icon}
              size={14}
              strokeWidth={1.6}
              className="shrink-0 text-faint-foreground"
            />
            <span className="text-body-s leading-4 font-medium tabular-nums">
              {products.length}
            </span>
          </Link>
        </HoverCardTrigger>
        <HoverCardContent
          align="start"
          sideOffset={6}
          className="w-[280px] overflow-hidden p-0"
        >
          <div className="flex items-center justify-between gap-2 border-b border-separator px-3.5 py-2.5">
            <span className="text-body-s leading-4 font-medium text-foreground">
              Products in scope
            </span>
            <span className="text-caption leading-4 text-muted-foreground tabular-nums">
              {pluralize(products.length, "product")}
            </span>
          </div>
          <div className="flex flex-col gap-2 px-3.5 py-2.5">
            {preview.map((product) => (
              <Link
                key={product.lineageId}
                href={`/products/${product.productVersionId}/product-information`}
                className="group/item flex items-center justify-between gap-2 rounded-md py-0.5 text-left transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-label leading-4 font-medium text-foreground group-hover/item:underline underline-offset-2">
                    {product.name}
                  </p>
                  <p className="truncate font-ui tabular-nums text-caption leading-3.5 text-muted-foreground">
                    {product.planNumber}
                  </p>
                </div>
                <span className="shrink-0 rounded-[5px] bg-muted px-1.5 py-0.5 font-ui tabular-nums text-caption leading-3.5 font-medium text-fg-secondary dark:bg-surface-3">
                  v{product.version}
                </span>
              </Link>
            ))}
            {remaining > 0 ? (
              <p className="text-caption leading-4 text-muted-foreground tabular-nums">
                +{remaining} more
              </p>
            ) : null}
          </div>
          <div className="border-t border-separator px-3.5 py-2">
            <Link
              href={`/workflows/${workflow._id}?tab=products`}
              className={HOVER_CARD_FOOTER_LINK_CLASS}
            >
              <span>View all products</span>
              <Icon
                icon={ArrowRight02Icon}
                size={12}
                strokeWidth={2}
                className="transition-transform duration-150 ease-out group-hover/link:translate-x-0.5"
              />
            </Link>
          </div>
        </HoverCardContent>
      </HoverCard>
    </div>
  );
}

function WorkflowInitiatorCell({ initiator }: { initiator: Workflow["initiator"] }) {
  return (
    <div onClick={(event) => event.stopPropagation()}>
      <HoverCard openDelay={200} closeDelay={100}>
        <HoverCardTrigger asChild>
          <div className="inline-flex max-w-full cursor-default items-center gap-2">
            <ProductMemberAvatar
              member={{ name: initiator.name }}
              className="size-5 shrink-0"
            />
            <span className="truncate text-body-s leading-4 text-fg-secondary">
              {formatShortName(initiator.name)}
            </span>
          </div>
        </HoverCardTrigger>
        <HoverCardContent
          align="start"
          sideOffset={6}
          className="w-[248px] overflow-hidden p-0"
        >
          <div className="border-b border-separator px-3.5 py-2">
            <span className="text-caption leading-4 font-medium text-muted-foreground">
              Initiator
            </span>
          </div>
          <div className="flex items-center gap-2.5 px-3.5 py-2.5">
            <ProductMemberAvatar
              member={{ name: initiator.name }}
              className="size-8 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-body-s leading-4 font-medium text-foreground">
                {initiator.name}
              </p>
              {initiator.email ? (
                <p className="mt-0.5 truncate text-caption leading-3.5 text-muted-foreground">
                  {initiator.email}
                </p>
              ) : null}
            </div>
          </div>
        </HoverCardContent>
      </HoverCard>
    </div>
  );
}

export function WorkflowsTable({
  workflows,
  isPending,
  showMyDecision = false,
  userId,
}: {
  workflows: Workflow[];
  isPending: boolean;
  showMyDecision?: boolean;
  userId?: string;
}) {
  const router = useRouter();

  return (
    <Table className="w-full min-w-[820px] table-fixed">
      <TableHeader className="border-y border-separator bg-muted/50">
        <TableRow className="border-b-0 hover:bg-transparent">
          <TableHead className="h-9 w-[136px] px-4 py-0 text-label font-medium text-muted-foreground">
            Number
          </TableHead>
          <TableHead className="h-9 px-3 py-0 text-label font-medium text-muted-foreground">
            Name
          </TableHead>
          <TableHead className="h-9 w-[156px] px-3 py-0 text-label font-medium text-muted-foreground">
            Status
          </TableHead>
          {showMyDecision ? (
            <TableHead className="h-9 w-[164px] px-3 py-0 text-label font-medium text-muted-foreground">
              Your decision
            </TableHead>
          ) : null}
          <TableHead className="h-9 w-[96px] px-3 py-0 text-label font-medium text-muted-foreground">
            Products
          </TableHead>
          <TableHead className="h-9 w-[144px] px-3 py-0 text-label font-medium text-muted-foreground">
            Initiator
          </TableHead>
          <TableHead className="h-9 w-[124px] px-3 py-0 text-label font-medium text-muted-foreground">
            Created
          </TableHead>
          <TableHead className="h-9 w-9 px-3 py-0">
            <span className="sr-only">Open</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {isPending ? (
          Array.from({ length: 8 }).map((_, idx) => (
            <TableRow
              key={idx}
              className="h-[56px] border-b border-separator last:border-b-0 hover:bg-transparent"
            >
              <TableCell className="px-4 py-0">
                <Skeleton className="h-3.5 w-24" />
              </TableCell>
              <TableCell className="px-3 py-0">
                <div className="space-y-1.5">
                  <Skeleton className="h-3.5 w-48" />
                  <Skeleton className="h-3 w-64" />
                </div>
              </TableCell>
              <TableCell className="px-3 py-0">
                <Skeleton className="h-[22px] w-24 rounded-sm" />
              </TableCell>
              {showMyDecision ? (
                <TableCell className="px-3 py-0">
                  <Skeleton className="h-[22px] w-24 rounded-sm" />
                </TableCell>
              ) : null}
              <TableCell className="px-3 py-0">
                <Skeleton className="h-3.5 w-8" />
              </TableCell>
              <TableCell className="px-3 py-0">
                <div className="flex items-center gap-2">
                  <Skeleton className="size-5 shrink-0 rounded-full" />
                  <Skeleton className="h-3.5 w-16" />
                </div>
              </TableCell>
              <TableCell className="px-3 py-0">
                <div className="space-y-1">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-2.5 w-14" />
                </div>
              </TableCell>
              <TableCell className="px-3 py-0">
                <Skeleton className="ml-auto size-3.5 rounded-xs" />
              </TableCell>
            </TableRow>
          ))
        ) : (
          workflows.map((workflow) => (
            <TableRow
              key={workflow._id}
              className="group h-[56px] cursor-pointer border-b border-separator transition-colors duration-150 ease-out last:border-b-0 hover:bg-surface-hover"
              onClick={() => router.push(`/workflows/${workflow._id}`)}
            >
              <TableCell className="px-4 py-0 font-ui tabular-nums text-label leading-4 whitespace-nowrap text-muted-foreground">
                {workflow.numberLabel}
              </TableCell>
              <TableCell className="px-3 py-0">
                <div className="flex min-w-0 flex-col gap-0.5">
                  <Link
                    href={`/workflows/${workflow._id}`}
                    className="block truncate rounded-sm text-body-s leading-4 font-medium text-foreground hover:underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    title={workflow.name}
                    onClick={(event) => event.stopPropagation()}
                  >
                    {workflow.name}
                  </Link>
                  {workflow.description ? (
                    <p
                      className="truncate text-label leading-4 text-muted-foreground"
                      title={workflow.description}
                    >
                      {workflow.description}
                    </p>
                  ) : null}
                </div>
              </TableCell>
              <TableCell className="px-3 py-0">
                <WorkflowStatusBadge status={workflow.status} />
              </TableCell>
              {showMyDecision ? (
                <TableCell className="px-3 py-0">
                  <WorkflowDecisionBadge
                    decision={getMyDecision(workflow, userId)}
                    closed={workflow.status !== "in_review"}
                  />
                </TableCell>
              ) : null}
              <TableCell className="px-3 py-0">
                <WorkflowProductsCell workflow={workflow} />
              </TableCell>
              <TableCell className="px-3 py-0">
                <WorkflowInitiatorCell initiator={workflow.initiator} />
              </TableCell>
              <TableCell className="px-3 py-0">
                <div className="flex flex-col gap-px">
                  <span className="text-[12.5px] leading-4 text-foreground tabular-nums">
                    {formatShortDate(workflow.dates.createdAt)}
                  </span>
                  <span className="text-[11.5px] leading-[14px] text-muted-foreground tabular-nums">
                    {formatTime(workflow.dates.createdAt)}
                  </span>
                </div>
              </TableCell>
              <TableCell className="px-3 py-0 text-right">
                <div className="flex justify-end">
                  <Icon
                    icon={ArrowRight01Icon}
                    size={14}
                    strokeWidth={1.75}
                    className="text-faint-foreground transition-colors duration-150 ease-out group-hover:text-foreground"
                  />
                </div>
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
