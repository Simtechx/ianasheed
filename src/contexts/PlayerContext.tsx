import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { Track } from "@/data/mockData";
import { useLibrary } from "@/contexts/LibraryContext";

interface PlayerContextType {
  currentTrack: Track | null;
  isPlaying: boolean;
  playTrack: (track: Track) => void;
  togglePlay: () => void;
  closePlayer: () => void;
}

const PlayerContext = createContext<PlayerContextType | null>(null);

export const PlayerProvider = ({ children }: { children: ReactNode }) => {
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const { logPlay } = useLibrary();

  const playTrack = useCallback(
    (track: Track) => {
      setCurrentTrack((prev) => {
        if (prev?.id === track.id) {
          setIsPlaying((playing) => !playing);
          return prev;
        }
        logPlay(track.id);
        setIsPlaying(true);
        return track;
      });
    },
    [logPlay],
  );

  const togglePlay = useCallback(() => setIsPlaying((p) => !p), []);
  const closePlayer = useCallback(() => {
    setCurrentTrack(null);
    setIsPlaying(false);
  }, []);

  const value = useMemo(
    () => ({ currentTrack, isPlaying, playTrack, togglePlay, closePlayer }),
    [currentTrack, isPlaying, playTrack, togglePlay, closePlayer],
  );

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
};

export const usePlayer = () => {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error("usePlayer must be used within PlayerProvider");
  return ctx;
};
