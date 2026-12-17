import { useEffect, useMemo } from "react";
import { Track, tracks, artists, collections, languages, onePerAlbum } from "@/data/mockData";
import TrackRowSlider from "./TrackRowSlider";
import CollectionCard from "./CollectionCard";
import CoverImage from "@/components/CoverImage";
import { prefetchMediaKeys, warmImageUrl, getCachedMediaUrl } from "@/lib/media";
import { useNavigate } from "react-router-dom";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";

interface ContentSectionsProps {
  activeMood: string | null;
  currentTrack: Track | null;
  isPlaying: boolean;
  onPlayTrack: (track: Track, queue?: Track[]) => void;
}

const SectionHeader = ({ eyebrow, title, gold }: { eyebrow: string; title: string; gold?: boolean }) => (
  <div className="mb-4">
    <div className={`text-[11px] uppercase tracking-[1.5px] font-medium mb-1 ${gold ? "text-gold" : "text-muted-foreground"}`}>
      {eyebrow}
    </div>
    <h2 className="text-cream text-lg font-normal">{title}</h2>
  </div>
);

const ContentSections = ({ activeMood, currentTrack, isPlaying, onPlayTrack }: ContentSectionsProps) => {
  const navigate = useNavigate();

  const { moodFiltered, recommended, popular, latest, kidsRow, dailyPick } = useMemo(() => {
    const moodHits = activeMood
      ? tracks.filter((t) => t.mood.some((m) => m.toLowerCase() === activeMood.toLowerCase()))
      : [];
    const filtered = activeMood && moodHits.length > 0 ? moodHits : tracks;
    const generalAlbums = onePerAlbum(filtered.filter((t) => t.category === "general"));
    const newAlbums = onePerAlbum(tracks.filter((t) => t.category === "new"));
    const kidsAlbums = onePerAlbum(tracks.filter((t) => t.category === "kids"));
    return {
      moodFiltered: moodHits,
      recommended: generalAlbums.slice(0, 24),
      popular: generalAlbums.slice(24, 48),
      latest: (newAlbums.length ? newAlbums : [...generalAlbums].reverse()).slice(0, 24),
      kidsRow: kidsAlbums.slice(0, 24),
      dailyPick: generalAlbums.find((t) => t.coverKey) || generalAlbums[0] || tracks[0],
    };
  }, [activeMood]);

  const rowProps = {
    currentTrackId: currentTrack?.id,
    isPlaying,
    onPlayTrack,
  };

  // Batch-resolve unique covers for the first viewport + warm browser cache.
  useEffect(() => {
    const keys = [
      ...recommended.slice(0, 12),
      ...popular.slice(0, 8),
      ...latest.slice(0, 8),
      dailyPick,
    ].map((t) => t?.coverKey);

    let cancelled = false;
    void prefetchMediaKeys(keys).then(() => {
      if (cancelled) return;
      for (const key of keys) {
        warmImageUrl(getCachedMediaUrl(key));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [recommended, popular, latest, dailyPick]);

  return (
    <div className="space-y-5 md:space-y-6">
      <section className="site-section site-section-a">
        <SectionHeader
          eyebrow="Made For You"
          title={activeMood && moodFiltered.length > 0 ? `${activeMood} Anasheed` : "Recommended"}
          gold
        />
        <TrackRowSlider tracks={recommended} {...rowProps} priorityCount={8} />
      </section>

      <section className="site-section site-section-b">
        <SectionHeader eyebrow="Top Anasheed" title="Popular" />
        <TrackRowSlider tracks={popular} {...rowProps} priorityCount={4} />
      </section>

      <section className="site-section site-section-c">
        <SectionHeader eyebrow="Latest Additions" title="New" />
        <TrackRowSlider tracks={latest} {...rowProps} priorityCount={4} />
      </section>

      {dailyPick && (
        <section className="site-section site-section-a">
          <SectionHeader eyebrow="Daily Pick" title="Daily Spiritual Pick" gold />
          <div
            className="glass-2 p-6 flex items-center gap-6 card-hover cursor-pointer"
            style={{ borderRadius: 20 }}
            onClick={() => onPlayTrack(dailyPick, recommended)}
          >
            <div
              className="w-[120px] h-[120px] rounded-2xl flex items-center justify-center flex-shrink-0 overflow-hidden"
              style={{ background: "linear-gradient(135deg, #3D2A5C, #5A4578)" }}
            >
              <CoverImage
                coverKey={dailyPick.coverKey}
                className="w-full h-full object-cover"
                fallback={<span className="text-5xl font-serif opacity-30 text-cream">ح</span>}
                priority
              />
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-[1.5px] text-gold mb-1">Today</div>
              <div className="text-cream text-xl font-light mb-1">{dailyPick.title}</div>
              <div className="text-muted-foreground text-sm">{dailyPick.artist}</div>
            </div>
          </div>
        </section>
      )}

      <section className="site-section site-section-b">
        <SectionHeader eyebrow="Curated" title="Featured Collections" />
        <Carousel opts={{ align: "start", dragFree: true }} className="relative w-full">
          <CarouselContent className="-ml-4">
            {collections.map((col, index) => (
              <CarouselItem key={col.id} className="pl-4 basis-auto">
                <CollectionCard
                  collection={col}
                  className="w-[200px] h-[130px]"
                  priority={index < 3}
                  onClick={() =>
                    navigate(`/search?q=${encodeURIComponent(col.mood[0] || col.name)}`)
                  }
                />
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious
            className="hidden md:flex -left-2 md:-left-3 h-9 w-9 border-0 text-cream disabled:opacity-0"
            style={{ background: "var(--chrome)", backdropFilter: "blur(12px)", boxShadow: "var(--chrome-shadow)" }}
          />
          <CarouselNext
            className="hidden md:flex -right-2 md:-right-3 h-9 w-9 border-0 text-cream disabled:opacity-0"
            style={{ background: "var(--chrome)", backdropFilter: "blur(12px)", boxShadow: "var(--chrome-shadow)" }}
          />
        </Carousel>
      </section>

      <section className="site-section site-section-c">
        <SectionHeader eyebrow="Discover" title="Artists" />
        <Carousel opts={{ align: "start", dragFree: true }} className="relative w-full">
          <CarouselContent className="-ml-5">
            {artists.slice(0, 40).map((artist) => (
              <CarouselItem key={artist.id} className="pl-5 basis-auto">
                <button
                  type="button"
                  className="w-[96px] sm:w-[110px] text-center card-hover"
                  onClick={() => navigate(`/search?q=${encodeURIComponent(artist.name)}`)}
                >
                  <div className="w-[64px] h-[64px] sm:w-[72px] sm:h-[72px] rounded-full mx-auto glass-2 flex items-center justify-center mb-2">
                    <span className="text-xl sm:text-2xl font-serif text-cream opacity-60">{artist.initial}</span>
                  </div>
                  <div className="text-xs text-cream truncate">{artist.name}</div>
                  <div className="text-[11px] text-muted-foreground">{artist.trackCount} tracks</div>
                </button>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious
            className="hidden md:flex -left-2 md:-left-3 h-9 w-9 border-0 text-cream disabled:opacity-0"
            style={{ background: "var(--chrome)", backdropFilter: "blur(12px)", boxShadow: "var(--chrome-shadow)" }}
          />
          <CarouselNext
            className="hidden md:flex -right-2 md:-right-3 h-9 w-9 border-0 text-cream disabled:opacity-0"
            style={{ background: "var(--chrome)", backdropFilter: "blur(12px)", boxShadow: "var(--chrome-shadow)" }}
          />
        </Carousel>
      </section>

      <section className="site-section site-section-a">
        <SectionHeader eyebrow="Browse by" title="Languages" />
        <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
          {languages.map((lang) => (
            <div
              key={lang.name}
              className={`media-tile w-[180px] h-[90px] flex-shrink-0 card-hover cursor-pointer ${
                lang.image ? "has-cover" : ""
              }`}
              style={{
                background: lang.image
                  ? undefined
                  : "linear-gradient(135deg, #2D1F45, #3D2A5C)",
                ["--tile-light" as string]:
                  "linear-gradient(145deg, #f4effa 0%, #e4daf3 55%, #d8ccec 100%)",
                ["--cover-url" as string]: lang.image ? `url(${lang.image})` : "none",
              }}
              onClick={() => navigate("/languages")}
            >
              <div className="absolute bottom-0 left-0 p-3 z-[1]">
                <div className="media-tile-title text-sm">{lang.name}</div>
                <div className="media-tile-meta text-[10px] mt-0.5">
                  {lang.arabicName} · {lang.trackCount} tracks
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="site-section site-section-b">
        <SectionHeader eyebrow="Safe & Joyful" title="Kids" />
        <div className="flex items-stretch gap-3">
          <div className="min-w-0 flex-1">
            <TrackRowSlider tracks={kidsRow} {...rowProps} />
          </div>
          <button
            type="button"
            onClick={() => navigate("/kids")}
            className="glass-2 px-5 py-3 rounded-full text-cream text-sm whitespace-nowrap flex-shrink-0 self-center hover:bg-accent/20 transition-colors"
          >
            Enter Kids Mode
          </button>
        </div>
      </section>
    </div>
  );
};

export default ContentSections;
