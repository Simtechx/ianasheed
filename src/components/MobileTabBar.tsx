import { Compass, Search, Library, Baby, User } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";

const tabs = [
  { icon: Compass, label: "Discover", path: "/" },
  { icon: Search, label: "Search", path: "/popular" },
  { icon: Library, label: "Library", path: "/collections" },
  { icon: Baby, label: "Kids", path: "/kids" },
  { icon: User, label: "Profile", path: "/favourites" },
];

const MobileTabBar = ({ hasPlayer }: { hasPlayer: boolean }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
    <nav
      className="fixed left-0 right-0 z-40 flex items-center justify-around h-14 md:hidden"
      style={{
        bottom: hasPlayer ? 70 : 0,
        background: "rgba(26,16,37,0.92)",
        backdropFilter: "blur(20px)",
        borderTop: "1px solid rgba(155,125,255,0.08)",
      }}
    >
      {tabs.map(({ icon: Icon, label, path }) => {
        const isActive = pathname === path;
        return (
          <button
            key={path}
            onClick={() => navigate(path)}
            className="flex flex-col items-center gap-0.5 py-1 min-w-[56px]"
          >
            {isActive && <span className="w-1 h-1 rounded-full bg-gold mb-0.5" />}
            <Icon className={`w-5 h-5 ${isActive ? "text-cream" : "text-muted-foreground"}`} />
            <span className={`text-[10px] ${isActive ? "text-cream" : "text-muted-foreground"}`}>{label}</span>
          </button>
        );
      })}
    </nav>
  );
};

export default MobileTabBar;
