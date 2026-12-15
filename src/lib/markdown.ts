import type { Article, ArticleMeta, Difficulty, TocItem } from "@/types";
import { slugify } from "./slug";

const list = (v?: string) => (v ? v.split(",").map((s) => s.trim()).filter(Boolean) : []);

/** Parses a tiny `key: value` frontmatter block. */
export function parseArticle(raw: string): Article {
  let body = raw;
  const meta: ArticleMeta = { related: [], keywords: [] };
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (m) {
    body = raw.slice(m[0].length);
    const kv: Record<string, string> = {};
    for (const line of m[1].split(/\r?\n/)) {
      const i = line.indexOf(":");
      if (i > 0) kv[line.slice(0, i).trim()] = line.slice(i + 1).trim();
    }
    meta.description = kv.description;
    meta.difficulty = kv.difficulty as Difficulty | undefined;
    meta.related = list(kv.related);
    meta.keywords = list(kv.keywords);
  }
  return { meta, body, raw };
}

/** H2/H3 headings (outside code fences) for the table of contents. */
export function extractToc(body: string): TocItem[] {
  const items: TocItem[] = [];
  let fenced = false;
  for (const line of body.split("\n")) {
    if (line.startsWith("```")) fenced = !fenced;
    if (fenced) continue;
    const m = line.match(/^(#{2,3})\s+(.+?)\s*$/);
    if (m) items.push({ level: m[1].length as 2 | 3, text: m[2], id: slugify(m[2]) });
  }
  return items;
}

export const readingMinutes = (body: string) => Math.max(1, Math.round(body.split(/\s+/).length / 200));

/** Strips markdown syntax for search indexing and snippets. */
export function plainText(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, (b) => b.replace(/```\w*/g, " "))
    .replace(/[#>*_`|]/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}
