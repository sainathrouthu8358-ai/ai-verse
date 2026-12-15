import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Bookmark, Clock, Construction } from "lucide-react";
import { getCategory, getTopic, getTopicByRef, neighbours, topicKey, topicPath, categoryPath } from "@/data";
import { loadArticle } from "@/lib/articles";
import { draftBody } from "@/lib/draft";
import { extractToc, readingMinutes } from "@/lib/markdown";
import { useBookmarks, useRecent } from "@/hooks/useStoredList";
import { ArticleRenderer } from "@/components/ArticleRenderer";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Toc } from "@/components/Toc";
import { DifficultyBadge } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { Article, Topic } from "@/types";
import NotFoundPage from "./NotFoundPage";

export default function TopicPage() {
  const { category, topic: topicSlug } = useParams();
  const topic = getTopic(category, topicSlug);
  if (!topic) return <NotFoundPage />;
  return <TopicView key={topicKey(topic)} topic={topic} />;
}

function TopicView({ topic }: { topic: Topic }) {
  const key = topicKey(topic);
  const cat = getCategory(topic.categorySlug)!;
  const [article, setArticle] = useState<Article | null | undefined>(undefined); // undefined = loading, null = draft
  const { isBookmarked, toggle } = useBookmarks();
  const { push } = useRecent();

  useEffect(() => {
    let live = true;
    loadArticle(key).then((a) => live && setArticle(a ?? null));
    return () => { live = false; };
  }, [key]);

  useEffect(() => {
    document.title = `${topic.title} — AI Verse`;
    push(key);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  // Jump to the anchor once content has rendered.
  useEffect(() => {
    if (article !== undefined && window.location.hash) {
      document.getElementById(decodeURIComponent(window.location.hash.slice(1)))?.scrollIntoView();
    }
  }, [article]);

  const isDraft = article === null;
  const body = article ? article.body : draftBody(topic);
  const toc = useMemo(() => extractToc(body), [body]);
  const { prev, next } = neighbours(topic);
  const difficulty = article?.meta.difficulty ?? topic.difficulty;
  const description = article?.meta.description ?? topic.summary;
  const marked = isBookmarked(key);

  const related = useMemo(() => {
    const explicit = (article?.meta.related ?? []).map(getTopicByRef).filter((t): t is Topic => !!t);
    if (explicit.length) return explicit;
    return cat.topics.filter((t) => t.slug !== topic.slug).slice(0, 4);
  }, [article, cat, topic.slug]);

  return (
    <div className="flex">
      <div className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:py-10">
        <article className="animate-in mx-auto max-w-3xl">
          <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: cat.title, to: categoryPath(cat.slug) }, { label: topic.title }]} />

          <header className="border-b pb-6">
            <div className="flex items-start justify-between gap-4">
              <h1 className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{topic.title}</h1>
              <button
                onClick={() => toggle(key)}
                aria-pressed={marked}
                aria-label={marked ? "Remove bookmark" : "Bookmark this topic"}
                className={cn("mt-1 rounded-lg border p-2 hover:bg-muted xl:hidden", marked && "border-primary/40 bg-primary-soft text-primary")}
              >
                <Bookmark className={cn("h-[18px] w-[18px]", marked && "fill-current")} />
              </button>
            </div>
            <p className="mt-3 text-lg leading-relaxed text-muted-foreground">{description}</p>
            <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
              <DifficultyBadge level={difficulty} />
              {article && <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {readingMinutes(article.body)} min read</span>}
            </div>
          </header>

          {isDraft && (
            <div role="note" className="mt-6 flex gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm">
              <Construction className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-300" />
              <div>
                <p className="font-medium">Sample content — full article coming in a later phase</p>
                <p className="mt-1 text-muted-foreground">This page shows the structure every finished article will follow. Detailed explanations, diagrams and code will replace this outline.</p>
              </div>
            </div>
          )}

          <div className="mt-8">
            {article === undefined ? <ArticleSkeleton /> : <ArticleRenderer body={body} />}
          </div>

          {article !== undefined && (
            <>
              <section className="mt-14" aria-labelledby="related-h">
                <h2 id="related-h" className="text-lg font-semibold">Related topics</h2>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {related.map((t) => (
                    <li key={topicKey(t)}>
                      <Link to={topicPath(t)} className="flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-sm transition-colors hover:border-primary/50 hover:bg-muted/50">
                        <span>{t.title}</span>
                        <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>

              <nav aria-label="Previous and next topic" className="mt-12 grid gap-3 border-t pt-8 sm:grid-cols-2">
                {prev ? (
                  <Link to={topicPath(prev)} className="rounded-xl border p-4 transition-colors hover:border-primary/50 hover:bg-muted/50">
                    <span className="flex items-center gap-1 text-xs text-muted-foreground"><ArrowLeft className="h-3.5 w-3.5" /> Previous</span>
                    <span className="mt-1 block text-sm font-medium">{prev.title}</span>
                  </Link>
                ) : <span />}
                {next && (
                  <Link to={topicPath(next)} className="rounded-xl border p-4 text-right transition-colors hover:border-primary/50 hover:bg-muted/50 sm:col-start-2">
                    <span className="flex items-center justify-end gap-1 text-xs text-muted-foreground">Next <ArrowRight className="h-3.5 w-3.5" /></span>
                    <span className="mt-1 block text-sm font-medium">{next.title}</span>
                  </Link>
                )}
              </nav>
            </>
          )}
        </article>
      </div>
      <Toc items={toc} bookmarked={marked} onBookmark={() => toggle(key)} />
    </div>
  );
}

function ArticleSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading article">
      {[100, 92, 96, 60, 100, 88].map((w, i) => <div key={i} className="h-4 animate-pulse rounded bg-muted" style={{ width: `${w}%` }} />)}
    </div>
  );
}

