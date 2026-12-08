"use client";

import { formatMonthDay } from "@/features/workspace/common/WorkspaceListPrimitives";
import type { SourceFilesFolder } from "@/types/source-files";
import { pluralize } from "@/utils/pluralize";
import { cn } from "@uprevit/ui/lib/utils";

export function formatSourceFileSize(bytes: number, decimals = 1): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const k = 1024;
  const dm = Math.max(0, decimals);
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.min(
    Math.floor(Math.log(bytes) / Math.log(k)),
    sizes.length - 1,
  );
  const value = bytes / Math.pow(k, i);
  return `${i === 0 ? Math.round(value) : Number(value.toFixed(dm))} ${sizes[i]}`;
}

export type SourceFileFilterType =
  | "all"
  | "images"
  | "pdf"
  | "docs"
  | "design"
  | "other";

const IMAGE_EXTENSIONS = new Set([
  "png",
  "jpg",
  "jpeg",
  "webp",
  "gif",
  "bmp",
  "tif",
  "tiff",
  "svg",
]);

const DOC_EXTENSIONS = new Set(["doc", "docx", "xls", "xlsx", "ppt", "pptx", "csv", "txt"]);
const DESIGN_EXTENSIONS = new Set(["ai", "psd", "eps", "indd", "fig"]);

type FileTypeStyle = {
  label: string;
  bgClass: string;
  textClass: string;
};

const FILE_TYPE_STYLES: Record<string, FileTypeStyle> = {
  pdf: { label: "PDF", bgClass: "bg-[#EA580C]", textClass: "text-white" },
  doc: { label: "DOC", bgClass: "bg-[#2563EB]", textClass: "text-white" },
  docx: { label: "DOCX", bgClass: "bg-[#2563EB]", textClass: "text-white" },
  xls: { label: "XLS", bgClass: "bg-[#16A34A]", textClass: "text-white" },
  xlsx: { label: "XLSX", bgClass: "bg-[#16A34A]", textClass: "text-white" },
  csv: { label: "CSV", bgClass: "bg-[#16A34A]", textClass: "text-white" },
  ai: { label: "AI", bgClass: "bg-[#EA580C]", textClass: "text-white" },
  psd: { label: "PSD", bgClass: "bg-[#0284C7]", textClass: "text-white" },
  png: { label: "PNG", bgClass: "bg-[#EAB308]", textClass: "text-[#422006]" },
  jpg: { label: "JPG", bgClass: "bg-[#7C3AED]", textClass: "text-white" },
  jpeg: { label: "JPG", bgClass: "bg-[#7C3AED]", textClass: "text-white" },
  webp: { label: "WEBP", bgClass: "bg-[#0D9488]", textClass: "text-white" },
  gif: { label: "GIF", bgClass: "bg-[#0D9488]", textClass: "text-white" },
  svg: { label: "SVG", bgClass: "bg-[#7F22FE]", textClass: "text-white" },
  ppt: { label: "PPT", bgClass: "bg-[#DC2626]", textClass: "text-white" },
  pptx: { label: "PPTX", bgClass: "bg-[#DC2626]", textClass: "text-white" },
};

export function getSourceFileExtension(
  fileName?: string | null,
  fileUrl?: string | null,
): string {
  const extract = (value?: string | null) => {
    if (!value) return "";
    const clean = value.split("?")[0]?.split("#")[0] ?? "";
    const dotIndex = clean.lastIndexOf(".");
    if (dotIndex === -1 || dotIndex === clean.length - 1) return "";
    return clean.slice(dotIndex + 1).toLowerCase();
  };

  return extract(fileName) || extract(fileUrl);
}

export function isImageSourceFile(
  fileName?: string | null,
  fileUrl?: string | null,
): boolean {
  const ext = getSourceFileExtension(fileName, fileUrl);
  return IMAGE_EXTENSIONS.has(ext);
}

export function getSourceFileCategory(
  fileName?: string | null,
  fileUrl?: string | null,
): Exclude<SourceFileFilterType, "all"> {
  const ext = getSourceFileExtension(fileName, fileUrl);
  if (IMAGE_EXTENSIONS.has(ext)) return "images";
  if (ext === "pdf") return "pdf";
  if (DOC_EXTENSIONS.has(ext)) return "docs";
  if (DESIGN_EXTENSIONS.has(ext)) return "design";
  return "other";
}

export function getSourceFileSizeBytes(file: Pick<SourceFilesFolder, "sizeBytes" | "size">): number | undefined {
  const raw = file.sizeBytes ?? file.size;
  return typeof raw === "number" && Number.isFinite(raw) && raw > 0 ? raw : undefined;
}

export function getSourceFileTimestamp(
  item?: Pick<SourceFilesFolder, "updated_at" | "updatedAt" | "created_at" | "createdAt"> | null,
): string | undefined {
  if (!item) return undefined;
  return item.updated_at ?? item.updatedAt ?? item.created_at ?? item.createdAt;
}

export function formatSourceFileMeta(
  file: Pick<SourceFilesFolder, "sizeBytes" | "size" | "updated_at" | "updatedAt" | "created_at" | "createdAt">,
): string {
  const parts: string[] = [];
  const size = getSourceFileSizeBytes(file);
  if (size !== undefined) {
    parts.push(formatSourceFileSize(size, 1));
  }
  const timestamp = getSourceFileTimestamp(file);
  if (timestamp) {
    parts.push(formatMonthDay(timestamp));
  }
  return parts.join(" · ");
}

