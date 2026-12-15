import { categories } from "./curriculum";
import type { Category, Topic, TopicRef } from "@/types";

export { categories };

export const allTopics: Topic[] = categories.flatMap((c) => c.topics);

const catMap = new Map(categories.map((c) => [c.slug, c]));
const topicMap = new Map(allTopics.map((t) => [`${t.categorySlug}/${t.slug}`, t]));
const indexMap = new Map(allTopics.map((t, i) => [`${t.categorySlug}/${t.slug}`, i]));

export const getCategory = (slug?: string): Category | undefined => (slug ? catMap.get(slug) : undefined);
export const getTopic = (cat?: string, slug?: string): Topic | undefined =>
  cat && slug ? topicMap.get(`${cat}/${slug}`) : undefined;
export const getTopicByRef = (ref: string): Topic | undefined => topicMap.get(ref.trim());

export const topicPath = (t: TopicRef) => `/topics/${t.categorySlug}/${t.slug}`;
export const categoryPath = (slug: string) => `/topics/${slug}`;
export const topicKey = (t: TopicRef) => `${t.categorySlug}/${t.slug}`;

/** Previous/next in the global reading order (only a convenience — never enforced). */
export function neighbours(t: Topic): { prev?: Topic; next?: Topic } {
  const i = indexMap.get(topicKey(t));
  if (i === undefined) return {};
  return { prev: allTopics[i - 1], next: allTopics[i + 1] };
}
