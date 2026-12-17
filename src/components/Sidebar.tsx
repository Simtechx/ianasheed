import { Home, Search, TrendingUp, Sparkles, Users, Library, Globe, Heart, Clock, Shapes, PanelLeftClose } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useSidebar } from "@/contexts/SidebarContext";

const navItems = [
  { icon: Home, label: "Home", path: "/" },
  { icon: Search, label: "Search", path: "/search" },
  { icon: TrendingUp, label: "Popular", path: "/popular" },
  { icon: Sparkles, label: "New", path: "/new" },
  { icon: Users, label: "Artists", path: "/artists" },
  { icon: Library, label: "Collections", path: "/collections" },
  { icon: Globe, label: "Languages", path: "/languages" },
];

const personalItems = [
  { icon: Heart, label: "Favourites", path: "/favourites" },
  { icon: Clock, label: "Recent", path: "/recent" },
  { icon: Shapes, label: "Kids Mode", path: "/kids" },
];

const Sidebar = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { isOpen, toggle } = useSidebar();

  const renderItem = ({ icon: Icon, label, path }: (typeof navItems)[0]) => {
    const isActive = pathname === path;
    return (
      <button
        key={path}
        type="button"
        onClick={() => navigate(path)}
        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200 relative ${
          isActive ? "text-cream" : "text-muted-foreground hover:text-cream"
        }`}
        style={isActive ? { background: "rgba(155,125,255,0.12)" } : undefined}
        onMouseEnter={(e) => {
          if (!isActive) e.currentTarget.style.background = "rgba(155,125,255,0.06)";
        }}
        onMouseLeave={(e) => {
          if (!isActive) e.currentTarget.style.background = "transparent";
        }}
      >
        {isActive && <span className="w-1.5 h-1.5 rounded-full bg-gold absolute left-0" />}
        <Icon className="w-4 h-4" />
        <span>{label}</span>
      </button>
    );
  };

  return (
    <aside
      className={`fixed left-0 top-14 bottom-0 w-[200px] z-40 hidden md:flex flex-col py-4 px-3 pb-28 chrome-sidebar border-r overflow-y-auto transition-transform duration-300 ease-out will-change-transform ${
        isOpen ? "translate-x-0" : "-translate-x-full pointer-events-none"
      }`}
      aria-hidden={!isOpen}
    >
      <div className="flex items-center justify-between px-2 mb-4">
        <div className="text-[10px] uppercase tracking-[1.5px] text-muted-foreground">Menu</div>
        <button
          type="button"
          onClick={toggle}
          className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-muted-foreground hover:text-cream hover:bg-accent/15 transition-colors"
          title="Close sidebar"
          aria-label="Close sidebar"
        >
          <PanelLeftClose className="w-4 h-4" />
        </button>
      </div>

      <div className="mb-6">
        <div className="text-[10px] uppercase tracking-[1.5px] text-muted-foreground px-3 mb-3">Browse</div>
        {navItems.map(renderItem)}
      </div>
      <div>
        <div className="text-[10px] uppercase tracking-[1.5px] text-muted-foreground px-3 mb-3">Personal</div>
        {personalItems.map(renderItem)}
      </div>
    </aside>
  );
};

export default Sidebar;
