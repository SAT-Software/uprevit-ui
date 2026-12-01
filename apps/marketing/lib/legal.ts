import { legal } from "collections/server";
import type { BlogTocItem } from "@/lib/blog";

export type LegalDoc = (typeof legal)[number] & {
  slug: string;
};

export const legalDocs: LegalDoc[] = legal
  .map((doc) => ({
    ...doc,
    slug: doc.info.path.replace(/\.mdx$/, ""),
  }))
  .sort((a, b) => a.order - b.order);

export const getLegalDoc = (slug: string) =>
  legalDocs.find((doc) => doc.slug === slug);

function extractText(node: unknown): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractText).join("");
  if (node && typeof node === "object" && "props" in node) {
    const props = (node as { props?: { children?: unknown } }).props;
    return extractText(props?.children);
  }
  return "";
}

export const getLegalToc = (doc: LegalDoc): BlogTocItem[] =>
  (doc.toc ?? [])
    .filter((item) => item.depth === 2)
    .map((item) => ({
      id: item.url.replace(/^#/, ""),
      title: extractText(item.title).trim(),
      depth: item.depth,
    }))
    .filter((item) => item.id && item.title);

export const formatLegalDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
