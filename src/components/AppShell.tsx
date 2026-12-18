import { Outlet, useLocation } from "react-router-dom";
import { Suspense, useEffect, useState } from "react";
import TopBar from "@/components/TopBar";
import Sidebar from "@/components/Sidebar";
import NavLinks from "@/components/NavLinks";
import ShellBrand from "@/components/ShellBrand";
import AudioPlayer from "@/components/AudioPlayer";
import MobileTabBar from "@/components/MobileTabBar";
import SiteFooter from "@/components/SiteFooter";
import PageSeo from "@/components/PageSeo";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { usePlayer } from "@/contexts/PlayerContext";
import { cn } from "@/lib/utils";

const RouteFallback = () => (
  <div className="px-4 py-16 min-h-[40vh] flex items-center justify-center" aria-busy="true">
    <div className="w-full max-w-md space-y-3 animate-pulse">
      <div className="h-3 w-24 rounded-full bg-muted/60 mx-auto" />
      <div className="h-8 w-48 rounded-full bg-muted/50 mx-auto" />
      <div className="h-3 w-64 rounded-full bg-muted/40 mx-auto" />
    </div>
  </div>
);

const AppShell = () => {
  const { currentTrack, isPlaying, togglePlay, playNext, playPrevious, closePlayer } = usePlayer();
  const { pathname } = useLocation();
  const [drawer, setDrawer] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const skipFirstFade = useRefTrueOnce();
  const hasPlayer = Boolean(currentTrack);

  useEffect(() => {
    if (skipFirstFade.current) {
      skipFirstFade.current = false;
      return;
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      setPageVisible(true);
      return;
    }

    setPageVisible(false);
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setPageVisible(true));
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [pathname]);

  // Close the modal drawer when crossing into desktop chrome.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => {
      if (mq.matches) setDrawer(false);
    };
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <div className="min-h-dvh bg-background grain-overlay overflow-x-hidden">
      <PageSeo />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-cream focus:px-4 focus:py-2 focus:text-background"
      >
        Skip to content
      </a>

      <Sidebar />

      <Sheet open={drawer} onOpenChange={setDrawer}>
        <SheetContent
          side="left"
          className="flex w-72 flex-col gap-0 border-[var(--chrome-border)] chrome-sidebar p-0 text-cream [&>button]:text-cream"
        >
          <SheetHeader className="border-b border-[var(--chrome-border)] p-4 text-left">
            <SheetTitle className="sr-only">Navigation</SheetTitle>
            <SheetDescription className="sr-only">Browse the iAnasheed library</SheetDescription>
            <ShellBrand onNavigate={() => setDrawer(false)} />
          </SheetHeader>
          <div className="min-h-0 flex-1 overflow-y-auto p-3 pb-8">
            <NavLinks onNavigate={() => setDrawer(false)} />
          </div>
        </SheetContent>
      </Sheet>

      <div className="shell-offset transition-[padding] duration-200 lg:pl-60">
        <TopBar onOpenDrawer={() => setDrawer(true)} />
        <main
          id="main"
          className={cn(
            "shell-main transition-[padding] duration-300 ease-out",
            hasPlayer
              ? "pb-[calc(8.75rem+env(safe-area-inset-bottom))] lg:pb-28"
              : "pb-[calc(7.5rem+env(safe-area-inset-bottom))] lg:pb-20",
          )}
        >
          <Suspense fallback={<RouteFallback />}>
            <div
              className={`transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none ${
                pageVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-1"
              }`}
            >
              <Outlet />
            </div>
          </Suspense>
        </main>
      </div>

      <AudioPlayer
        track={currentTrack}
        isPlaying={isPlaying}
        onTogglePlay={togglePlay}
        onNext={playNext}
        onPrevious={playPrevious}
        onClose={closePlayer}
      />
      <SiteFooter visible={!currentTrack} />
      <MobileTabBar />
    </div>
  );
};

function useRefTrueOnce() {
  const [ref] = useState(() => ({ current: true }));
  return ref;
}

export default AppShell;
