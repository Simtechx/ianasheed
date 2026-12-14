import { Outlet } from "react-router-dom";
import TopBar from "@/components/TopBar";
import Sidebar from "@/components/Sidebar";
import AudioPlayer from "@/components/AudioPlayer";
import MobileTabBar from "@/components/MobileTabBar";
import SiteFooter from "@/components/SiteFooter";
import PageSeo from "@/components/PageSeo";
import { usePlayer } from "@/contexts/PlayerContext";

const AppShell = () => {
  const { currentTrack, isPlaying, togglePlay, closePlayer } = usePlayer();

  return (
    <div className="min-h-screen bg-background grain-overlay overflow-x-hidden">
      <PageSeo />
      <TopBar />
      <Sidebar />
      <main
        className={`pt-14 transition-all duration-300 ${
          currentTrack ? "pb-[140px] md:pb-[100px]" : "pb-[120px] md:pb-[60px]"
        }`}
      >
        <Outlet />
      </main>
      <AudioPlayer
        track={currentTrack}
        isPlaying={isPlaying}
        onTogglePlay={togglePlay}
        onClose={closePlayer}
      />
      <SiteFooter visible={!currentTrack} />
      <MobileTabBar />
    </div>
  );
};

export default AppShell;
