import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";
import BrowseLayout from "@/components/BrowseLayout";
import {
  PopularPage,
  NewPage,
  ArtistsPage,
  CollectionsPage,
  LanguagesPage,
  FavouritesPage,
  RecentPage,
  KidsPage,
} from "./pages/BrowsePages";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/popular" element={<BrowseLayout>{({ currentTrack, onPlay }) => <PopularPage currentTrack={currentTrack} onPlay={onPlay} />}</BrowseLayout>} />
          <Route path="/new" element={<BrowseLayout>{({ currentTrack, onPlay }) => <NewPage currentTrack={currentTrack} onPlay={onPlay} />}</BrowseLayout>} />
          <Route path="/artists" element={<BrowseLayout>{() => <ArtistsPage />}</BrowseLayout>} />
          <Route path="/collections" element={<BrowseLayout>{() => <CollectionsPage />}</BrowseLayout>} />
          <Route path="/languages" element={<BrowseLayout>{({ currentTrack, onPlay }) => <LanguagesPage currentTrack={currentTrack} onPlay={onPlay} />}</BrowseLayout>} />
          <Route path="/favourites" element={<BrowseLayout>{() => <FavouritesPage />}</BrowseLayout>} />
          <Route path="/recent" element={<BrowseLayout>{() => <RecentPage />}</BrowseLayout>} />
          <Route path="/kids" element={<BrowseLayout>{({ currentTrack, onPlay }) => <KidsPage currentTrack={currentTrack} onPlay={onPlay} />}</BrowseLayout>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
