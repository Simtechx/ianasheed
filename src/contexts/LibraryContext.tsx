import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { tracks, type Track } from "@/data/mockData";

const FAV_KEY = "ianasheed-favourites";
const RECENT_KEY = "ianasheed-recent";
const RECENT_LIMIT = 80;

export interface RecentEntry {
  trackId: string;
  playedAt: number;
}

export interface RecentPlay {
  track: Track;
  playedAt: number;
}

interface LibraryContextType {
  favouriteTracks: Track[];
  recentPlays: RecentPlay[];
  isFavourite: (trackId: string) => boolean;
  toggleFavourite: (trackId: string) => void;
  logPlay: (trackId: string) => void;
  clearRecent: () => void;
}

const LibraryContext = createContext<LibraryContextType | null>(null);

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function resolveTracks(ids: string[]): Track[] {
  const byId = new Map(tracks.map((t) => [t.id, t]));
  return ids.map((id) => byId.get(id)).filter((t): t is Track => Boolean(t));
}

export const LibraryProvider = ({ children }: { children: ReactNode }) => {
  const [favouriteIds, setFavouriteIds] = useState<string[]>(() =>
    readJson<string[]>(FAV_KEY, []),
  );
  const [recent, setRecent] = useState<RecentEntry[]>(() =>
    readJson<RecentEntry[]>(RECENT_KEY, []),
  );

  useEffect(() => {
    localStorage.setItem(FAV_KEY, JSON.stringify(favouriteIds));
  }, [favouriteIds]);

  useEffect(() => {
    localStorage.setItem(RECENT_KEY, JSON.stringify(recent));
  }, [recent]);

  const isFavourite = useCallback(
    (trackId: string) => favouriteIds.includes(trackId),
    [favouriteIds],
  );

  const toggleFavourite = useCallback((trackId: string) => {
    setFavouriteIds((prev) =>
      prev.includes(trackId) ? prev.filter((id) => id !== trackId) : [trackId, ...prev],
    );
  }, []);

  const logPlay = useCallback((trackId: string) => {
    setRecent((prev) => {
      const next = [{ trackId, playedAt: Date.now() }, ...prev.filter((e) => e.trackId !== trackId)];
      return next.slice(0, RECENT_LIMIT);
    });
  }, []);

  const clearRecent = useCallback(() => setRecent([]), []);

  const favouriteTracks = useMemo(() => resolveTracks(favouriteIds), [favouriteIds]);
  const recentPlays = useMemo(() => {
    const byId = new Map(tracks.map((t) => [t.id, t]));
    return recent
      .map((entry) => {
        const track = byId.get(entry.trackId);
        return track ? { track, playedAt: entry.playedAt } : null;
      })
      .filter((entry): entry is RecentPlay => Boolean(entry));
  }, [recent]);

  const value = useMemo(
    () => ({
      favouriteTracks,
      recentPlays,
      isFavourite,
      toggleFavourite,
      logPlay,
      clearRecent,
    }),
    [favouriteTracks, recentPlays, isFavourite, toggleFavourite, logPlay, clearRecent],
  );

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
};

export const useLibrary = () => {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error("useLibrary must be used within LibraryProvider");
  return ctx;
};
