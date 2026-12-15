export type Difficulty = "beginner" | "intermediate" | "advanced";

/** A topic as declared in the curriculum (data/curriculum.ts). */
export interface Topic {
  title: string;
  slug: string;
  categorySlug: string;
  summary: string;
  difficulty: Difficulty;
}

export interface Category {
  slug: string;
  title: string;
  description: string;
  icon: string; // lucide icon name, resolved in lib/icons.ts
  topics: Topic[];
}

/** Metadata parsed from the frontmatter of a markdown article. */
export interface ArticleMeta {
  description?: string;
  difficulty?: Difficulty;
  related: string[]; // "category/topic" refs
  keywords: string[];
}

export interface Article {
  meta: ArticleMeta;
  body: string; // markdown without frontmatter
  raw: string;
}

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface TopicRef {
  categorySlug: string;
  slug: string;
}
