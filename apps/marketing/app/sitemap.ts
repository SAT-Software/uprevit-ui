import type { MetadataRoute } from "next";
import { STANDARDS_DATA } from "@/features/resources/standards/standards-data";
import { blogPosts } from "@/lib/blog";
import { siteUrl } from "@/lib/metadata";

const paths = [
  "/",
  "/platform/overview",
  "/platform/products",
  "/platform/version-control",
  "/platform/redlining",
  "/platform/approval-workflows",
  "/platform/reports-exports",
  "/pricing",
  "/contact",
  "/resources/blogs",
  "/resources/tools",
  "/resources/tools/label-diff",
  "/resources/templates",
  "/resources/templates/fda-qmsr-labeling-checklist",
  "/resources/standards",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...paths.map((path) => ({ url: `${siteUrl}${path}` })),
    ...blogPosts.map((post) => ({
      url: `${siteUrl}/resources/blogs/${post.slug}`,
      lastModified: post.date,
    })),
    ...STANDARDS_DATA.map((standard) => ({
      url: `${siteUrl}/resources/standards/${standard.slug}`,
    })),
  ];
}
