import { Track, tracks, artists, collections, languages } from "@/data/mockData";
import TrackCard from "./TrackCard";
import { Play } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface ContentSectionsProps {
  activeMood: string | null;
  currentTrack: Track | null;
  onPlayTrack: (track: Track) => void;
}

const SectionHeader = ({ eyebrow, title, gold }: { eyebrow: string; title: string; gold?: boolean }) => (
  <div className="mb-4">
    <div className={`text-[11px] uppercase tracking-[1.5px] font-medium mb-1 ${gold ? "text-gold" : "text-muted-foreground"}`}>
      {eyebrow}
    </div>
    <h2 className="text-cream text-lg font-normal">{title}</h2>
  </div>
);

const ContentSections = ({ activeMood, currentTrack, onPlayTrack }: ContentSectionsProps) => {
  const navigate = useNavigate();
  const filteredTracks = activeMood
    ? tracks.filter(t => t.mood.some(m => m.toLowerCase() === activeMood.toLowerCase()))
    : tracks;

  const generalTracks = filteredTracks.filter(t => t.category === "general");
  const kidsTracks = tracks.filter(t => t.category === "kids");

  return (
    <div className="space-y-10">
      {/* Made For You */}
      <section>
        <SectionHeader eyebrow="Made For You" title={activeMood ? `${activeMood} Anasheed` : "Recommended"} gold />
        <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
          {generalTracks.slice(0, 5).map(track => (
            <TrackCard key={track.id} track={track} isPlaying={currentTrack?.id === track.id} onPlay={onPlayTrack} />
          ))}
        </div>
      </section>

      {/* Popular */}
      <section>
        <SectionHeader eyebrow="Top Anasheed" title="Popular" />
        <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
          {tracks.slice(0, 6).map(track => (
            <TrackCard key={track.id} track={track} isPlaying={currentTrack?.id === track.id} onPlay={onPlayTrack} />
          ))}
        </div>
      </section>

      {/* New */}
      <section>
        <SectionHeader eyebrow="Latest Additions" title="New" />
        <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
          {tracks.slice(8, 15).map(track => (
            <TrackCard key={track.id} track={track} isPlaying={currentTrack?.id === track.id} onPlay={onPlayTrack} />
          ))}
        </div>
      </section>

      {/* Daily Spiritual Pick */}
      <section>
        <SectionHeader eyebrow="Daily Pick" title="Daily Spiritual Pick" gold />
        <div
          className="glass-2 p-6 flex items-center gap-6 card-hover cursor-pointer"
          style={{ borderRadius: 20 }}
          onClick={() => onPlayTrack(tracks[2])}
        >
          <div
            className="w-[120px] h-[120px] rounded-2xl flex items-center justify-center flex-shrink-0"
            style={{ background: "linear-gradient(135deg, #3D2A5C, #5A4578)" }}
          >
            <span className="text-5xl font-serif opacity-30 text-cream">ح</span>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-[1.5px] text-gold mb-1">Today</div>
            <div className="text-cream text-xl font-light mb-1">{tracks[2].title}</div>
            <div className="text-muted-foreground text-sm">{tracks[2].artist}</div>
          </div>
        </div>
      </section>

      {/* Featured Collections */}
      <section>
        <SectionHeader eyebrow="Curated" title="Featured Collections" />
        <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
          {collections.map(col => (
            <div
              key={col.id}
              className="w-[200px] h-[130px] flex-shrink-0 rounded-2xl relative overflow-hidden card-hover cursor-pointer"
              style={{ background: col.gradient }}
            >
              {col.type === "curated" && (
                <span className="absolute top-2 right-2 text-[10px] text-gold font-medium">Curated</span>
              )}
              <div className="absolute bottom-0 left-0 right-0 p-3">
                <div className="text-cream text-sm font-medium">{col.name}</div>
                <div className="text-[11px] text-muted-foreground">{col.trackCount} tracks · {col.mood[0]}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Artists */}
      <section>
        <SectionHeader eyebrow="Discover" title="Artists" />
        <div className="flex gap-5 overflow-x-auto pb-2 no-scrollbar">
          {artists.map(artist => (
            <div key={artist.id} className="w-[110px] flex-shrink-0 text-center card-hover cursor-pointer">
              <div className="w-[72px] h-[72px] rounded-full mx-auto glass-2 flex items-center justify-center mb-2">
                <span className="text-2xl font-serif text-cream opacity-60">{artist.initial}</span>
              </div>
              <div className="text-xs text-cream truncate">{artist.name}</div>
              <div className="text-[11px] text-muted-foreground">{artist.trackCount} tracks</div>
            </div>
          ))}
        </div>
      </section>

      {/* Languages */}
      <section>
        <SectionHeader eyebrow="Browse by" title="Languages" />
        <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
          {languages.map(lang => (
            <div
              key={lang.name}
              className="w-[180px] h-[90px] flex-shrink-0 rounded-xl relative overflow-hidden card-hover cursor-pointer"
              style={{ background: "linear-gradient(135deg, #2D1F45, #3D2A5C)" }}
            >
              <div className="absolute bottom-0 left-0 p-3">
                <div className="text-cream text-sm font-medium">{lang.name}</div>
                <div className="text-[10px] text-muted-foreground">{lang.arabicName} · {lang.trackCount} tracks</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Kids */}
      <section>
        <SectionHeader eyebrow="Safe & Joyful" title="Kids" />
        <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar items-center">
          {kidsTracks.map(track => (
            <TrackCard key={track.id} track={track} isPlaying={currentTrack?.id === track.id} onPlay={onPlayTrack} />
          ))}
          <button
            onClick={() => navigate("/kids")}
            className="glass-2 px-5 py-3 rounded-full text-cream text-sm whitespace-nowrap flex-shrink-0 hover:bg-accent/20 transition-colors"
          >
            Enter Kids Mode
          </button>
        </div>
      </section>
    </div>
  );
};

export default ContentSections;
