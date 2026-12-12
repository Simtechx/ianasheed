import { Play, Pause, SkipBack, SkipForward, Volume2, X, Heart } from "lucide-react";
import { Track, formatDuration } from "@/data/mockData";
import { mediaUrl } from "@/lib/media";
import CoverImage from "@/components/CoverImage";
import { useLibrary } from "@/contexts/LibraryContext";
import { useEffect, useRef, useState } from "react";
import PlayerWave from "./PlayerWave";

interface AudioPlayerProps {
  track: Track | null;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onClose: () => void;
}

const artGradients = [
  "linear-gradient(135deg, #2D1F45, #5A4578)",
  "linear-gradient(135deg, #3D2A5C, #4B3366)",
  "linear-gradient(135deg, #4B3366, #2D1F45)",
  "linear-gradient(135deg, #1A1025, #3D2A5C)",
  "linear-gradient(135deg, #5A4578, #2D1F45)",
];

const AudioPlayer = ({ track, isPlaying, onTogglePlay, onClose }: AudioPlayerProps) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [loadError, setLoadError] = useState(false);
  const { isFavourite, toggleFavourite } = useLibrary();

  const audioSrc = track ? mediaUrl(track.audioKey) : undefined;

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !track) return;

    setLoadError(false);
    setCurrentTime(0);
    setDuration(0);

    if (!audioSrc) {
      setLoadError(true);
      return;
    }

    audio.src = audioSrc;
    audio.load();

    if (isPlaying) {
      void audio.play().catch(() => setLoadError(true));
    }
  }, [track?.id, audioSrc]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !track) return;
    if (isPlaying) {
      void audio.play().catch(() => setLoadError(true));
    } else {
      audio.pause();
    }
  }, [isPlaying, track?.id]);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
    };
  }, []);

  if (!track) return null;

  const gradientIndex =
    parseInt(track.id.replace(/\D/g, "").slice(0, 4) || "0", 16) % artGradients.length;
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;
  const liked = isFavourite(track.id);

  const seek = (clientX: number, target: HTMLElement) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    const rect = target.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    audio.currentTime = ratio * duration;
  };

  return (
    <div className="fixed left-0 right-0 z-50 bottom-14 md:bottom-0 h-[64px] md:h-[76px] flex items-center px-3 sm:px-4 md:px-6 chrome-player border-t gap-2 md:gap-3">
      <audio
        ref={audioRef}
        preload="metadata"
        onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime || 0)}
        onLoadedMetadata={() => setDuration(audioRef.current?.duration || 0)}
        onEnded={() => onTogglePlay()}
        onError={() => setLoadError(true)}
      />

      {/* Track + art (play overlay on art for mobile) */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0 w-[38%] sm:w-[34%] md:w-[28%] lg:w-1/4 shrink-0">
        <div
          className="relative w-10 h-10 md:w-11 md:h-11 rounded-lg flex-shrink-0 overflow-hidden"
          style={{ background: artGradients[gradientIndex] }}
        >
          <CoverImage
            coverKey={track.coverKey}
            className="w-full h-full object-cover"
            fallback={
              <span className="absolute inset-0 flex items-center justify-center text-lg font-serif opacity-40 text-cream">
                {track.title.charAt(0)}
              </span>
            }
          />
          {/* Mobile: play/pause on album art bottom-right */}
          <button
            type="button"
            onClick={onTogglePlay}
            className="md:hidden absolute bottom-0.5 right-0.5 w-5 h-5 rounded-full bg-cream flex items-center justify-center shadow-md"
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? (
              <Pause className="w-2.5 h-2.5 text-background" fill="currentColor" />
            ) : (
              <Play className="w-2.5 h-2.5 text-background ml-px" fill="currentColor" />
            )}
          </button>
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[12px] sm:text-[13px] font-medium text-cream truncate">{track.title}</div>
          <div className="text-[10px] sm:text-[11px] text-muted-foreground truncate">
            {loadError ? "Unable to load audio" : track.artist}
          </div>
        </div>
      </div>

      {/* Wave — all breakpoints */}
      <PlayerWave
        isPlaying={isPlaying}
        progress={progress}
        currentTime={currentTime}
        duration={duration}
        onSeek={seek}
      />

      {/* Desktop transport */}
      <div className="hidden md:flex flex-1 flex-col items-center gap-1 min-w-0">
        <div className="flex items-center gap-4">
          <button type="button" className="text-muted-foreground hover:text-cream transition-colors" aria-label="Previous">
            <SkipBack className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onTogglePlay}
            className="w-9 h-9 rounded-full bg-cream flex items-center justify-center transition-transform active:scale-[0.95] hover:scale-105"
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 text-background" fill="currentColor" />
            ) : (
              <Play className="w-4 h-4 text-background ml-0.5" fill="currentColor" />
            )}
          </button>
          <button type="button" className="text-muted-foreground hover:text-cream transition-colors" aria-label="Next">
            <SkipForward className="w-4 h-4" />
          </button>
        </div>
        <div className="w-full max-w-md flex items-center gap-2">
          <span className="text-[10px] text-muted-foreground w-8 text-right">{formatDuration(currentTime)}</span>
          <div
            className="flex-1 h-[3px] rounded-full cursor-pointer"
            style={{ background: "rgba(155,125,255,0.15)" }}
            onClick={(e) => seek(e.clientX, e.currentTarget)}
          >
            <div className="h-full bg-cream rounded-full relative" style={{ width: `${progress}%` }}>
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-cream" />
            </div>
          </div>
          <span className="text-[10px] text-muted-foreground w-8">{formatDuration(duration || track.duration)}</span>
        </div>
      </div>

      {/* Right actions */}
      <div className="flex justify-end items-center gap-2 sm:gap-3 shrink-0 md:w-[22%] lg:w-1/4">
        <button
          type="button"
          onClick={() => toggleFavourite(track.id)}
          className="text-muted-foreground hover:text-cream transition-colors"
          title={liked ? "Remove from favourites" : "Save to favourites"}
          aria-label={liked ? "Remove from favourites" : "Save to favourites"}
        >
          <Heart className={`w-4 h-4 ${liked ? "text-gold" : ""}`} fill={liked ? "currentColor" : "none"} />
        </button>
        <Volume2 className="w-4 h-4 text-muted-foreground hidden lg:block" />
        <div className="w-16 h-[3px] rounded-full hidden lg:block" style={{ background: "rgba(155,125,255,0.15)" }}>
          <div className="h-full bg-cream rounded-full" style={{ width: "70%" }} />
        </div>
        <button
          type="button"
          onClick={onClose}
          className="text-muted-foreground hover:text-cream transition-colors"
          title="Close player"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default AudioPlayer;
