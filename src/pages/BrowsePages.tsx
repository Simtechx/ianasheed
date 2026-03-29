import { tracks, artists, collections, languages as langData } from "@/data/mockData";
import type { Track } from "@/data/mockData";
import TrackCard from "@/components/TrackCard";

interface PageShellProps {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}

const PageShell = ({ eyebrow, title, children }: PageShellProps) => (
  <div className="px-4 md:px-10 py-8">
    <div className="mb-6">
      <div className="text-[11px] uppercase tracking-[1.5px] text-gold font-medium mb-1">{eyebrow}</div>
      <h1 className="text-cream text-2xl md:text-3xl font-light">{title}</h1>
    </div>
    {children}
  </div>
);

export const PopularPage = ({ currentTrack, onPlay }: { currentTrack: Track | null; onPlay: (t: Track) => void }) => (
  <PageShell eyebrow="Top Anasheed" title="Popular">
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
      {tracks.filter(t => t.category === "general").map(t => (
        <TrackCard key={t.id} track={t} isPlaying={currentTrack?.id === t.id} onPlay={onPlay} />
      ))}
    </div>
  </PageShell>
);

export const NewPage = ({ currentTrack, onPlay }: { currentTrack: Track | null; onPlay: (t: Track) => void }) => (
  <PageShell eyebrow="Latest Additions" title="New">
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
      {[...tracks].reverse().map(t => (
        <TrackCard key={t.id} track={t} isPlaying={currentTrack?.id === t.id} onPlay={onPlay} />
      ))}
    </div>
  </PageShell>
);

export const ArtistsPage = () => (
  <PageShell eyebrow="Discover" title="Artists">
    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-6">
      {artists.map(artist => (
        <div key={artist.id} className="text-center card-hover cursor-pointer">
          <div className="w-[72px] h-[72px] rounded-full mx-auto glass-2 flex items-center justify-center mb-2">
            <span className="text-2xl font-serif text-cream opacity-60">{artist.initial}</span>
          </div>
          <div className="text-xs text-cream truncate">{artist.name}</div>
          <div className="text-[11px] text-muted-foreground">{artist.trackCount} tracks</div>
        </div>
      ))}
    </div>
  </PageShell>
);

export const CollectionsPage = () => (
  <PageShell eyebrow="Curated & Personal" title="Collections">
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
      {collections.map(col => (
        <div
          key={col.id}
          className="h-[130px] rounded-2xl relative overflow-hidden card-hover cursor-pointer"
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
  </PageShell>
);

export const LanguagesPage = ({ currentTrack, onPlay }: { currentTrack: Track | null; onPlay: (t: Track) => void }) => (
  <PageShell eyebrow="Browse by" title="Languages">
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-10">
      {langData.map(lang => (
        <div
          key={lang.name}
          className="h-[90px] rounded-xl relative overflow-hidden card-hover cursor-pointer"
          style={{ background: "linear-gradient(135deg, #2D1F45, #3D2A5C)" }}
        >
          <div className="absolute bottom-0 left-0 p-3">
            <div className="text-cream text-sm font-medium">{lang.name}</div>
            <div className="text-[10px] text-muted-foreground">{lang.arabicName} · {lang.trackCount} tracks</div>
          </div>
        </div>
      ))}
    </div>
  </PageShell>
);

export const FavouritesPage = () => (
  <PageShell eyebrow="Your Library" title="Favourites">
    <div className="glass-1 p-8 rounded-2xl text-center">
      <div className="text-muted-foreground text-sm">No favourites yet. Tap the heart on any track to save it here.</div>
    </div>
  </PageShell>
);

export const RecentPage = () => (
  <PageShell eyebrow="Listening History" title="Recent">
    <div className="glass-1 p-8 rounded-2xl text-center">
      <div className="text-muted-foreground text-sm">Your recently played tracks will appear here.</div>
    </div>
  </PageShell>
);

export const KidsPage = ({ currentTrack, onPlay }: { currentTrack: Track | null; onPlay: (t: Track) => void }) => {
  const kidsTracks = tracks.filter(t => t.category === "kids");
  return (
    <PageShell eyebrow="Safe & Joyful" title="Kids Mode">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {kidsTracks.map(t => (
          <TrackCard key={t.id} track={t} isPlaying={currentTrack?.id === t.id} onPlay={onPlay} />
        ))}
      </div>
      {kidsTracks.length === 0 && (
        <div className="glass-1 p-8 rounded-2xl text-center">
          <div className="text-muted-foreground text-sm">Kids content coming soon!</div>
        </div>
      )}
    </PageShell>
  );
};