export function formatFolderCounts(folder: Pick<SourceFilesFolder, "fileCount" | "folderCount" | "subfolderCount">): string {
  const files = typeof folder.fileCount === "number" ? folder.fileCount : undefined;
  const sub =
    typeof folder.folderCount === "number"
      ? folder.folderCount
      : typeof folder.subfolderCount === "number"
        ? folder.subfolderCount
        : undefined;

  if (files === undefined && sub === undefined) {
    return "";
  }

  const parts: string[] = [];
  if (files !== undefined) {
    parts.push(pluralize(files, "file"));
  }
  if (sub !== undefined && sub > 0) {
    parts.push(pluralize(sub, "folder"));
  }
  return parts.join(" · ");
}

export function SourceFolderGlyph({
  width = 72,
  height = 60,
  bookmarked = false,
  className,
}: {
  width?: number;
  height?: number;
  bookmarked?: boolean;
  className?: string;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 72 60"
      width={width}
      height={height}
      aria-hidden="true"
      className={cn("shrink-0 select-none", className)}
    >
      <path
        d="M6 13.5C6 10.19 8.69 7.5 12 7.5H26.2C28.15 7.5 29.98 8.46 31.1 10.05L33.75 13.7H60C63.31 13.7 66 16.39 66 19.7V46.5C66 49.81 63.31 52.5 60 52.5H12C8.69 52.5 6 49.81 6 46.5V13.5Z"
        className="fill-[#D1D1D6] stroke-[#B8B8C0] dark:fill-[#2B2B30] dark:stroke-[#3F3F46]"
        strokeWidth="1.2"
      />
      <rect
        x="12.5"
        y="15.5"
        width="47"
        height="15"
        rx="3.5"
        className="fill-white stroke-[#17171722] dark:fill-[#1A1A1E] dark:stroke-white/15"
        strokeWidth="1.1"
      />
      <path
        d="M6 24.5C6 21.6 8.35 19.25 11.25 19.25H60.75C63.65 19.25 66 21.6 66 24.5V46.5C66 49.81 63.31 52.5 60 52.5H12C8.69 52.5 6 49.81 6 46.5V24.5Z"
        className="fill-[#EBEBEF] stroke-[#C4C4CC] dark:fill-[#36363C] dark:stroke-[#52525B]"
        strokeWidth="1.2"
      />
      <path
        d="M7.5 24.5C7.5 22.43 9.18 20.75 11.25 20.75H60.75C62.82 20.75 64.5 22.43 64.5 24.5"
        fill="none"
        className="stroke-white dark:stroke-white/15"
        strokeWidth="1.2"
      />
      {bookmarked ? (
        <g>
          <path
            d="M47.5 19.25H57.5V34.6C57.5 35.15 56.88 35.47 56.43 35.15L52.5 32.35L48.57 35.15C48.12 35.47 47.5 35.15 47.5 34.6V19.25Z"
            className="fill-[#3F3F46] stroke-[#27272A]/40 dark:fill-[#E4E4E7] dark:stroke-black/25"
            strokeWidth="0.9"
            strokeLinejoin="round"
          />
          <line
            x1="48.5"
            y1="20.6"
            x2="56.5"
            y2="20.6"
            className="stroke-white/30 dark:stroke-black/15"
            strokeWidth="1"
          />
        </g>
      ) : null}
    </svg>
  );
}

export function SourceFileTypeIcon({
  fileName,
  fileUrl,
  size = "lg",
  className,
}: {
  fileName?: string | null;
  fileUrl?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const ext = getSourceFileExtension(fileName, fileUrl);
  const style: FileTypeStyle = FILE_TYPE_STYLES[ext] ?? {
    label: ext ? ext.slice(0, 4).toUpperCase() : "FILE",
    bgClass: "bg-[#52525B]",
    textClass: "text-white",
  };

  const dimensions =
    size === "sm"
      ? {
          box: "size-[26px]",
          svg: 26,
          strokeWidth: 1.2,
          badge: "top-3 left-px h-[10px] rounded-[2.5px] px-[2.5px]",
          text: "text-[6px] leading-[7px] font-bold",
        }
      : size === "md"
        ? {
            box: "size-8",
            svg: 32,
            strokeWidth: 1.1,
            badge: "top-[15px] left-px h-[11px] rounded-[3px] px-[3px]",
            text:
              style.label.length >= 4
                ? "text-[6px] leading-[8px] font-semibold"
                : "text-[6.5px] leading-[8px] font-semibold",
          }
        : {
            box: "size-[52px]",
            svg: 52,
            strokeWidth: 1,
            badge: "top-6 left-[2px] h-[18px] rounded-tile px-[5px]",
            text:
              style.label.length >= 4
                ? "text-[9.5px] tracking-[0.01em] leading-3 font-semibold"
                : "text-[10.5px] tracking-[0.02em] leading-3 font-semibold",
          };

  return (
    <div
      className={cn("relative shrink-0 select-none", dimensions.box, className)}
      aria-hidden="true"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        width={dimensions.svg}
        height={dimensions.svg}
        className="absolute inset-0"
      >
        <path
          d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h7.586a2 2 0 0 1 1.414.586l4.414 4.414A2 2 0 0 1 20 8.414V20a2 2 0 0 1-2 2Z"
          className="fill-file-sheet stroke-[#17171738] dark:stroke-white/25"
          strokeWidth={dimensions.strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M14 2v5a1 1 0 0 0 1 1h5"
          fill="none"
          className="stroke-[#17171738] dark:stroke-white/25"
          strokeWidth={dimensions.strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div
        className={cn(
          "absolute flex items-center justify-center",
          dimensions.badge,
          style.bgClass,
        )}
      >
        <span className={cn("font-ui", dimensions.text, style.textClass)}>
          {style.label}
        </span>
      </div>
    </div>
  );
}
