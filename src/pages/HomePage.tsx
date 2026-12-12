import { useState } from "react";
import HeroSection from "@/components/HeroSection";
import ContentSections from "@/components/ContentSections";
import { tracks } from "@/data/mockData";
import { usePlayer } from "@/contexts/PlayerContext";
import { useSidebar } from "@/contexts/SidebarContext";

const HomePage = () => {
  const [activeMood, setActiveMood] = useState<string | null>(null);
  const { currentTrack, playTrack } = usePlayer();
  const { isOpen } = useSidebar();

  const handleStartListening = () => {
    const first = tracks.find((t) => t.category === "general") || tracks[0];
    if (first) playTrack(first);
  };

  return (
    <>
      <HeroSection
        activeMood={activeMood}
        onMoodChange={setActiveMood}
        onStartListening={handleStartListening}
      />
      <div
        className={`px-4 sm:px-6 md:px-10 py-6 sm:py-7 transition-all duration-300 ${
          isOpen ? "md:ml-[200px]" : ""
        }`}
      >
        <ContentSections
          activeMood={activeMood}
          currentTrack={currentTrack}
          onPlayTrack={playTrack}
        />
      </div>
    </>
  );
};

export default HomePage;
