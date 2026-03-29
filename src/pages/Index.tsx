import { useState } from "react";
import TopBar from "@/components/TopBar";
import Sidebar from "@/components/Sidebar";
import HeroSection from "@/components/HeroSection";
import ContentSections from "@/components/ContentSections";
import AudioPlayer from "@/components/AudioPlayer";
import MobileTabBar from "@/components/MobileTabBar";
import { Track } from "@/data/mockData";
import { SidebarProvider, useSidebar } from "@/contexts/SidebarContext";

const IndexContent = () => {
  const [activeMood, setActiveMood] = useState<string | null>(null);
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const { isOpen } = useSidebar();

  const handlePlayTrack = (track: Track) => {
    if (currentTrack?.id === track.id) {
      setIsPlaying(!isPlaying);
    } else {
      setCurrentTrack(track);
      setIsPlaying(true);
    }
  };

  const handleClosePlayer = () => {
    setCurrentTrack(null);
    setIsPlaying(false);
  };

  return (
    <div className="min-h-screen bg-background grain-overlay">
      <TopBar />
      <Sidebar />

      <main
        className="pt-14 transition-all duration-300"
        style={{ paddingLeft: isOpen ? 200 : 0, paddingBottom: currentTrack ? 140 : 70 }}
      >
        <HeroSection activeMood={activeMood} onMoodChange={setActiveMood} />
        <div className="px-4 md:px-10 py-7">
          <ContentSections activeMood={activeMood} currentTrack={currentTrack} onPlayTrack={handlePlayTrack} />
        </div>
      </main>

      <AudioPlayer track={currentTrack} isPlaying={isPlaying} onTogglePlay={() => setIsPlaying(!isPlaying)} onClose={handleClosePlayer} />
      <MobileTabBar hasPlayer={!!currentTrack} />
    </div>
  );
};

const Index = () => (
  <SidebarProvider>
    <IndexContent />
  </SidebarProvider>
);

export default Index;
