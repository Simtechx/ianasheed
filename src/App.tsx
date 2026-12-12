import { lazy, Suspense } from "react";
import { ThemeProvider } from "next-themes";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LibraryProvider } from "@/contexts/LibraryContext";
import { SidebarProvider } from "@/contexts/SidebarContext";
import { PlayerProvider } from "@/contexts/PlayerContext";
import AppShell from "@/components/AppShell";

const HomePage = lazy(() => import("./pages/HomePage"));
const SearchPage = lazy(() => import("./pages/SearchPage"));
const NotFound = lazy(() => import("./pages/NotFound"));

const PopularPage = lazy(() => import("./pages/BrowsePages").then((m) => ({ default: m.PopularPage })));
const NewPage = lazy(() => import("./pages/BrowsePages").then((m) => ({ default: m.NewPage })));
const ArtistsPage = lazy(() => import("./pages/BrowsePages").then((m) => ({ default: m.ArtistsPage })));
const CollectionsPage = lazy(() =>
  import("./pages/BrowsePages").then((m) => ({ default: m.CollectionsPage })),
);
const LanguagesPage = lazy(() => import("./pages/BrowsePages").then((m) => ({ default: m.LanguagesPage })));
const FavouritesPage = lazy(() => import("./pages/BrowsePages").then((m) => ({ default: m.FavouritesPage })));
const RecentPage = lazy(() => import("./pages/BrowsePages").then((m) => ({ default: m.RecentPage })));
const KidsPage = lazy(() => import("./pages/BrowsePages").then((m) => ({ default: m.KidsPage })));

const RouteFallback = () => (
  <div className="px-4 py-16 text-center text-sm text-muted-foreground">Loading…</div>
);

const App = () => (
  <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} storageKey="ianasheed-theme">
    <LibraryProvider>
      <PlayerProvider>
        <SidebarProvider>
          <TooltipProvider>
            <BrowserRouter>
              <Suspense fallback={<RouteFallback />}>
                <Routes>
                  <Route element={<AppShell />}>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/search" element={<SearchPage />} />
                    <Route path="/popular" element={<PopularPage />} />
                    <Route path="/new" element={<NewPage />} />
                    <Route path="/artists" element={<ArtistsPage />} />
                    <Route path="/collections" element={<CollectionsPage />} />
                    <Route path="/languages" element={<LanguagesPage />} />
                    <Route path="/favourites" element={<FavouritesPage />} />
                    <Route path="/recent" element={<RecentPage />} />
                    <Route path="/kids" element={<KidsPage />} />
                    <Route path="*" element={<NotFound />} />
                  </Route>
                </Routes>
              </Suspense>
            </BrowserRouter>
          </TooltipProvider>
        </SidebarProvider>
      </PlayerProvider>
    </LibraryProvider>
  </ThemeProvider>
);

export default App;
