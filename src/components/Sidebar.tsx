import { useSidebar } from "@/contexts/SidebarContext";
import NavLinks from "@/components/NavLinks";
import ShellBrand from "@/components/ShellBrand";
import { cn } from "@/lib/utils";

/** Permanent left rail — desktop `lg+` only. Mobile/tablet use the Sheet drawer. */
const Sidebar = () => {
  const { collapsed } = useSidebar();

  return (
    <aside
      className={cn(
        "shell-aside fixed top-0 bottom-0 left-0 z-30 hidden flex-col overflow-hidden border-r chrome-sidebar transition-[width] duration-200 lg:flex",
        "lg:bottom-[env(safe-area-inset-bottom)]",
        collapsed ? "w-[72px]" : "w-60",
      )}
      aria-label="Sidebar"
    >
      <div
        className={cn(
          "flex h-16 shrink-0 items-center border-b border-[var(--chrome-border)]",
          collapsed ? "justify-center px-2" : "px-4",
        )}
      >
        <ShellBrand compact={collapsed} />
      </div>
      <div className={cn("no-scrollbar flex-1 overflow-y-auto py-5", collapsed ? "px-2.5" : "px-3")}>
        <NavLinks collapsed={collapsed} />
      </div>
    </aside>
  );
};

export default Sidebar;
