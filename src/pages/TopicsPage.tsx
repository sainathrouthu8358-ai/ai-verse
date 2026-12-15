import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { categories, categoryPath, topicPath } from "@/data";
import { getIcon } from "@/lib/icons";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DifficultyFilter, type Filter } from "@/components/DifficultyFilter";
import { DifficultyBadge } from "@/components/ui";
import { useBookmarks } from "@/hooks/useStoredList";
import { Bookmark } from "lucide-react";

export default function TopicsPage() {
  const [filter, setFilter] = useState<Filter>("all");
  const { bookmarks, remove } = useBookmarks();
  useEffect(() => { document.title = "All topics — AI Verse"; }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-8">
      <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Topics" }]} />
      <h1 className="text-3xl font-semibold tracking-tight">All topics</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">Every article in the library, grouped by category. Pick anything — nothing needs to be read in order.</p>
      <div className="mt-6"><DifficultyFilter value={filter} onChange={setFilter} /></div>

      {bookmarks.length > 0 && (
        <p className="mt-6 text-sm text-muted-foreground">
          <Bookmark className="mr-1 inline h-4 w-4" />{bookmarks.length} bookmarked —{" "}
          <button className="underline underline-offset-2" onClick={() => bookmarks.forEach(remove)}>clear all</button>
        </p>
      )}

      <div className="mt-8 space-y-10">
        {categories.map((c, i) => {
          const topics = c.topics.filter((t) => filter === "all" || t.difficulty === filter);
          if (!topics.length) return null;
          const Icon = getIcon(c.icon);
          return (
            <section key={c.slug} aria-labelledby={`h-${c.slug}`}>
              <Link to={categoryPath(c.slug)} className="group flex items-center gap-3">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary-soft text-primary"><Icon className="h-4 w-4" /></span>
                <h2 id={`h-${c.slug}`} className="text-lg font-semibold group-hover:text-primary">{i + 1}. {c.title}</h2>
              </Link>
              <ul className="mt-3 divide-y rounded-xl border bg-card">
                {topics.map((t) => (
                  <li key={t.slug}>
                    <Link to={topicPath(t)} className="flex items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-muted/60">
                      <span className="flex-1">{t.title}</span>
                      {bookmarks.includes(`${t.categorySlug}/${t.slug}`) && <Bookmark className="h-3.5 w-3.5 fill-primary text-primary" aria-label="Bookmarked" />}
                      <DifficultyBadge level={t.difficulty} />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
