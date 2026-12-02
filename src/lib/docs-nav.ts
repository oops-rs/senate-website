import type { CollectionEntry } from "astro:content";

/** Sidebar groups, in order. */
export const DOC_SECTIONS = [
  { id: "start", label: "Getting started" },
  { id: "concepts", label: "Core concepts" },
  { id: "sessions", label: "Sessions & runtimes" },
  { id: "reference", label: "Reference" },
  { id: "security", label: "Security" },
  { id: "integrations", label: "Integrations" },
  { id: "operations", label: "Operations" },
] as const;

export type DocEntry = CollectionEntry<"docs">;

/** `/docs/` for the index, `/docs/<id>/` for the rest. */
export function docHref(entry: { id: string }): string {
  return entry.id === "index" ? "/docs/" : `/docs/${entry.id}/`;
}

/** Entries in reading order: by section, then `order`. */
export function sortDocs(entries: DocEntry[]): DocEntry[] {
  const rank = (s: string) => DOC_SECTIONS.findIndex((x) => x.id === s);
  return [...entries].sort((a, b) => rank(a.data.section) - rank(b.data.section) || a.data.order - b.data.order);
}

export function groupDocs(entries: DocEntry[]) {
  const sorted = sortDocs(entries);
  return DOC_SECTIONS.map((s) => ({ ...s, entries: sorted.filter((e) => e.data.section === s.id) })).filter(
    (g) => g.entries.length > 0,
  );
}
