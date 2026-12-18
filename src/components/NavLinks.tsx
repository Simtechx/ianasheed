import { NavLink, useLocation } from "react-router-dom";
import { NAV_GROUPS } from "@/lib/nav";
import { cn } from "@/lib/utils";

type NavLinksProps = {
  collapsed?: boolean;
  onNavigate?: () => void;
};

const NavLinks = ({ collapsed = false, onNavigate }: NavLinksProps) => {
  const { pathname } = useLocation();

  return (
    <nav aria-label="Main" className="flex flex-col gap-5">
      {NAV_GROUPS.map((section) => (
        <div key={section.group}>
          {collapsed ? (
            <div className="mx-auto mb-2 h-px w-8 bg-cream/15" aria-hidden />
          ) : (
            <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              {section.group}
            </p>
          )}
          <ul className="flex flex-col gap-0.5">
            {section.items.map(({ icon: Icon, label, path }) => {
              const isActive = path === "/" ? pathname === "/" : pathname.startsWith(path);
              return (
                <li key={path}>
                  <NavLink
                    to={path}
                    end={path === "/"}
                    onClick={onNavigate}
                    title={collapsed ? label : undefined}
                    aria-label={label}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "group relative flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent/10 hover:text-cream",
                      isActive && "bg-accent/15 font-semibold text-cream",
                      collapsed && "justify-center px-0",
                    )}
                  >
                    {isActive ? (
                      <span className="absolute inset-y-2 left-0 w-0.5 rounded-r bg-gold" aria-hidden />
                    ) : null}
                    <Icon className="size-[18px] shrink-0" aria-hidden />
                    {collapsed ? null : <span className="truncate">{label}</span>}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
};

export default NavLinks;
