import { defineCollections, defineConfig } from "fumadocs-mdx/config";
import { z } from "zod";

export const blog = defineCollections({
  type: "doc",
  dir: "content/blog",
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.iso.date(),
    author: z.string(),
    category: z.string(),
    cover: z.string(),
    featured: z.boolean().optional(),
  }),
});

export const legal = defineCollections({
  type: "doc",
  dir: "content/legal",
  schema: z.object({
    title: z.string(),
    shortTitle: z.string(),
    description: z.string(),
    lastUpdated: z.iso.date(),
    order: z.number(),
  }),
});

export default defineConfig();
