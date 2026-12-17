import { useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { tracks, onePerAlbum } from "@/data/mockData";
import TrackCard from "@/components/TrackCard";
import { usePlayer } from "@/contexts/PlayerContext";
import { getCachedMediaUrl, prefetchMediaKeys, warmImageUrl } from "@/lib/media";

const SearchPage = () => {
  const [params, setParams] = useSearchParams();
  const q = (params.get("q") || "").trim();
  const { currentTrack, isPlaying, playTrack } = usePlayer();

  const results = useMemo(() => {
    if (!q) return onePerAlbum(tracks).slice(0, 48);
    const needle = q.toLowerCase();
    return onePerAlbum(
      tracks.filter(
        (t) =>
          t.title.toLowerCase().includes(needle) ||
          t.artist.toLowerCase().includes(needle) ||
          (t.album || "").toLowerCase().includes(needle) ||
          t.language.toLowerCase().includes(needle) ||
          t.mood.some((m) => m.toLowerCase().includes(needle)),
      ),
    ).slice(0, 120);
  }, [q]);

  useEffect(() => {
    const keys = results.slice(0, 20).map((t) => t.coverKey);
    void prefetchMediaKeys(keys).then(() => {
      for (const key of keys) warmImageUrl(getCachedMediaUrl(key));
    });
  }, [results]);

  return (
    <div className="px-4 sm:px-6 md:px-10 py-6 sm:py-8 max-w-[1600px]">
      <div className="mb-5 sm:mb-6">
        <div className="text-[11px] uppercase tracking-[1.5px] text-gold font-medium mb-1">Search</div>
        <h1 className="text-cream text-xl sm:text-2xl md:text-3xl font-light mb-4">
          {q ? `Results for “${q}”` : "Browse Anasheed"}
        </h1>
        <input
          type="search"
          value={q}
          onChange={(e) => {
            const next = e.target.value;
            if (next) setParams({ q: next }, { replace: true });
            else setParams({}, { replace: true });
          }}
          placeholder="Search by title, artist, album, language…"
          className="w-full max-w-xl glass-1 rounded-full px-4 py-2.5 text-sm text-cream placeholder:text-muted-foreground outline-none"
          autoFocus
        />
      </div>

      {results.length === 0 ? (
        <div className="glass-1 p-8 rounded-2xl text-center text-sm text-muted-foreground">
          No tracks matched “{q}”.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
          {results.map((t, index) => (
            <TrackCard
              key={t.id}
              track={t}
              isPlaying={isPlaying && currentTrack?.id === t.id}
              onPlay={(track) => playTrack(track, results)}
              variant="grid"
              priority={index < 10}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchPage;
