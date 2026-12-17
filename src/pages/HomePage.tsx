import { useMemo, useState } from "react";
import HeroSection from "@/components/HeroSection";
import ContentSections from "@/components/ContentSections";
import { tracks } from "@/data/mockData";
import { usePlayer } from "@/contexts/PlayerContext";

const HomePage = () => {
  const [activeMood, setActiveMood] = useState<string | null>(null);
  const { currentTrack, isPlaying, playTrack } = usePlayer();

  const startQueue = useMemo(
    () => tracks.filter((t) => t.category === "general"),
    [],
  );

  const handleStartListening = () => {
    const first = startQueue[0] || tracks[0];
    if (first) playTrack(first, startQueue.length ? startQueue : [first]);
  };

  return (
    <>
      <HeroSection
        activeMood={activeMood}
        onMoodChange={setActiveMood}
        onStartListening={handleStartListening}
      />
      <div className="px-4 sm:px-6 md:px-10 py-6 sm:py-7">
        <ContentSections
          activeMood={activeMood}
          currentTrack={currentTrack}
          isPlaying={isPlaying}
          onPlayTrack={playTrack}
        />
      </div>
    </>
  );
};

export default HomePage;
