import { Heart, Play } from "lucide-react";
import { Track } from "@/data/mockData";
import CoverImage from "@/components/CoverImage";
import { useLibrary } from "@/contexts/LibraryContext";

interface TrackCardProps {
  track: Track;
  /** True only while this track is the active, currently playing item. */
  isPlaying?: boolean;
  onPlay: (track: Track) => void;
  /** grid = fill cell; rail = fixed carousel width */
  variant?: "grid" | "rail";
  /** Eager-load cover (first viewport cards). */
  priority?: boolean;
}

const artGradients = [
  "linear-gradient(135deg, #2D1F45, #5A4578)",
  "linear-gradient(135deg, #3D2A5C, #4B3366)",
  "linear-gradient(135deg, #4B3366, #2D1F45)",
  "linear-gradient(135deg, #1A1025, #3D2A5C)",
  "linear-gradient(135deg, #5A4578, #2D1F45)",
];

const TrackCard = ({ track, isPlaying, onPlay, variant = "rail", priority = false }: TrackCardProps) => {
  const { isFavourite, toggleFavourite } = useLibrary();
  const liked = isFavourite(track.id);
  const gradientIndex =
    parseInt(track.id.replace(/\D/g, "").slice(0, 4) || "0", 16) % artGradients.length;
  const fallbackGlyph = (track.artist.replace(/^[^a-zA-Z\u0600-\u06FF]+/, "").charAt(0) || "ن").toUpperCase();
  const glyphFallback = (
    <span className="absolute inset-0 flex items-center justify-center text-4xl sm:text-5xl font-serif opacity-30 text-cream select-none">
      {fallbackGlyph}
    </span>
  );

  return (
    <div
      className={`min-w-0 card-hover cursor-pointer group ${
        variant === "grid" ? "w-full" : "w-[140px] sm:w-[160px] md:w-[168px] flex-shrink-0"
      }`}
      onClick={() => onPlay(track)}
    >
      <div
        className="relative aspect-square overflow-hidden w-full"
        style={{
          borderRadius: 16,
          background: artGradients[gradientIndex],
          boxShadow: "inset 0 1px 0 var(--glass-inset), var(--chrome-shadow)",
        }}
      >
        <CoverImage
          coverKey={track.coverKey}
          className="absolute inset-0 w-full h-full object-cover"
          fallback={glyphFallback}
          priority={priority}
        />

        {isPlaying ? (
          <div
            className="absolute top-2.5 right-2.5 flex items-center justify-center w-10 h-10 rounded-2xl shadow-lg"
            style={{
              background: "rgba(12, 8, 20, 0.55)",
              backdropFilter: "blur(12px)",
              border: "1px solid rgba(255,255,255,0.14)",
              boxShadow: "0 8px 24px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.08)",
            }}
            aria-label="Now playing"
          >
            <div className="thumb-eq" aria-hidden>
              <span className="thumb-eq-bar" />
              <span className="thumb-eq-bar" />
              <span className="thumb-eq-bar" />
              <span className="thumb-eq-bar" />
              <span className="thumb-eq-bar" />
            </div>
          </div>
        ) : (
          <button
            type="button"
            className="absolute top-2.5 right-2.5 w-10 h-10 rounded-2xl bg-cream flex items-center justify-center opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity shadow-lg"
            aria-label={`Play ${track.title}`}
          >
            <Play className="w-4 h-4 text-background ml-0.5" fill="currentColor" />
          </button>
        )}
      </div>

      <div className="pt-2 px-0.5 flex items-start gap-1.5 min-w-0">
        <div className="min-w-0 flex-1 overflow-hidden">
          <div className="text-[12px] sm:text-[13px] font-medium text-cream leading-snug line-clamp-2 break-words" title={track.title}>
            {track.title}
          </div>
          <div className="text-[10px] sm:text-[11px] text-muted-foreground truncate mt-0.5" title={track.artist}>
            {track.artist}
          </div>
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleFavourite(track.id);
          }}
          className="shrink-0 mt-0.5 w-7 h-7 rounded-full flex items-center justify-center text-muted-foreground hover:text-cream transition-colors"
          aria-label={liked ? "Remove from favourites" : "Save to favourites"}
          title={liked ? "Remove from favourites" : "Save to favourites"}
        >
          <Heart
            className={`w-3.5 h-3.5 ${liked ? "text-gold" : ""}`}
            fill={liked ? "currentColor" : "none"}
          />
        </button>
      </div>
    </div>
  );
};

export default TrackCard;
