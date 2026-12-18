import { NavLink, useLocation } from "react-router-dom";
import { BOTTOM_TABS } from "@/lib/nav";
import { cn } from "@/lib/utils";

const MobileTabBar = () => {
  const { pathname } = useLocation();

  return (
    <nav
      aria-label="Shortcuts"
      className="fixed inset-x-0 bottom-0 z-40 grid h-[calc(3.75rem+env(safe-area-inset-bottom))] grid-cols-5 border-t chrome-surface-strong pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      {BOTTOM_TABS.map(({ icon: Icon, label, path }) => {
        const isActive = path === "/" ? pathname === "/" : pathname.startsWith(path);
        return (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            className={cn(
              "flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors",
              isActive ? "text-gold" : "text-muted-foreground",
            )}
          >
            <Icon className="size-5" aria-hidden />
            {label}
          </NavLink>
        );
      })}
    </nav>
  );
};

export default MobileTabBar;
