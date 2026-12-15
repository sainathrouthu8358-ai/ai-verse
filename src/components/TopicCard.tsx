import { Link } from "react-router-dom";
import { Bookmark, X } from "lucide-react";
import { getCategory, topicPath } from "@/data";
import type { Topic } from "@/types";
import { DifficultyBadge } from "./ui";

export function TopicCard({ topic, onRemove, removeLabel }: { topic: Topic; onRemove?: () => void; removeLabel?: string }) {
  return (
    <div className="group relative rounded-xl border bg-card p-4 shadow-card transition-colors hover:border-primary/50">
      <Link to={topicPath(topic)} className="block after:absolute after:inset-0 after:rounded-xl">
        <div className="text-xs text-muted-foreground">{getCategory(topic.categorySlug)?.title}</div>
        <div className="mt-1 pr-6 text-sm font-semibold leading-snug">{topic.title}</div>
        <p className="mt-1.5 line-clamp-2 text-[13px] text-muted-foreground">{topic.summary}</p>
        <div className="mt-3"><DifficultyBadge level={topic.difficulty} /></div>
      </Link>
      {onRemove && (
        <button
          onClick={onRemove}
          aria-label={removeLabel ?? "Remove"}
          title={removeLabel ?? "Remove"}
          className="absolute right-2 top-2 z-10 rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          {removeLabel?.includes("bookmark") ? <Bookmark className="h-4 w-4 fill-current" /> : <X className="h-4 w-4" />}
        </button>
      )}
    </div>
  );
}
