import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CornerDownLeft, FileText, FolderOpen, Search } from "lucide-react";
import { useSearch } from "@/hooks/useSearch";
import { cn } from "@/lib/utils";
import { DifficultyBadge, Highlight, Kbd } from "./ui";

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const navigate = useNavigate();
  const { results, loading, query: q } = useSearch(query, open);
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 0);
      document.body.style.overflow = "hidden";
      return () => { document.body.style.overflow = ""; };
    }
  }, [open]);

  useEffect(() => setActive(0), [q]);
  useEffect(() => {
    listRef.current?.querySelector(`[data-idx="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  if (!open) return null;

  const go = (path: string) => {
    onClose();
    navigate(path);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") onClose();
    else if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === "Enter" && results[active]) go(results[active].path);
    else if (e.key === "Tab") e.preventDefault(); // keep focus inside the input
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center px-3 pt-[10vh] sm:pt-[14vh]" onKeyDown={onKeyDown}>
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-label="Search" className="animate-in relative w-full max-w-xl overflow-hidden rounded-2xl border bg-background shadow-2xl">
        <div className="flex items-center gap-3 border-b px-4">
          <Search className="h-4 w-4 text-muted-foreground" aria-hidden />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            role="combobox"
            aria-expanded="true"
            aria-controls="search-results"
            aria-activedescendant={results[active] ? `search-opt-${active}` : undefined}
            aria-label="Search topics, concepts and terminology"
            placeholder="Search topics, concepts, terminology…"
            className="h-12 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground"
            autoComplete="off"
            spellCheck={false}
          />
          <Kbd>Esc</Kbd>
        </div>

        <ul id="search-results" ref={listRef} role="listbox" className="max-h-[60vh] overflow-y-auto p-2">
          {results.map((r, i) => (
            <li key={r.path} id={`search-opt-${i}`} data-idx={i} role="option" aria-selected={i === active}>
              <button
                onClick={() => go(r.path)}
                onMouseMove={() => setActive(i)}
                tabIndex={-1}
                className={cn("flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left", i === active && "bg-muted")}
              >
                {r.kind === "category" ? <FolderOpen className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> : <FileText className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />}
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="truncate text-sm font-medium"><Highlight text={r.title} terms={terms} /></span>
                    {r.topic && <DifficultyBadge level={r.topic.difficulty} className="hidden sm:inline-flex" />}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">{r.categoryTitle}</span>
                  <span className="mt-0.5 line-clamp-2 text-xs text-muted-foreground/90"><Highlight text={r.snippet} terms={terms} /></span>
                </span>
                {i === active && <CornerDownLeft className="mt-1 h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden />}
              </button>
            </li>
          ))}
          {!q && <li className="px-4 py-8 text-center text-sm text-muted-foreground">Type to search across every topic, definition and article.</li>}
          {q && loading && <li className="px-4 py-8 text-center text-sm text-muted-foreground">Preparing search…</li>}
          {q && !loading && results.length === 0 && (
            <li className="px-4 py-8 text-center text-sm">
              <p className="font-medium">No results for “{q}”</p>
              <p className="mt-1 text-muted-foreground">Try a shorter or more general term, such as “embedding”, “agent” or “prompt”.</p>
            </li>
          )}
        </ul>

        <div className="flex items-center gap-4 border-t px-4 py-2 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1"><Kbd>↑</Kbd><Kbd>↓</Kbd> navigate</span>
          <span className="flex items-center gap-1"><Kbd>↵</Kbd> open</span>
          <span className="ml-auto hidden sm:inline">{results.length > 0 && `${results.length} result${results.length > 1 ? "s" : ""}`}</span>
        </div>
      </div>
    </div>
  );
}
