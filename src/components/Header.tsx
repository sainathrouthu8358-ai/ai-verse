import { Link, NavLink } from "react-router-dom";
import { Menu, Moon, Search, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { IconButton, Kbd } from "./ui";
import { useUI } from "./UIContext";

const navClass = ({ isActive }: { isActive: boolean }) =>
  cn("rounded-md px-3 py-1.5 text-sm transition-colors hover:text-foreground", isActive ? "text-foreground font-medium" : "text-muted-foreground");

export function Header({ dark, onToggleTheme }: { dark: boolean; onToggleTheme: () => void }) {
  const { openSearch, openMenu } = useUI();
  const isMac = typeof navigator !== "undefined" && /Mac/i.test(navigator.platform);

  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-[1500px] items-center gap-2 px-3 sm:px-5">
        <IconButton onClick={openMenu} aria-label="Open navigation" className="lg:hidden"><Menu className="h-5 w-5" /></IconButton>

        <Link to="/" className="flex shrink-0 items-center gap-2 whitespace-nowrap pr-2 font-semibold tracking-tight">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-primary text-primary-foreground" aria-hidden>
            <svg viewBox="0 0 32 32" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4"><circle cx="16" cy="16" r="5" /><circle cx="16" cy="16" r="12" strokeOpacity=".55" /></svg>
          </span>
          <span>AI Verse</span>
        </Link>

        <nav aria-label="Main" className="ml-2 hidden items-center sm:flex">
          <NavLink to="/" end className={navClass}>Home</NavLink>
          <NavLink to="/topics" end className={navClass}>Topics</NavLink>
        </nav>

        <button
          onClick={openSearch}
          className="ml-auto flex h-9 w-full max-w-sm items-center gap-2 rounded-lg border bg-muted/50 px-3 text-sm text-muted-foreground transition-colors hover:bg-muted sm:ml-auto md:max-w-md"
          aria-label="Search topics"
        >
          <Search className="h-4 w-4 shrink-0" />
          <span className="truncate">Search topics…</span>
          <span className="ml-auto hidden items-center gap-1 sm:flex"><Kbd>{isMac ? "⌘" : "Ctrl"}</Kbd><Kbd>K</Kbd></span>
        </button>

        <IconButton onClick={onToggleTheme} aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}>
          {dark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
        </IconButton>
      </div>
    </header>
  );
}
