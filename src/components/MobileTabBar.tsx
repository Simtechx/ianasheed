import { Compass, Search, Library, Shapes, Heart } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";

const tabs = [
  { icon: Compass, label: "Home", path: "/" },
  { icon: Search, label: "Search", path: "/search" },
  { icon: Library, label: "Collections", path: "/collections" },
  { icon: Shapes, label: "Kids", path: "/kids" },
  { icon: Heart, label: "Favourites", path: "/favourites" },
];

const MobileTabBar = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
    <nav
      className="fixed left-0 right-0 bottom-0 z-40 flex items-center justify-around h-14 md:hidden chrome-surface-strong border-t pb-[env(safe-area-inset-bottom)]"
      aria-label="Mobile navigation"
    >
      {tabs.map(({ icon: Icon, label, path }) => {
        const isActive = pathname === path;
        return (
          <button
            key={path}
            type="button"
            onClick={() => navigate(path)}
            className="flex flex-col items-center gap-0.5 py-1 min-w-[56px]"
          >
            <span
              className={`w-1 h-1 rounded-full mb-0.5 ${isActive ? "bg-gold" : "bg-transparent"}`}
              aria-hidden
            />
            <Icon className={`w-5 h-5 ${isActive ? "text-cream" : "text-muted-foreground"}`} />
            <span className={`text-[10px] ${isActive ? "text-cream" : "text-muted-foreground"}`}>
              {label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};

export default MobileTabBar;
