/**
 * Loads all markdown articles. This module is dynamically imported (see lib/articles.ts)
 * so the content never bloats the initial bundle.
 * File convention: src/content/<category-slug>/<topic-slug>.md
 */
import { parseArticle } from "@/lib/markdown";
import type { Article } from "@/types";

const files = import.meta.glob("./**/*.md", { query: "?raw&search", import: "default", eager: true }) as Record<string, string>;

export const articles = new Map<string, Article>(
  Object.entries(files).map(([path, raw]) => [path.replace(/^\.\//, "").replace(/\.md$/, ""), parseArticle(raw)]),
);
