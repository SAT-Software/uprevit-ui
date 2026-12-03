"use client";

import { useBookmarkedProductIds } from "@/hooks/product/useBookmarkedProductIds";
import {
  Bookmark01Icon,
  BookmarkMinus01Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { DropdownMenuItem } from "@uprevit/ui/components/ui/dropdown-menu";

interface ProductBookmarkMenuItemProps {
  productId: string;
  onAddBookmark: () => void;
  onRemoveBookmark: (folderId: string) => void;
}

export function ProductBookmarkMenuItem({
  productId,
  onAddBookmark,
  onRemoveBookmark,
}: ProductBookmarkMenuItemProps) {
  const { bookmarkedProductIds, productFolderIds } = useBookmarkedProductIds();
  const isBookmarked = bookmarkedProductIds.has(productId);
  const folderIds = productFolderIds.get(productId) ?? [];

  if (isBookmarked) {
    return (
      <DropdownMenuItem
        variant="destructive"
        onClick={(e) => e.stopPropagation()}
        onSelect={() => {
          const folderId = folderIds[0];
          if (!folderId) return;
          setTimeout(() => onRemoveBookmark(folderId), 100);
        }}
        className="gap-2 rounded-md text-body-s"
      >
        <Icon icon={BookmarkMinus01Icon} size={14} strokeWidth={1.9} />
        <span>Remove Bookmark</span>
      </DropdownMenuItem>
    );
  }

  return (
    <DropdownMenuItem
      onClick={(e) => e.stopPropagation()}
      onSelect={() => {
        setTimeout(onAddBookmark, 100);
      }}
      className="gap-2 rounded-md text-body-s"
    >
      <Icon
        icon={Bookmark01Icon}
        size={14}
        strokeWidth={1.9}
        className="text-icon"
      />
      <span>Add to Bookmarks</span>
    </DropdownMenuItem>
  );
}
