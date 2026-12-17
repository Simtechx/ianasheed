import { Outlet, useLocation } from "react-router-dom";
import { Suspense, useEffect, useState } from "react";
import TopBar from "@/components/TopBar";
import Sidebar from "@/components/Sidebar";
import AudioPlayer from "@/components/AudioPlayer";
import MobileTabBar from "@/components/MobileTabBar";
import SiteFooter from "@/components/SiteFooter";
import PageSeo from "@/components/PageSeo";
import { usePlayer } from "@/contexts/PlayerContext";
import { useSidebar } from "@/contexts/SidebarContext";

/** Stable bottom chrome height so opening the player never shifts page content. */
const MAIN_PAD = "pb-[140px] md:pb-[100px]";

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
  const { isOpen } = useSidebar();
  const { pathname } = useLocation();
  const [pageVisible, setPageVisible] = useState(true);
  const skipFirstFade = useRefTrueOnce();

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

  return (
    <div className="min-h-screen bg-background grain-overlay overflow-x-hidden">
      <PageSeo />
      <TopBar />
      <Sidebar />
      <main
        className={`pt-14 ${MAIN_PAD} transition-[padding] duration-300 ease-out ${
          isOpen ? "md:pl-[200px]" : ""
        }`}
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
