import { Track, tracks, artists, collections, languages, onePerAlbum } from "@/data/mockData";
import TrackRowSlider from "./TrackRowSlider";
import CollectionCard from "./CollectionCard";
import { mediaUrl } from "@/lib/media";
import { useNavigate } from "react-router-dom";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";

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

  const moodFiltered = activeMood
    ? tracks.filter((t) => t.mood.some((m) => m.toLowerCase() === activeMood.toLowerCase()))
    : [];

  const filteredTracks = activeMood && moodFiltered.length > 0 ? moodFiltered : tracks;

  const generalAlbums = onePerAlbum(filteredTracks.filter((t) => t.category === "general"));
  const newAlbums = onePerAlbum(tracks.filter((t) => t.category === "new"));
  const kidsAlbums = onePerAlbum(tracks.filter((t) => t.category === "kids"));

  // Longer lists so the row can actually slide
  const recommended = generalAlbums.slice(0, 24);
  const popular = generalAlbums.slice(24, 48);
  const latest = (newAlbums.length ? newAlbums : [...generalAlbums].reverse()).slice(0, 24);
  const kidsRow = kidsAlbums.slice(0, 24);
  const dailyPick = generalAlbums.find((t) => t.coverKey) || generalAlbums[0] || tracks[0];

  return (
    <div className="space-y-5 md:space-y-6">
      <section className="site-section site-section-a">
        <SectionHeader
          eyebrow="Made For You"
          title={activeMood && moodFiltered.length > 0 ? `${activeMood} Anasheed` : "Recommended"}
          gold
        />
        <TrackRowSlider tracks={recommended} currentTrack={currentTrack} onPlayTrack={onPlayTrack} />
      </section>

      <section className="site-section site-section-b">
        <SectionHeader eyebrow="Top Anasheed" title="Popular" />
        <TrackRowSlider tracks={popular} currentTrack={currentTrack} onPlayTrack={onPlayTrack} />
      </section>

      <section className="site-section site-section-c">
        <SectionHeader eyebrow="Latest Additions" title="New" />
        <TrackRowSlider tracks={latest} currentTrack={currentTrack} onPlayTrack={onPlayTrack} />
      </section>

      {dailyPick && (
        <section className="site-section site-section-a">
          <SectionHeader eyebrow="Daily Pick" title="Daily Spiritual Pick" gold />
          <div
            className="glass-2 p-6 flex items-center gap-6 card-hover cursor-pointer"
            style={{ borderRadius: 20 }}
            onClick={() => onPlayTrack(dailyPick)}
          >
            <div
              className="w-[120px] h-[120px] rounded-2xl flex items-center justify-center flex-shrink-0 overflow-hidden"
              style={{ background: "linear-gradient(135deg, #3D2A5C, #5A4578)" }}
            >
              {mediaUrl(dailyPick.coverKey) ? (
                <img src={mediaUrl(dailyPick.coverKey)} alt="" className="w-full h-full object-cover" />
              ) : (
                <span className="text-5xl font-serif opacity-30 text-cream">ح</span>
              )}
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
            {collections.map((col) => (
              <CarouselItem key={col.id} className="pl-4 basis-auto">
                <CollectionCard
                  collection={col}
                  className="w-[200px] h-[130px]"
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
              className="media-tile w-[180px] h-[90px] flex-shrink-0 card-hover cursor-pointer"
              style={{
                background: "linear-gradient(135deg, #2D1F45, #3D2A5C)",
                ["--tile-light" as string]:
                  "linear-gradient(145deg, #f4effa 0%, #e4daf3 55%, #d8ccec 100%)",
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
            <TrackRowSlider tracks={kidsRow} currentTrack={currentTrack} onPlayTrack={onPlayTrack} />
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
