import { useState } from "react";
import { useLocation } from "react-router-dom";
import TopBar from "@/components/TopBar";
import Sidebar from "@/components/Sidebar";
import AudioPlayer from "@/components/AudioPlayer";
import MobileTabBar from "@/components/MobileTabBar";
import { Track } from "@/data/mockData";

interface BrowseLayoutProps {
  children: (props: { currentTrack: Track | null; isPlaying: boolean; onPlay: (t: Track) => void }) => React.ReactNode;
}

const BrowseLayout = ({ children }: BrowseLayoutProps) => {
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const handlePlay = (track: Track) => {
    if (currentTrack?.id === track.id) {
      setIsPlaying(!isPlaying);
    } else {
      setCurrentTrack(track);
      setIsPlaying(true);
    }
  };

  const handleClose = () => {
    setCurrentTrack(null);
    setIsPlaying(false);
  };

  return (
    <div className="min-h-screen bg-background grain-overlay">
      <TopBar />
      <Sidebar />
      <main className="pt-14 md:pl-[200px]" style={{ paddingBottom: currentTrack ? 140 : 70 }}>
        {children({ currentTrack, isPlaying, onPlay: handlePlay })}
      </main>
      <AudioPlayer track={currentTrack} isPlaying={isPlaying} onTogglePlay={() => setIsPlaying(!isPlaying)} onClose={handleClose} />
      <MobileTabBar hasPlayer={!!currentTrack} />
    </div>
  );
};

export default BrowseLayout;
