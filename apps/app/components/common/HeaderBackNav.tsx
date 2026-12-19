"use client";

import { GuardedLink } from "@/components/common/GuardedLink";
import { useGetCurrentSourceFilesFolder } from "@/hooks/source-files/useGetCurrentSourceFilesFolder";
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import { Skeleton } from "@uprevit/ui/components/ui/skeleton";
import { useParams, usePathname } from "next/navigation";

type BackNav = {
  href: string;
  label: string;
};

function getRouteParam(value: string | string[] | undefined): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value[0] ?? "";
  return "";
}

function getStaticBackNav(pathname: string): BackNav | null {
  if (/^\/departments\/[^/]+$/.test(pathname)) {
    return { href: "/departments", label: "All departments" };
  }
  if (/^\/projects\/[^/]+$/.test(pathname)) {
    return { href: "/projects", label: "All projects" };
  }
  if (pathname === "/products/import") {
    return { href: "/products", label: "All products" };
  }
  if (/^\/workflows\/[^/]+$/.test(pathname)) {
    return { href: "/workflows", label: "All workflows" };
  }

  if (/^\/settings\/billing\/invoices\/[^/]+$/.test(pathname)) {
    return { href: "/settings?tab=billing", label: "Billing" };
  }

  const platformWorkspaceMatch = pathname.match(
    /^\/platform-admin\/workspaces\/([^/]+)(?:\/(.*))?$/,
  );
  if (platformWorkspaceMatch) {
    const workspaceId = platformWorkspaceMatch[1];
    const rest = platformWorkspaceMatch[2] ?? "";

    if (!rest) {
      return { href: "/platform-admin/workspaces", label: "All workspaces" };
    }

    if (rest.startsWith("invoices/")) {
      return {
        href: `/platform-admin/workspaces/${workspaceId}/invoices`,
        label: "Invoices",
      };
    }

    return {
      href: `/platform-admin/workspaces/${workspaceId}`,
      label: "Workspace",
    };
  }

  return null;
}

function SourceFilesBreadcrumb({ folderId }: { folderId: string }) {
  const { data, isLoading } = useGetCurrentSourceFilesFolder(folderId);
  const currentName = data?.result?.name as string | undefined;
  const parentId = (data?.result?.parentId ??
    data?.result?.parent_id ??
    null) as string | null;
  const { data: parentData, isLoading: isParentLoading } =
    useGetCurrentSourceFilesFolder(parentId ?? "");
  const parentName = parentData?.result?.name as string | undefined;
  const grandParentId = (parentData?.result?.parentId ??
    parentData?.result?.parent_id ??
    null) as string | null;

  if (isLoading || (parentId && isParentLoading)) {
    return <Skeleton className="h-4 w-56 rounded" />;
  }

  return (
    <nav
      aria-label="Breadcrumb"
      className="flex min-w-0 items-center gap-1.5 text-body-s leading-4"
    >
      <GuardedLink
        href="/source-files"
        className="shrink-0 text-muted-foreground transition-colors hover:text-foreground"
      >
        Source files
      </GuardedLink>
      {grandParentId ? (
        <>
          <span aria-hidden className="shrink-0 text-faint-foreground">
            /
          </span>
          <GuardedLink
            href={`/source-files/view/${grandParentId}`}
            className="shrink-0 text-muted-foreground transition-colors hover:text-foreground"
          >
            …
          </GuardedLink>
        </>
      ) : null}
      {parentId ? (
        <>
          <span aria-hidden className="shrink-0 text-faint-foreground">
            /
          </span>
          <GuardedLink
            href={`/source-files/view/${parentId}`}
            className="max-w-[180px] truncate text-muted-foreground transition-colors hover:text-foreground"
          >
            {parentName ?? "Parent folder"}
          </GuardedLink>
        </>
      ) : null}
      {currentName ? (
        <>
          <span aria-hidden className="shrink-0 text-faint-foreground">
            /
          </span>
          <span className="truncate font-medium text-foreground">
            {currentName}
          </span>
        </>
      ) : null}
    </nav>
  );
}

export function HeaderBackNav() {
  const pathname = usePathname();
  const params = useParams();

  if (pathname.startsWith("/source-files/view/")) {
    const folderId = getRouteParam(params.slug);
    if (!folderId) return null;
    return <SourceFilesBreadcrumb folderId={folderId} />;
  }

  const nav = getStaticBackNav(pathname);
  if (!nav) return null;

  return (
    <Button
      asChild
      variant="outline"
      size="none"
      className="h-7 max-w-[min(100%,16rem)] gap-1.5 rounded-md border-stroke-primary bg-card px-2.5 text-label leading-4 font-medium text-fg-secondary shadow-[0_1px_2px_rgb(0_0_0/0.04)] transition-[color,background-color,transform] duration-150 ease-out hover:bg-surface-hover hover:text-foreground active:scale-[0.98] dark:border-edge-2 dark:bg-surface-2 dark:hover:bg-surface-3 [&_svg]:text-icon hover:[&_svg]:text-foreground"
    >
      <GuardedLink href={nav.href} className="min-w-0">
        <Icon icon={ArrowLeft01Icon} size={13} strokeWidth={2} />
        <span className="truncate">{nav.label}</span>
      </GuardedLink>
    </Button>
  );
}
