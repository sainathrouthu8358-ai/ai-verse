import { useCallback, useEffect, useMemo, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useTheme } from "@/hooks/useTheme";
import { Header } from "./Header";
import { MobileDrawer, Sidebar } from "./Sidebar";
import { SearchDialog } from "./SearchDialog";
import { UIContext } from "./UIContext";

export function Layout() {
  const { dark, toggle } = useTheme();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const isHome = pathname === "/";

  const ui = useMemo(() => ({ openSearch: () => setSearchOpen(true), openMenu: () => setMenuOpen(true) }), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      const typing = el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setSearchOpen((o) => !o); }
      else if (e.key === "/" && !typing) { e.preventDefault(); setSearchOpen(true); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // Reset scroll on page change, unless jumping to an anchor.
  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <UIContext.Provider value={ui}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[70] focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground">Skip to content</a>
      <Header dark={dark} onToggleTheme={toggle} />
      <div className="mx-auto flex max-w-[1500px]">
        {!isHome && <Sidebar />}
        <main id="main" className="min-w-0 flex-1"><Outlet /></main>
      </div>
      <MobileDrawer open={menuOpen} onClose={closeMenu} />
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </UIContext.Provider>
  );
}
