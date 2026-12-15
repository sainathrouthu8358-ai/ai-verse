import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ChevronRight, X } from "lucide-react";
import { categories, categoryPath, topicPath } from "@/data";
import { getIcon } from "@/lib/icons";
import { cn } from "@/lib/utils";
import { IconButton } from "./ui";

function Nav({ onNavigate }: { onNavigate?: () => void }) {
  const { pathname } = useLocation();
  const activeCat = pathname.split("/")[2];
  const [open, setOpen] = useState<Set<string>>(() => new Set(activeCat ? [activeCat] : []));

  // Always reveal the category of the page being read.
  useEffect(() => {
    if (activeCat) setOpen((s) => (s.has(activeCat) ? s : new Set(s).add(activeCat)));
  }, [activeCat]);

  const toggle = (slug: string) =>
    setOpen((s) => {
      const n = new Set(s);
      n.has(slug) ? n.delete(slug) : n.add(slug);
      return n;
    });

  return (
    <nav aria-label="Topics" className="space-y-0.5 p-3">
      {categories.map((c, idx) => {
        const Icon = getIcon(c.icon);
        const isOpen = open.has(c.slug);
        const panelId = `nav-${c.slug}`;
        return (
          <div key={c.slug}>
            <div className={cn("flex items-center rounded-lg", activeCat === c.slug && "bg-muted")}>
              <button
                onClick={() => toggle(c.slug)}
                aria-expanded={isOpen}
                aria-controls={panelId}
                aria-label={`${isOpen ? "Collapse" : "Expand"} ${c.title}`}
                className="grid h-8 w-8 shrink-0 place-items-center text-muted-foreground"
              >
                <ChevronRight className={cn("h-4 w-4 transition-transform", isOpen && "rotate-90")} />
              </button>
              <Link
                to={categoryPath(c.slug)}
                onClick={onNavigate}
                className="flex min-w-0 flex-1 items-center gap-2 py-1.5 pr-2 text-[13.5px] font-medium"
              >
                <Icon className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
                <span className="truncate"><span className="text-muted-foreground tabular-nums">{idx + 1}.</span> {c.title}</span>
              </Link>
            </div>
            {isOpen && (
              <ul id={panelId} className="animate-in my-1 ml-4 space-y-px border-l pl-2">
                {c.topics.map((t) => (
                  <li key={t.slug}>
                    <NavLink
                      to={topicPath(t)}
                      onClick={onNavigate}
                      className={({ isActive }) =>
                        cn(
                          "block rounded-md px-2.5 py-1 text-[13px] leading-snug transition-colors",
                          isActive ? "bg-primary-soft font-medium text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                        )
                      }
                    >
                      {t.title}
                    </NavLink>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </nav>
  );
}

export function Sidebar() {
  return (
    <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-72 shrink-0 overflow-y-auto overscroll-contain border-r lg:block">
      <Nav />
    </aside>
  );
}

export function MobileDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { pathname } = useLocation();
  useEffect(onClose, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  return (
    <div className={cn("fixed inset-0 z-50 lg:hidden", !open && "pointer-events-none")} aria-hidden={!open}>
      <div onClick={onClose} className={cn("absolute inset-0 bg-black/40 transition-opacity", open ? "opacity-100" : "opacity-0")} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Navigation"
        className={cn("absolute inset-y-0 left-0 flex w-[85%] max-w-sm flex-col bg-background shadow-xl transition-transform duration-200", open ? "translate-x-0" : "-translate-x-full")}
      >
        <div className="flex h-14 items-center justify-between border-b px-4">
          <span className="font-semibold">Browse topics</span>
          <IconButton onClick={onClose} aria-label="Close navigation"><X className="h-5 w-5" /></IconButton>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain">{open && <Nav onNavigate={onClose} />}</div>
      </div>
    </div>
  );
}
