import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getCategory } from "@/data";
import { getIcon } from "@/lib/icons";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DifficultyFilter, type Filter } from "@/components/DifficultyFilter";
import { TopicCard } from "@/components/TopicCard";
import NotFoundPage from "./NotFoundPage";

export default function CategoryPage() {
  const { category } = useParams();
  const cat = getCategory(category);
  const [filter, setFilter] = useState<Filter>("all");
  useEffect(() => { if (cat) document.title = `${cat.title} — AI Verse`; }, [cat]);
  if (!cat) return <NotFoundPage />;

  const Icon = getIcon(cat.icon);
  const topics = cat.topics.filter((t) => filter === "all" || t.difficulty === filter);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-8">
      <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Topics", to: "/topics" }, { label: cat.title }]} />
      <div className="flex items-start gap-4">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary"><Icon className="h-5 w-5" /></span>
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">{cat.title}</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">{cat.description}</p>
        </div>
      </div>
      <div className="mt-6"><DifficultyFilter value={filter} onChange={setFilter} /></div>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {topics.map((t) => <TopicCard key={t.slug} topic={t} />)}
      </div>
      {topics.length === 0 && <p className="mt-8 text-sm text-muted-foreground">No {filter} topics in this category.</p>}
    </div>
  );
}
