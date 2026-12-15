import type { Article } from "@/types";
import { parseArticle } from "./markdown";

let all: Promise<Map<string, Article>> | null = null;

/** Every article at once — only used to build the search index. */
export function loadArticles(): Promise<Map<string, Article>> {
  all ??= import("@/content").then((m) => m.articles);
  return all;
}

/** A single article, fetched on demand. */
export async function loadArticle(key: string): Promise<Article | undefined> {
  const { loaders } = await import("@/content/lazy");
  const load = loaders[`./${key}.md`];
  return load ? parseArticle(await load()) : undefined;
}
