import { Search, PanelLeftClose, PanelLeft, Sun, Moon } from "lucide-react";
import { useTheme } from "next-themes";
import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import BrandLogo from "@/components/BrandLogo";
import { useSidebar } from "@/contexts/SidebarContext";

const TopBar = () => {
  const { isOpen, toggle } = useSidebar();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const navigate = useNavigate();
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
    <header className="fixed top-0 left-0 right-0 z-50 flex items-center gap-2 h-14 px-3 sm:px-4 md:px-6 chrome-surface border-b">
      <div className="flex items-center gap-2 min-w-0 shrink-0">
        <button
          type="button"
          onClick={toggle}
          className="hidden md:inline-flex items-center justify-center w-9 h-9 rounded-xl text-cream transition-colors hover:bg-accent/15 border border-transparent hover:border-accent/25"
          style={{ background: "hsl(var(--accent-purple) / 0.1)" }}
          title={isOpen ? "Close sidebar" : "Open sidebar"}
          aria-label={isOpen ? "Close sidebar" : "Open sidebar"}
          aria-expanded={isOpen}
        >
          {isOpen ? <PanelLeftClose className="w-5 h-5" /> : <PanelLeft className="w-5 h-5" />}
        </button>
        <Link to="/" className="flex items-center gap-2 min-w-0" title="Home">
          <BrandLogo className="w-8 h-8 sm:w-9 sm:h-9 rounded-full shrink-0 object-cover" />
          <div className="hidden md:block min-w-0">
            <div className="text-cream text-sm font-medium leading-tight">iAnasheed</div>
            <div className="text-[9px] uppercase tracking-[1.5px] text-muted-foreground">Audio Library</div>
          </div>
        </Link>
      </div>

      <form onSubmit={submitSearch} className="flex-1 min-w-0 max-w-md mx-auto">
        <div className="glass-1 flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full">
          <Search className="w-4 h-4 text-muted-foreground shrink-0" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search…"
            className="bg-transparent text-sm text-cream placeholder:text-muted-foreground outline-none w-full min-w-0 md:hidden"
            aria-label="Search"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Anasheed, artists, collections…"
            className="bg-transparent text-sm text-cream placeholder:text-muted-foreground outline-none w-full min-w-0 hidden md:block"
            aria-label="Search"
          />
        </div>
      </form>

      <div className="flex justify-end items-center gap-1.5 sm:gap-2 shrink-0">
        <button
          type="button"
          onClick={() => setTheme(isDark ? "light" : "dark")}
          className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl text-cream transition-colors hover:bg-accent/15 border border-transparent hover:border-accent/25"
          style={{ background: "hsl(var(--accent-purple) / 0.1)" }}
          title={isDark ? "Switch to light mode" : "Switch to dark mode"}
          aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        >
          {!mounted || isDark ? (
            <Sun className="w-[16px] h-[16px] sm:w-[18px] sm:h-[18px]" />
          ) : (
            <Moon className="w-[16px] h-[16px] sm:w-[18px] sm:h-[18px]" />
          )}
        </button>
        <Link
          to="/favourites"
          className="w-8 h-8 sm:w-9 sm:h-9 rounded-full overflow-hidden shrink-0 ring-1 ring-white/10"
          title="Favourites"
          aria-label="Favourites"
        >
          <BrandLogo className="w-full h-full object-cover" title="Favourites" />
        </Link>
      </div>
    </header>
  );
};

export default TopBar;
