import { useEffect, type ReactNode } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  tracks,
  artists,
  collections,
  languages as langData,
  tracksForArtist,
  tracksForCollection,
  type Track,
} from "@/data/mockData";
import TrackCard from "@/components/TrackCard";
import CollectionCard from "@/components/CollectionCard";
import { useLibrary } from "@/contexts/LibraryContext";
import { usePlayer } from "@/contexts/PlayerContext";
import CoverImage from "@/components/CoverImage";
import { getCachedMediaUrl, prefetchMediaKeys, warmImageUrl } from "@/lib/media";

function formatPlayedAt(ts: number) {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(ts).toLocaleDateString();
}

const PageShell = ({ eyebrow, title, children }: { eyebrow: string; title: string; children: ReactNode }) => (
  <div className="px-4 sm:px-6 md:px-10 py-6 sm:py-8 max-w-[1600px]">
    <div className="mb-5 sm:mb-6">
      <div className="text-[11px] uppercase tracking-[1.5px] text-gold font-medium mb-1">{eyebrow}</div>
      <h1 className="text-cream text-xl sm:text-2xl md:text-3xl font-light">{title}</h1>
    </div>
    {children}
  </div>
);

const TrackGrid = ({ items }: { items: Track[] }) => {
  const { currentTrack, isPlaying, playTrack } = usePlayer();

  useEffect(() => {
    const keys = items.slice(0, 20).map((t) => t.coverKey);
    void prefetchMediaKeys(keys).then(() => {
      for (const key of keys) warmImageUrl(getCachedMediaUrl(key));
    });
  }, [items]);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
      {items.map((t, index) => (
        <TrackCard
          key={t.id}
          track={t}
          isPlaying={isPlaying && currentTrack?.id === t.id}
          onPlay={(track) => playTrack(track, items)}
          variant="grid"
          priority={index < 10}
        />
      ))}
    </div>
  );
};

export const PopularPage = () => {
  const items = tracks.filter((t) => t.category === "general");
  return (
    <PageShell eyebrow="Top Anasheed" title="Popular">
      <TrackGrid items={items} />
    </PageShell>
  );
};

export const NewPage = () => {
  const newTracks = tracks.filter((t) => t.category === "new");
  const items = newTracks.length ? newTracks : tracks;
  return (
    <PageShell eyebrow="Latest Additions" title="New">
      <TrackGrid items={items} />
    </PageShell>
  );
};

export const ArtistsPage = () => {
  const navigate = useNavigate();
  return (
    <PageShell eyebrow="Discover" title="Artists">
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-6">
        {artists.map((artist) => (
          <button
            key={artist.id}
            type="button"
            className="text-center card-hover"
            onClick={() => navigate(`/artists/${artist.id}`)}
          >
            <div className="w-[72px] h-[72px] rounded-full mx-auto glass-2 flex items-center justify-center mb-2">
              <span className="text-2xl font-serif text-cream opacity-60">{artist.initial}</span>
            </div>
            <div className="text-xs text-cream truncate">{artist.name}</div>
            <div className="text-[11px] text-muted-foreground">{artist.trackCount} tracks</div>
          </button>
        ))}
      </div>
    </PageShell>
  );
};

export const CollectionsPage = () => {
  const navigate = useNavigate();
  return (
    <PageShell eyebrow="Curated & Personal" title="Collections">
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {collections.map((col, index) => (
          <CollectionCard
            key={col.id}
            collection={col}
            className="h-[140px]"
            priority={index < 5}
            onClick={() => navigate(`/collections/${col.id}`)}
          />
        ))}
      </div>
    </PageShell>
  );
};

export const LanguagesPage = () => (
  <PageShell eyebrow="Browse by" title="Languages">
    <div className="space-y-10">
      {langData.map((lang) => {
        const items = tracks.filter((t) => t.language === lang.name);
        return (
          <div key={lang.name}>
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <div className="text-cream text-lg">{lang.name}</div>
                <div className="text-[11px] text-muted-foreground">
                  {lang.arabicName} · {lang.trackCount} tracks
                </div>
              </div>
            </div>
            <TrackGrid items={items} />
          </div>
        );
      })}
    </div>
  </PageShell>
);

