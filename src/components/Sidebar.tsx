import { Home, TrendingUp, Sparkles, Users, Library, Globe, Heart, Clock, Baby } from "lucide-react";
import { useState } from "react";

const navItems = [
  { icon: Home, label: "Home", id: "home" },
  { icon: TrendingUp, label: "Popular", id: "popular" },
  { icon: Sparkles, label: "New", id: "new" },
  { icon: Users, label: "Artists", id: "artists" },
  { icon: Library, label: "Collections", id: "collections" },
  { icon: Globe, label: "Languages", id: "languages" },
];

const personalItems = [
  { icon: Heart, label: "Favourites", id: "favourites" },
  { icon: Clock, label: "Recent", id: "recent" },
  { icon: Baby, label: "Kids Mode", id: "kids" },
];

const Sidebar = () => {
  const [active, setActive] = useState("home");

  return (
    <aside
      className="fixed left-0 top-14 bottom-0 w-[200px] z-40 hidden md:flex flex-col py-6 px-3"
      style={{
        background: "rgba(26,16,37,0.6)",
        backdropFilter: "blur(20px)",
      }}
    >
      <div className="mb-6">
        <div className="text-[10px] uppercase tracking-[1.5px] text-muted-foreground px-3 mb-3">
          Browse
        </div>
        {navItems.map(({ icon: Icon, label, id }) => (
          <button
            key={id}
            onClick={() => setActive(id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200 ${
              active === id
                ? "text-cream"
                : "text-muted-foreground hover:text-cream"
            }`}
            style={
              active === id
                ? { background: "rgba(155,125,255,0.12)" }
                : undefined
            }
            onMouseEnter={(e) => {
              if (active !== id) e.currentTarget.style.background = "rgba(155,125,255,0.06)";
            }}
            onMouseLeave={(e) => {
              if (active !== id) e.currentTarget.style.background = "transparent";
            }}
          >
            {active === id && (
              <span className="w-1.5 h-1.5 rounded-full bg-gold absolute -left-0.5" />
            )}
            <Icon className="w-4 h-4" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      <div>
        <div className="text-[10px] uppercase tracking-[1.5px] text-muted-foreground px-3 mb-3">
          Personal
        </div>
        {personalItems.map(({ icon: Icon, label, id }) => (
          <button
            key={id}
            onClick={() => setActive(id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200 ${
              active === id
                ? "text-cream"
                : "text-muted-foreground hover:text-cream"
            }`}
            style={
              active === id
                ? { background: "rgba(155,125,255,0.12)" }
                : undefined
            }
            onMouseEnter={(e) => {
              if (active !== id) e.currentTarget.style.background = "rgba(155,125,255,0.06)";
            }}
            onMouseLeave={(e) => {
              if (active !== id) e.currentTarget.style.background = "transparent";
            }}
          >
            <Icon className="w-4 h-4" />
            <span>{label}</span>
          </button>
        ))}
      </div>
    </aside>
  );
};

export default Sidebar;
