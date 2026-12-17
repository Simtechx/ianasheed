import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, X, Heart } from "lucide-react";
import { Track, formatDuration } from "@/data/mockData";
import { mediaUrl, resolveMediaUrl } from "@/lib/media";
import CoverImage from "@/components/CoverImage";
import { useLibrary } from "@/contexts/LibraryContext";
import { useEffect, useRef, useState } from "react";
import PlayerWave from "./PlayerWave";

interface AudioPlayerProps {
  track: Track | null;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrevious: () => void;
  onClose: () => void;
}

const artGradients = [
  "linear-gradient(135deg, #2D1F45, #5A4578)",
  "linear-gradient(135deg, #3D2A5C, #4B3366)",
  "linear-gradient(135deg, #4B3366, #2D1F45)",
  "linear-gradient(135deg, #1A1025, #3D2A5C)",
  "linear-gradient(135deg, #5A4578, #2D1F45)",
];

function isAbortError(err: unknown) {
  return err instanceof DOMException && err.name === "AbortError";
}

const AudioPlayer = ({
  track,
  isPlaying,
  onTogglePlay,
  onNext,
  onPrevious,
  onClose,
}: AudioPlayerProps) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playGenRef = useRef(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [loadError, setLoadError] = useState(false);
  const [sourceEpoch, setSourceEpoch] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [muted, setMuted] = useState(false);
  const { isFavourite, toggleFavourite } = useLibrary();

  const open = Boolean(track);

  // Resolve the signed URL for this track's audioKey so UI title and audio stay aligned.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !track) return;

    const trackId = track.id;
    const audioKey = track.audioKey;
    let cancelled = false;
    playGenRef.current += 1;
    const gen = playGenRef.current;

    setLoadError(false);
    setCurrentTime(0);
    setDuration(0);
    audio.removeAttribute("src");
    delete audio.dataset.trackId;
    delete audio.dataset.audioKey;
    audio.load();

    void (async () => {
      const signed = await resolveMediaUrl(audioKey);
      const src = signed || mediaUrl(audioKey);
      if (cancelled || gen !== playGenRef.current) return;
      if (!src) {
        setLoadError(true);
        return;
      }
      audio.dataset.trackId = trackId;
      audio.dataset.audioKey = audioKey;
      audio.src = src;
      audio.load();
      setSourceEpoch((n) => n + 1);
    })();

    return () => {
      cancelled = true;
    };
  }, [track?.id, track?.audioKey, track]);

  // Pause / resume once the matching source is bound — ignore AbortError from interrupted play().
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !track) return;

    if (!isPlaying) {
      audio.pause();
      return;
    }

    if (audio.dataset.trackId !== track.id || !audio.getAttribute("src")) return;

    if (audio.ended || (audio.duration > 0 && audio.currentTime >= audio.duration - 0.05)) {
      audio.currentTime = 0;
    }

    const gen = playGenRef.current;
    void audio.play().catch((err) => {
      if (gen !== playGenRef.current) return;
      if (isAbortError(err)) return;
      setLoadError(true);
    });
  }, [isPlaying, track, track?.id, sourceEpoch]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = muted ? 0 : volume;
  }, [volume, muted]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!track) audio?.pause();
  }, [track]);

  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      audio?.pause();
    };
  }, []);

  const gradientIndex = track
    ? parseInt(track.id.replace(/\D/g, "").slice(0, 4) || "0", 16) % artGradients.length
    : 0;
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;
  const liked = track ? isFavourite(track.id) : false;

  const seek = (clientX: number, target: HTMLElement) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    const rect = target.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    audio.currentTime = ratio * duration;
  };

  const handlePrevious = () => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }
    onPrevious();
  };

  return (
    <div
      className={`fixed left-0 right-0 z-50 bottom-14 md:bottom-0 h-[64px] md:h-[76px] flex items-center px-3 sm:px-4 md:px-6 chrome-player border-t gap-2 md:gap-3 pb-[env(safe-area-inset-bottom)] transition-[transform,opacity] duration-300 ease-out ${
        open
          ? "translate-y-0 opacity-100"
          : "translate-y-full opacity-0 pointer-events-none"
      }`}
      aria-hidden={!open}
    >
      <audio
        ref={audioRef}
        preload="metadata"
        onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime || 0)}
        onLoadedMetadata={() => setDuration(audioRef.current?.duration || 0)}
        onEnded={onNext}
        onError={() => setLoadError(true)}
      />

      {track ? (
        <>
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 w-[38%] sm:w-[34%] md:w-[28%] lg:w-1/4 shrink-0">
            <div
              className="relative w-10 h-10 md:w-11 md:h-11 rounded-lg flex-shrink-0 overflow-hidden"
              style={{ background: artGradients[gradientIndex] }}
            >
              <CoverImage
                coverKey={track.coverKey}
                className="w-full h-full object-cover"
                priority
                fallback={
                  <span className="absolute inset-0 flex items-center justify-center text-lg font-serif opacity-40 text-cream">
                    {track.title.charAt(0)}
                  </span>
                }
              />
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
              <div className="text-[12px] sm:text-[13px] font-medium text-cream truncate">
                {track.title}
              </div>
              <div className="text-[10px] sm:text-[11px] text-muted-foreground truncate">
                {loadError ? "Unable to load audio" : track.artist}
              </div>
            </div>
          </div>

          <PlayerWave
            isPlaying={isPlaying}
            progress={progress}
            currentTime={currentTime}
            duration={duration}
            onSeek={seek}
          />

          <div className="hidden md:flex flex-1 flex-col items-center gap-1 min-w-0">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={handlePrevious}
                className="text-muted-foreground hover:text-cream transition-colors"
                aria-label="Previous"
              >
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
              <button
                type="button"
                onClick={onNext}
                className="text-muted-foreground hover:text-cream transition-colors"
                aria-label="Next"
              >
                <SkipForward className="w-4 h-4" />
              </button>
            </div>
            <div className="w-full max-w-md flex items-center gap-2">
              <span className="text-[10px] text-muted-foreground w-8 text-right">
                {formatDuration(currentTime)}
              </span>
              <div
                className="flex-1 h-[3px] rounded-full cursor-pointer"
                style={{ background: "rgba(155,125,255,0.15)" }}
                onClick={(e) => seek(e.clientX, e.currentTarget)}
              >
                <div
                  className="h-full bg-cream rounded-full relative transition-[width] duration-150 ease-out"
                  style={{ width: `${progress}%` }}
                >
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-cream" />
                </div>
              </div>
              <span className="text-[10px] text-muted-foreground w-8">
                {formatDuration(duration || track.duration)}
              </span>
            </div>
          </div>

          <div className="flex justify-end items-center gap-1.5 sm:gap-3 shrink-0 md:w-[22%] lg:w-1/4">
            <button
              type="button"
              onClick={() => toggleFavourite(track.id)}
              className="text-muted-foreground hover:text-cream transition-colors"
              title={liked ? "Remove from favourites" : "Save to favourites"}
              aria-label={liked ? "Remove from favourites" : "Save to favourites"}
            >
              <Heart
                className={`w-4 h-4 ${liked ? "text-gold" : ""}`}
                fill={liked ? "currentColor" : "none"}
              />
            </button>
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              className="text-muted-foreground hover:text-cream transition-colors inline-flex"
              aria-label={muted || volume === 0 ? "Unmute" : "Mute"}
            >
              {muted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={muted ? 0 : volume}
              onChange={(e) => {
                const next = Number(e.target.value);
                setVolume(next);
                if (next > 0) setMuted(false);
              }}
              className="w-14 sm:w-16 hidden md:block accent-[hsl(var(--cream))] cursor-pointer"
              aria-label="Volume"
            />
            <button
              type="button"
              onClick={onClose}
              className="text-muted-foreground hover:text-cream transition-colors"
              title="Close player"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </>
      ) : null}
    </div>
  );
};

export default AudioPlayer;