export const FavouritesPage = () => {
  const { favouriteTracks } = useLibrary();
  return (
    <PageShell eyebrow="Your Library" title="Favourites">
      {favouriteTracks.length === 0 ? (
        <div className="glass-1 p-8 rounded-2xl text-center">
          <div className="text-muted-foreground text-sm">
            No favourites yet. Tap the heart on any track to save it here.
          </div>
        </div>
      ) : (
        <TrackGrid items={favouriteTracks} />
      )}
    </PageShell>
  );
};

export const RecentPage = () => {
  const { recentPlays, clearRecent } = useLibrary();
  const { currentTrack, playTrack } = usePlayer();
  return (
    <PageShell eyebrow="Listening History" title="Recent">
      {recentPlays.length === 0 ? (
        <div className="glass-1 p-8 rounded-2xl text-center">
          <div className="text-muted-foreground text-sm">
            Your recently played tracks will appear here.
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="text-[11px] text-muted-foreground">
              {recentPlays.length} play{recentPlays.length === 1 ? "" : "s"} logged
            </div>
            <button
              type="button"
              onClick={clearRecent}
              className="text-[11px] text-muted-foreground hover:text-cream transition-colors"
            >
              Clear history
            </button>
          </div>
          <div className="space-y-2">
            {recentPlays.map(({ track, playedAt }) => (
              <button
                key={`${track.id}-${playedAt}`}
                type="button"
                  onClick={() => playTrack(track, recentPlays.map((p) => p.track))}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors ${
                  currentTrack?.id === track.id ? "bg-accent/15" : "hover:bg-accent/10"
                }`}
              >
                <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 glass-2 flex items-center justify-center relative">
                  <CoverImage
                    coverKey={track.coverKey}
                    className="w-full h-full object-cover"
                    fallback={
                      <span className="text-sm font-serif text-cream opacity-50">{track.title.charAt(0)}</span>
                    }
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] text-cream truncate">{track.title}</div>
                  <div className="text-[11px] text-muted-foreground truncate">{track.artist}</div>
                </div>
                <div className="text-[10px] text-muted-foreground flex-shrink-0">
                  {formatPlayedAt(playedAt)}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </PageShell>
  );
};

export const KidsPage = () => {
  const kidsTracks = tracks.filter((t) => t.category === "kids");
  return (
    <PageShell eyebrow="Safe & Joyful" title="Kids Mode">
      {kidsTracks.length === 0 ? (
        <div className="glass-1 p-8 rounded-2xl text-center">
          <div className="text-muted-foreground text-sm">Kids content coming soon!</div>
        </div>
      ) : (
        <TrackGrid items={kidsTracks} />
      )}
    </PageShell>
  );
};

export const ArtistDetailPage = () => {
  const { artistId } = useParams();
  const artist = artists.find((a) => a.id === artistId);
  const items = artist ? tracksForArtist(artist.id) : [];
  if (!artist) {
    return (
      <PageShell eyebrow="Discover" title="Artist">
        <div className="glass-1 p-8 rounded-2xl text-center text-sm text-muted-foreground">
          Artist not found.
        </div>
      </PageShell>
    );
  }
  return (
    <PageShell eyebrow={artist.languages[0] || "Artist"} title={artist.name}>
      <div className="mb-5 text-[12px] text-muted-foreground">
        {items.length} track{items.length === 1 ? "" : "s"}
      </div>
      {items.length === 0 ? (
        <div className="glass-1 p-8 rounded-2xl text-center text-sm text-muted-foreground">
          No tracks for this artist.
        </div>
      ) : (
        <TrackGrid items={items} />
      )}
    </PageShell>
  );
};

export const CollectionDetailPage = () => {
  const { collectionId } = useParams();
  const collection = collections.find((c) => c.id === collectionId);
  const items = collection ? tracksForCollection(collection) : [];
  if (!collection) {
    return (
      <PageShell eyebrow="Curated & Personal" title="Collection">
        <div className="glass-1 p-8 rounded-2xl text-center text-sm text-muted-foreground">
          Collection not found.
        </div>
      </PageShell>
    );
  }
  return (
    <PageShell eyebrow="Collection" title={collection.name}>
      <div className="mb-5 text-[12px] text-muted-foreground">
        {collection.description} · {items.length} track{items.length === 1 ? "" : "s"}
      </div>
      {items.length === 0 ? (
        <div className="glass-1 p-8 rounded-2xl text-center text-sm text-muted-foreground">
          No tracks in this collection.
        </div>
      ) : (
        <TrackGrid items={items} />
      )}
    </PageShell>
  );
};
