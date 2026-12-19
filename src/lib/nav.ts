import {
  Clock,
  Globe,
  Heart,
  Home,
  Library,
  Search,
  Shapes,
  Sparkles,
  TrendingUp,
  Users,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  icon: LucideIcon;
  label: string;
  path: string;
};

export const NAV_GROUPS: { group: string; items: NavItem[] }[] = [
  {
    group: "Browse",
    items: [
      { icon: Home, label: "Home", path: "/" },
      { icon: Search, label: "Search", path: "/search" },
      { icon: TrendingUp, label: "Popular", path: "/popular" },
      { icon: Sparkles, label: "New", path: "/new" },
      { icon: Users, label: "Artists", path: "/artists" },
      { icon: Library, label: "Collections", path: "/collections" },
      { icon: Globe, label: "Languages", path: "/languages" },
    ],
  },
  {
    group: "Personal",
    items: [
      { icon: Heart, label: "Favourites", path: "/favourites" },
      { icon: Clock, label: "Recent", path: "/recent" },
      { icon: Shapes, label: "Kids Mode", path: "/kids" },
    ],
  },
];

export const BOTTOM_TABS: NavItem[] = [
  { icon: Home, label: "Home", path: "/" },
  { icon: Search, label: "Search", path: "/search" },
  { icon: Library, label: "Collections", path: "/collections" },
  { icon: Shapes, label: "Kids", path: "/kids" },
  { icon: Heart, label: "Favourites", path: "/favourites" },
];

export function pageLabel(pathname: string): string {
  if (pathname === "/") return "Home";
  if (pathname.startsWith("/artists/")) return "Artists";
  if (pathname.startsWith("/collections/")) return "Collections";
  const all = NAV_GROUPS.flatMap((section) => section.items);
  return all.find((item) => item.path !== "/" && pathname.startsWith(item.path))?.label ?? "iAnasheed";
}
