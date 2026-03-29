import { Search, PanelLeftClose, PanelLeft } from "lucide-react";
import logo from "@/assets/logo.png";
import { useSidebar } from "@/contexts/SidebarContext";

const TopBar = () => {
  const { isOpen, toggle } = useSidebar();

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 flex items-center h-14 px-4 md:px-6"
      style={{
        background: "rgba(26,16,37,0.85)",
        backdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(155,125,255,0.08)",
      }}
    >
      {/* Left: Logo + Sidebar Toggle */}
      <div className="flex items-center gap-2.5 min-w-[180px]">
        <button
          onClick={toggle}
          className="hidden md:flex items-center justify-center w-8 h-8 rounded-lg text-muted-foreground hover:text-cream transition-colors hover:bg-accent/10"
          title={isOpen ? "Close sidebar" : "Open sidebar"}
        >
          {isOpen ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeft className="w-4 h-4" />}
        </button>
        <img src={logo} alt="iAnasheed" className="w-9 h-9 rounded-full" />
        <div className="hidden sm:block">
          <div className="text-cream text-sm font-medium leading-tight">iAnasheed</div>
          <div className="text-[9px] uppercase tracking-[1.5px] text-muted-foreground">Audio Library</div>
        </div>
      </div>

      {/* Center: Search */}
      <div className="flex-1 max-w-md mx-auto">
        <div className="glass-1 flex items-center gap-2 px-4 py-2 rounded-full">
          <Search className="w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search Anasheed, artists, collections…"
            className="bg-transparent text-sm text-cream placeholder:text-muted-foreground outline-none w-full"
          />
        </div>
      </div>

      {/* Right: Avatar */}
      <div className="min-w-[180px] flex justify-end">
        <div className="w-8 h-8 rounded-full bg-surface-deep flex items-center justify-center">
          <span className="text-cream text-xs font-medium">U</span>
        </div>
      </div>
    </header>
  );
};

export default TopBar;
