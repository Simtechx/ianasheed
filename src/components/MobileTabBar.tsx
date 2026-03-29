import { Compass, Search, Library, Baby, User } from "lucide-react";
import { useState } from "react";

const tabs = [
  { icon: Compass, label: "Discover", id: "discover" },
  { icon: Search, label: "Search", id: "search" },
  { icon: Library, label: "Library", id: "library" },
  { icon: Baby, label: "Kids", id: "kids" },
  { icon: User, label: "Profile", id: "profile" },
];

const MobileTabBar = ({ hasPlayer }: { hasPlayer: boolean }) => {
  const [active, setActive] = useState("discover");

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
      {tabs.map(({ icon: Icon, label, id }) => (
        <button
          key={id}
          onClick={() => setActive(id)}
          className="flex flex-col items-center gap-0.5 py-1 min-w-[56px]"
        >
          {active === id && <span className="w-1 h-1 rounded-full bg-gold mb-0.5" />}
          <Icon className={`w-5 h-5 ${active === id ? "text-cream" : "text-muted-foreground"}`} />
          <span className={`text-[10px] ${active === id ? "text-cream" : "text-muted-foreground"}`}>{label}</span>
        </button>
      ))}
    </nav>
  );
};

export default MobileTabBar;
