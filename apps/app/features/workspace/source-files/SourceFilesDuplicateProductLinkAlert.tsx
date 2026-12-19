"use client";

import { Alert01Icon } from "@hugeicons/core-free-icons";

import { Icon } from "@uprevit/ui/components/common/Icon";
import { Spinner } from "@uprevit/ui/components/ui/spinner";
import { useGetProductLinkedSourceFileFolders } from "@/hooks/source-files/useGetProductLinkedSourceFileFolders";

interface SourceFilesDuplicateProductLinkAlertProps {
  productId: string;
  productName?: string;
  excludeFolderId?: string;
  enabled?: boolean;
}

function formatFolderList(names: string[]): string {
  if (names.length === 1) {
    return `"${names[0]}"`;
  }
  if (names.length === 2) {
    return `"${names[0]}" and "${names[1]}"`;
  }
  const last = names[names.length - 1];
  const rest = names.slice(0, -1);
  return `${rest.map((name) => `"${name}"`).join(", ")}, and "${last}"`;
}

export function SourceFilesDuplicateProductLinkAlert({
  productId,
  productName,
  excludeFolderId,
  enabled = true,
}: SourceFilesDuplicateProductLinkAlertProps) {
  const { folders, isLoading } = useGetProductLinkedSourceFileFolders(
    productId,
    enabled,
  );

  const existingFolders = folders.filter(
    (folder) => folder._id !== excludeFolderId,
  );

  if (!productId || !enabled) {
    return null;
  }

  if (isLoading) {
    return (
      <div
        aria-hidden="true"
        className="flex items-center gap-2 rounded-lg border border-border bg-subtle px-3.5 py-3 text-label text-muted-foreground"
      >
        <Spinner className="size-3.5 shrink-0" />
        Checking existing product links…
      </div>
    );
  }

  if (existingFolders.length === 0) {
    return null;
  }

  const folderNames = existingFolders.map((folder) => folder.name);
  const productLabel = productName ? `"${productName}"` : "this product";
  const isSingleFolder = existingFolders.length === 1;

  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-lg border border-border bg-subtle px-3.5 py-3 dark:border-edge-2 dark:bg-surface-2"
    >
      <div
        className="flex size-[30px] shrink-0 items-center justify-center rounded-md bg-warning/10 text-warning"
        aria-hidden="true"
      >
        <Icon icon={Alert01Icon} size={15} strokeWidth={1.9} />
      </div>
      <div className="min-w-0 flex-1 space-y-[3px]">
        <p className="text-[12.5px] leading-4 font-semibold text-foreground">
          Already linked to {productLabel}
        </p>
        <p className="text-label leading-[17px] text-muted-foreground">
          {isSingleFolder ? (
            <>
              Source file folder {formatFolderList(folderNames)} is already
              attached to this product. Continuing will link both folders to the
              same product.
            </>
          ) : (
            <>
              Source file folders {formatFolderList(folderNames)} are already
              attached to this product. Continuing will link all of them to the
              same product.
            </>
          )}
        </p>
      </div>
    </div>
  );
}
