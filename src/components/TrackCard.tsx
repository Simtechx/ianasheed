import { Play, MoreVertical } from "lucide-react";
import { Track, formatDuration } from "@/data/mockData";

interface TrackCardProps {
  track: Track;
  isPlaying?: boolean;
  onPlay: (track: Track) => void;
}

const artGradients = [
  "linear-gradient(135deg, #2D1F45, #5A4578)",
  "linear-gradient(135deg, #3D2A5C, #4B3366)",
  "linear-gradient(135deg, #4B3366, #2D1F45)",
  "linear-gradient(135deg, #1A1025, #3D2A5C)",
  "linear-gradient(135deg, #5A4578, #2D1F45)",
];

const TrackCard = ({ track, isPlaying, onPlay }: TrackCardProps) => {
  const gradientIndex = parseInt(track.id.replace(/\D/g, "")) % artGradients.length;

  return (
    <div className="w-[160px] flex-shrink-0 card-hover cursor-pointer group" onClick={() => onPlay(track)}>
      <div className="glass-2 overflow-hidden" style={{ borderRadius: 16 }}>
        {/* Art area */}
        <div
          className="h-[120px] relative flex items-center justify-center"
          style={{ background: artGradients[gradientIndex] }}
        >
          <span className="text-4xl font-serif opacity-30 text-cream select-none">
            {track.title.charAt(0)}
          </span>

          {isPlaying ? (
            <div className="absolute bottom-2 right-2 flex items-end gap-[2px] h-5">
              <div className="playing-bar" style={{ animationDelay: "0s" }} />
              <div className="playing-bar" style={{ animationDelay: "0.2s" }} />
              <div className="playing-bar" style={{ animationDelay: "0.4s" }} />
            </div>
          ) : (
            <button className="absolute bottom-2 right-2 w-7 h-7 rounded-full bg-cream flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <Play className="w-3.5 h-3.5 text-background ml-0.5" fill="currentColor" />
            </button>
          )}
        </div>

        {/* Body */}
        <div className="p-3">
          <div className="text-[13px] font-medium text-cream truncate">{track.title}</div>
          <div className="text-[11px] text-muted-foreground truncate">{track.artist}</div>
        </div>
      </div>
    </div>
  );
};

export default TrackCard;
