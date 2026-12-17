import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Track } from "@/data/mockData";
import { useLibrary } from "@/contexts/LibraryContext";

interface PlayerContextType {
  currentTrack: Track | null;
  isPlaying: boolean;
  /** Play a track; optional queue scopes next/prev + end-of-track advance. */
  playTrack: (track: Track, queue?: Track[]) => void;
  togglePlay: () => void;
  playNext: () => void;
  playPrevious: () => void;
  closePlayer: () => void;
}

const PlayerContext = createContext<PlayerContextType | null>(null);

export const PlayerProvider = ({ children }: { children: ReactNode }) => {
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const queueRef = useRef<Track[]>([]);
  const indexRef = useRef(0);
  const { logPlay } = useLibrary();

  const playTrack = useCallback(
    (track: Track, queue?: Track[]) => {
      let same = false;
      setCurrentTrack((prev) => {
        same = prev?.id === track.id;
        return same ? prev : track;
      });

      if (same) {
        setIsPlaying((playing) => !playing);
        return;
      }

      const nextQueue = queue?.length ? queue : [track];
      const idx = nextQueue.findIndex((t) => t.id === track.id);
      queueRef.current = nextQueue;
      indexRef.current = idx >= 0 ? idx : 0;
      logPlay(track.id);
      setIsPlaying(true);
    },
    [logPlay],
  );

  const togglePlay = useCallback(() => setIsPlaying((p) => !p), []);

  const playNext = useCallback(() => {
    const queue = queueRef.current;
    if (!queue.length) {
      setIsPlaying(false);
      return;
    }
    const nextIdx = indexRef.current + 1;
    if (nextIdx >= queue.length) {
      setIsPlaying(false);
      return;
    }
    const next = queue[nextIdx];
    indexRef.current = nextIdx;
    setCurrentTrack(next);
    logPlay(next.id);
    setIsPlaying(true);
  }, [logPlay]);

  const playPrevious = useCallback(() => {
    const queue = queueRef.current;
    if (!queue.length) return;
    const prevIdx = indexRef.current - 1;
    if (prevIdx < 0) {
      // Stay on first track; AudioPlayer restarts from 0 when currentTime is past threshold.
      setCurrentTrack(queue[0]);
      setIsPlaying(true);
      return;
    }
    const previous = queue[prevIdx];
    indexRef.current = prevIdx;
    setCurrentTrack(previous);
    logPlay(previous.id);
    setIsPlaying(true);
  }, [logPlay]);

  const closePlayer = useCallback(() => {
    setCurrentTrack(null);
    setIsPlaying(false);
    queueRef.current = [];
    indexRef.current = 0;
  }, []);

  const value = useMemo(
    () => ({
      currentTrack,
      isPlaying,
      playTrack,
      togglePlay,
      playNext,
      playPrevious,
      closePlayer,
    }),
    [currentTrack, isPlaying, playTrack, togglePlay, playNext, playPrevious, closePlayer],
  );

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
};

export const usePlayer = () => {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error("usePlayer must be used within PlayerProvider");
  return ctx;
};
