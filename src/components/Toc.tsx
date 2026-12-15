import { useEffect, useState } from "react";
import { Bookmark } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TocItem } from "@/types";

export function Toc({ items, bookmarked, onBookmark }: { items: TocItem[]; bookmarked: boolean; onBookmark: () => void }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    if (!items.length) return;
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-80px 0px -65% 0px" },
    );
    els.forEach((e) => obs.observe(e));
    return () => obs.disconnect();
  }, [items]);

  return (
    <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-60 shrink-0 overflow-y-auto py-10 pl-2 pr-5 xl:block">
      <button
        onClick={onBookmark}
        aria-pressed={bookmarked}
        className={cn("mb-6 flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors hover:bg-muted", bookmarked && "border-primary/40 bg-primary-soft text-primary")}
      >
        <Bookmark className={cn("h-4 w-4", bookmarked && "fill-current")} />
        {bookmarked ? "Bookmarked" : "Bookmark this topic"}
      </button>
      {items.length > 0 && (
        <nav aria-label="On this page">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">On this page</p>
          <ul className="space-y-0.5 border-l">
            {items.map((i) => (
              <li key={i.id}>
                <a
                  href={`#${i.id}`}
                  className={cn(
                    "-ml-px block border-l py-1 text-[13px] leading-snug transition-colors",
                    i.level === 3 ? "pl-6" : "pl-3",
                    active === i.id ? "border-primary font-medium text-primary" : "border-transparent text-muted-foreground hover:text-foreground",
                  )}
                >
                  {i.text}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </aside>
  );
}
