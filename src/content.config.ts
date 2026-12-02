import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";
import { DOC_SECTIONS } from "./lib/docs-nav";

const docs = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/docs" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    section: z.enum(DOC_SECTIONS.map((s) => s.id) as [string, ...string[]]),
    /** Position within its section. */
    order: z.number(),
    /** Short label in the sidebar, when the title is long. */
    nav: z.string().optional(),
    badge: z.string().optional(),
  }),
});

export const collections = { docs };
