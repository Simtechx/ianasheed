import { lazy } from "react";
import { ThemeProvider } from "next-themes";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LibraryProvider } from "@/contexts/LibraryContext";
import { SidebarProvider } from "@/contexts/SidebarContext";
import { PlayerProvider } from "@/contexts/PlayerContext";
import AppShell from "@/components/AppShell";
import HomePage from "./pages/HomePage";

const SearchPage = lazy(() => import("./pages/SearchPage"));
const NotFound = lazy(() => import("./pages/NotFound"));

const PopularPage = lazy(() => import("./pages/BrowsePages").then((m) => ({ default: m.PopularPage })));
const NewPage = lazy(() => import("./pages/BrowsePages").then((m) => ({ default: m.NewPage })));
const ArtistsPage = lazy(() => import("./pages/BrowsePages").then((m) => ({ default: m.ArtistsPage })));
const ArtistDetailPage = lazy(() =>
  import("./pages/BrowsePages").then((m) => ({ default: m.ArtistDetailPage })),
);
const CollectionsPage = lazy(() =>
  import("./pages/BrowsePages").then((m) => ({ default: m.CollectionsPage })),
);
const CollectionDetailPage = lazy(() =>
  import("./pages/BrowsePages").then((m) => ({ default: m.CollectionDetailPage })),
);
const LanguagesPage = lazy(() => import("./pages/BrowsePages").then((m) => ({ default: m.LanguagesPage })));
const FavouritesPage = lazy(() => import("./pages/BrowsePages").then((m) => ({ default: m.FavouritesPage })));
const RecentPage = lazy(() => import("./pages/BrowsePages").then((m) => ({ default: m.RecentPage })));
const KidsPage = lazy(() => import("./pages/BrowsePages").then((m) => ({ default: m.KidsPage })));

/** Prefetch browse chunk after first paint so nav feels instant. */
if (typeof window !== "undefined") {
  const prefetch = () => {
    void import("./pages/BrowsePages");
    void import("./pages/SearchPage");
  };
  const ric = (window as Window & { requestIdleCallback?: (cb: () => void) => number })
    .requestIdleCallback;
  if (typeof ric === "function") {
    ric(prefetch);
  } else {
    window.setTimeout(prefetch, 1200);
  }
}

const App = () => (
  <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} storageKey="ianasheed-theme">
    <LibraryProvider>
      <PlayerProvider>
        <SidebarProvider>
          <TooltipProvider delayDuration={200}>
            <BrowserRouter>
              <Routes>
                <Route element={<AppShell />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/search" element={<SearchPage />} />
                  <Route path="/popular" element={<PopularPage />} />
                  <Route path="/new" element={<NewPage />} />
                  <Route path="/artists" element={<ArtistsPage />} />
                  <Route path="/artists/:artistId" element={<ArtistDetailPage />} />
                  <Route path="/collections" element={<CollectionsPage />} />
                  <Route path="/collections/:collectionId" element={<CollectionDetailPage />} />
                  <Route path="/languages" element={<LanguagesPage />} />
                  <Route path="/favourites" element={<FavouritesPage />} />
                  <Route path="/recent" element={<RecentPage />} />
                  <Route path="/kids" element={<KidsPage />} />
                  <Route path="*" element={<NotFound />} />
                </Route>
              </Routes>
            </BrowserRouter>
          </TooltipProvider>
        </SidebarProvider>
      </PlayerProvider>
    </LibraryProvider>
  </ThemeProvider>
);

export default App;
