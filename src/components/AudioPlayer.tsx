import { Play, Pause, SkipBack, SkipForward, Volume2, X } from "lucide-react";
import { Track, formatDuration } from "@/data/mockData";
import { useState } from "react";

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
  const [progress] = useState(35);

  if (!track) return null;

  const gradientIndex = parseInt(track.id.replace(/\D/g, "")) % artGradients.length;

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-50 h-[70px] flex items-center px-4 md:px-6"
      style={{
        background: "rgba(26,16,37,0.92)",
        backdropFilter: "blur(24px)",
        borderTop: "1px solid rgba(155,125,255,0.08)",
      }}
    >
      {/* Left: Track info */}
      <div className="flex items-center gap-3 min-w-0 w-1/3">
        <div
          className="w-11 h-11 rounded-lg flex-shrink-0 flex items-center justify-center"
          style={{ background: artGradients[gradientIndex] }}
        >
          <span className="text-lg font-serif opacity-40 text-cream">{track.title.charAt(0)}</span>
        </div>
        <div className="min-w-0">
          <div className="text-[13px] font-medium text-cream truncate">{track.title}</div>
          <div className="text-[11px] text-muted-foreground truncate">{track.artist}</div>
        </div>
      </div>

      {/* Center: Controls */}
      <div className="flex-1 flex flex-col items-center gap-1">
        <div className="flex items-center gap-4">
          <button className="text-muted-foreground hover:text-cream transition-colors">
            <SkipBack className="w-4 h-4" />
          </button>
          <button
            onClick={onTogglePlay}
            className="w-9 h-9 rounded-full bg-cream flex items-center justify-center transition-transform active:scale-[0.95] hover:scale-105"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 text-background" fill="currentColor" />
            ) : (
              <Play className="w-4 h-4 text-background ml-0.5" fill="currentColor" />
            )}
          </button>
          <button className="text-muted-foreground hover:text-cream transition-colors">
            <SkipForward className="w-4 h-4" />
          </button>
        </div>
        {/* Progress bar */}
        <div className="w-full max-w-md items-center gap-2 hidden md:flex">
          <span className="text-[10px] text-muted-foreground w-8 text-right">1:22</span>
          <div className="flex-1 h-[3px] rounded-full" style={{ background: "rgba(155,125,255,0.15)" }}>
            <div className="h-full bg-cream rounded-full relative" style={{ width: `${progress}%` }}>
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-cream" />
            </div>
          </div>
          <span className="text-[10px] text-muted-foreground w-8">{formatDuration(track.duration)}</span>
        </div>
      </div>

      {/* Right: Volume + Close */}
      <div className="w-1/3 flex justify-end items-center gap-3">
        <Volume2 className="w-4 h-4 text-muted-foreground hidden md:block" />
        <div className="w-16 h-[3px] rounded-full hidden md:block" style={{ background: "rgba(155,125,255,0.15)" }}>
          <div className="h-full bg-cream rounded-full" style={{ width: "70%" }} />
        </div>
        <button
          onClick={onClose}
          className="text-muted-foreground hover:text-cream transition-colors ml-1"
          title="Close player"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default AudioPlayer;
