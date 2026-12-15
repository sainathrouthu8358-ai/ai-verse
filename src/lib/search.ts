import { allTopics, categories, getCategory } from "@/data";
import { loadArticles } from "./articles";
import { plainText } from "./markdown";
import type { Topic } from "@/types";

export interface SearchDoc {
  topic: Topic;
  categoryTitle: string;
  title: string;
  summary: string;
  keywords: string;
  content: string; // plain text of the article, empty for drafts
  hasArticle: boolean;
}

export interface SearchResult {
  kind: "topic" | "category";
  title: string;
  categoryTitle: string;
  path: string;
  topic?: Topic;
  snippet: string;
  score: number;
}

let indexPromise: Promise<SearchDoc[]> | null = null;

/** Built lazily on first use so it never blocks first paint. */
export function getIndex(): Promise<SearchDoc[]> {
  indexPromise ??= loadArticles().then((articles) =>
    allTopics.map((topic) => {
      const a = articles.get(`${topic.categorySlug}/${topic.slug}`);
      return {
        topic,
        categoryTitle: getCategory(topic.categorySlug)!.title,
        title: topic.title.toLowerCase(),
        summary: (a?.meta.description ?? topic.summary).toLowerCase(),
        keywords: (a?.meta.keywords ?? []).join(" ").toLowerCase(),
        content: a ? plainText(a.body) : "",
        hasArticle: !!a,
      };
    }),
  );
  return indexPromise;
}

function snippetAround(text: string, terms: string[]): string {
  const lower = text.toLowerCase();
  let at = -1;
  for (const t of terms) {
    at = lower.indexOf(t);
    if (at >= 0) break;
  }
  if (at < 0) return "";
  const start = Math.max(0, at - 50);
  return (start > 0 ? "…" : "") + text.slice(start, at + 110).trim() + "…";
}

export function search(index: SearchDoc[], query: string, limit = 10): SearchResult[] {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const out: SearchResult[] = [];

  for (const c of categories) {
    const hay = `${c.title} ${c.description}`.toLowerCase();
    if (terms.every((t) => hay.includes(t))) {
      out.push({
        kind: "category", title: c.title, categoryTitle: "Category", path: `/topics/${c.slug}`,
        snippet: c.description, score: c.title.toLowerCase().includes(terms[0]) ? 90 : 40,
      });
    }
  }

  for (const d of index) {
    let score = 0;
    let matched = 0;
    for (const t of terms) {
      let s = 0;
      if (d.title === t) s = 100;
      else if (d.title.startsWith(t)) s = 60;
      else if (d.title.includes(t)) s = 45;
      else if (d.keywords.includes(t)) s = 30;
      else if (d.summary.includes(t)) s = 20;
      else if (d.categoryTitle.toLowerCase().includes(t)) s = 8;
      else if (d.content.toLowerCase().includes(t)) s = 10;
      if (s) matched++;
      score += s;
    }
    if (matched < terms.length) continue; // AND semantics
    if (d.hasArticle) score += 3;
    const fromContent = !d.title.includes(terms[0]) && !d.summary.includes(terms[0]) ? snippetAround(d.content, terms) : "";
    out.push({
      kind: "topic", title: d.topic.title, categoryTitle: d.categoryTitle,
      path: `/topics/${d.topic.categorySlug}/${d.topic.slug}`, topic: d.topic,
      snippet: fromContent || d.topic.summary, score,
    });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, limit);
}
