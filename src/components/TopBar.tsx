import { Menu, Moon, PanelLeft, Search, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { FormEvent, useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useSidebar } from "@/contexts/SidebarContext";
import { pageLabel } from "@/lib/nav";

type TopBarProps = {
  onOpenDrawer: () => void;
};

const TopBar = ({ onOpenDrawer }: TopBarProps) => {
  const { collapsed, toggleCollapsed } = useSidebar();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState(params.get("q") || "");

  useEffect(() => setMounted(true), []);
  useEffect(() => setQuery(params.get("q") || ""), [params]);

  const isDark = (resolvedTheme ?? theme) === "dark";

  const submitSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b chrome-surface px-4 backdrop-blur-xl sm:px-6 lg:px-10">
      <button
        type="button"
        onClick={onOpenDrawer}
        aria-label="Open navigation"
        className="grid size-10 shrink-0 place-items-center rounded-full border border-[var(--chrome-border)] bg-card/60 text-cream lg:hidden"
      >
        <Menu className="size-4" aria-hidden />
      </button>
      <button
        type="button"
        onClick={toggleCollapsed}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        aria-pressed={collapsed}
        className="hidden size-10 shrink-0 place-items-center rounded-full border border-[var(--chrome-border)] bg-card/60 text-cream hover:bg-accent/15 lg:grid"
      >
        <PanelLeft className="size-4" aria-hidden />
      </button>
      <p className="hidden shrink-0 text-sm font-semibold text-muted-foreground md:block">
        {pageLabel(pathname)}
      </p>
      <div className="flex min-w-0 flex-1 justify-end gap-2">
        <form onSubmit={submitSearch} role="search" className="relative min-w-0 flex-1 sm:max-w-md">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Anasheed, artists, collections…"
            aria-label="Search"
            className="h-10 w-full rounded-full border border-[var(--chrome-border)] bg-card/60 pr-4 pl-10 text-sm text-cream outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
          />
        </form>
        <button
          type="button"
          onClick={() => setTheme(isDark ? "light" : "dark")}
          className="grid size-10 shrink-0 place-items-center rounded-full border border-[var(--chrome-border)] bg-card/60 text-cream hover:bg-accent/15"
          title={isDark ? "Switch to light mode" : "Switch to dark mode"}
          aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        >
          {!mounted ? (
            <span className="size-4" aria-hidden />
          ) : isDark ? (
            <Sun className="size-4" aria-hidden />
          ) : (
            <Moon className="size-4" aria-hidden />
          )}
        </button>
      </div>
    </header>
  );
};

export default TopBar;
