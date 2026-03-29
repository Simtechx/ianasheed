import { useLocation } from "react-router-dom";
import TopBar from "@/components/TopBar";
import Sidebar from "@/components/Sidebar";
import MobileTabBar from "@/components/MobileTabBar";
import { Track } from "@/data/mockData";

interface AppLayoutProps {
  children: React.ReactNode;
  currentTrack: Track | null;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onClosePlayer: () => void;
}

const AppLayout = ({ children, currentTrack, isPlaying, onTogglePlay, onClosePlayer }: AppLayoutProps) => {
  const AudioPlayer = require("@/components/AudioPlayer").default;

  return (
    <div className="min-h-screen bg-background grain-overlay">
      <TopBar />
      <Sidebar />
      <main className="pt-14 md:pl-[200px]" style={{ paddingBottom: currentTrack ? 140 : 70 }}>
        {children}
      </main>
      <AudioPlayer track={currentTrack} isPlaying={isPlaying} onTogglePlay={onTogglePlay} onClose={onClosePlayer} />
      <MobileTabBar hasPlayer={!!currentTrack} />
    </div>
  );
};

export default AppLayout;
