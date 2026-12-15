import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Bookmark, Clock, Search } from "lucide-react";
import { allTopics, categories, categoryPath, getTopicByRef } from "@/data";
import { getIcon } from "@/lib/icons";
import { useBookmarks, useRecent } from "@/hooks/useStoredList";
import { DifficultyFilter, type Filter } from "@/components/DifficultyFilter";
import { TopicCard } from "@/components/TopicCard";
import { Kbd } from "@/components/ui";
import { useUI } from "@/components/UIContext";
import type { Topic } from "@/types";

const toTopics = (keys: string[]) => keys.map(getTopicByRef).filter((t): t is Topic => !!t);

export default function HomePage() {
  const { openSearch } = useUI();
  const { bookmarks, remove } = useBookmarks();
  const { recent, clear } = useRecent();
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => { document.title = "AI Verse — A complete universe of AI learning"; }, []);

  const saved = useMemo(() => toTopics(bookmarks), [bookmarks]);
  const recents = useMemo(() => toTopics(recent), [recent]);
  const filtered = useMemo(() => (filter === "all" ? [] : allTopics.filter((t) => t.difficulty === filter)), [filter]);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
      <section className="py-14 sm:py-20">
        <p className="mb-4 inline-flex items-center gap-2 rounded-full border bg-muted/60 px-3 py-1 text-xs font-medium text-muted-foreground">
          AI Verse · A complete universe of AI learning
        </p>
        <h1 className="max-w-3xl text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">
          Understand AI. Learn the Concepts. Build Intelligent Applications.
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          Your personal knowledge hub for learning Artificial Intelligence, Generative AI, LLMs, AI development, RAG, AI agents, and modern AI application development — from fundamentals to advanced concepts.
        </p>
        <button
          onClick={openSearch}
          className="mt-8 flex h-12 w-full max-w-xl items-center gap-3 rounded-xl border bg-card px-4 text-left text-muted-foreground shadow-card transition-colors hover:border-primary/50"
          aria-label="Search topics"
        >
          <Search className="h-5 w-5" />
          <span className="flex-1">Search topics, concepts and terminology…</span>
          <Kbd>/</Kbd>
        </button>
      </section>

      {recents.length > 0 && (
        <section className="mb-12" aria-labelledby="recent-h">
          <div className="mb-3 flex items-center justify-between">
            <h2 id="recent-h" className="flex items-center gap-2 text-sm font-semibold"><Clock className="h-4 w-4 text-muted-foreground" /> Recently viewed</h2>
            <button onClick={clear} className="text-xs text-muted-foreground hover:text-foreground">Clear</button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {recents.slice(0, 4).map((t) => <TopicCard key={`${t.categorySlug}/${t.slug}`} topic={t} />)}
          </div>
        </section>
      )}

      {saved.length > 0 && (
        <section className="mb-12" aria-labelledby="saved-h">
          <h2 id="saved-h" className="mb-3 flex items-center gap-2 text-sm font-semibold"><Bookmark className="h-4 w-4 text-muted-foreground" /> Bookmarked</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {saved.map((t) => (
              <TopicCard key={`${t.categorySlug}/${t.slug}`} topic={t} removeLabel="Remove bookmark" onRemove={() => remove(`${t.categorySlug}/${t.slug}`)} />
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="cats-h">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="cats-h" className="text-2xl font-semibold tracking-tight">Explore the knowledge library</h2>
            <p className="mt-1 text-sm text-muted-foreground">{categories.length} categories · {allTopics.length} topics. Open anything, in any order.</p>
          </div>
          <DifficultyFilter value={filter} onChange={setFilter} />
        </div>

        {filter === "all" ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c, i) => {
              const Icon = getIcon(c.icon);
              return (
                <Link key={c.slug} to={categoryPath(c.slug)} className="group flex flex-col rounded-2xl border bg-card p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/50">
                  <div className="flex items-center justify-between">
                    <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary-soft text-primary"><Icon className="h-[18px] w-[18px]" /></span>
                    <span className="text-xs tabular-nums text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
                  </div>
                  <h3 className="mt-4 font-semibold leading-snug">{c.title}</h3>
                  <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted-foreground">{c.description}</p>
                  <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                    <span>{c.topics.length} topics</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <>
            <p className="mb-4 text-sm text-muted-foreground" role="status">{filtered.length} {filter} topics across all categories</p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((t) => <TopicCard key={`${t.categorySlug}/${t.slug}`} topic={t} />)}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
