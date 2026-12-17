import { Track } from "@/data/mockData";
import TrackCard from "./TrackCard";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";

/** First N cards in a rail are above the fold on most desktops. */
const PRIORITY_COUNT = 8;

interface TrackRowSliderProps {
  tracks: Track[];
  currentTrackId?: string | null;
  isPlaying?: boolean;
  onPlayTrack: (track: Track, queue: Track[]) => void;
  /** Eager-load covers for the first cards (home recommended row). */
  priorityCount?: number;
}

const TrackRowSlider = ({
  tracks: rowTracks,
  currentTrackId,
  isPlaying = false,
  onPlayTrack,
  priorityCount = 0,
}: TrackRowSliderProps) => {
  if (!rowTracks.length) return null;

  const eager = Math.min(priorityCount, PRIORITY_COUNT, rowTracks.length);

  return (
    <Carousel
      opts={{
        align: "start",
        dragFree: true,
        containScroll: "trimSnaps",
      }}
      className="relative w-full"
    >
      <CarouselContent className="-ml-4">
        {rowTracks.map((track, index) => (
          <CarouselItem key={track.id} className="pl-4 basis-auto">
            <TrackCard
              track={track}
              isPlaying={isPlaying && currentTrackId === track.id}
              onPlay={(t) => onPlayTrack(t, rowTracks)}
              priority={index < eager}
            />
          </CarouselItem>
        ))}
      </CarouselContent>

      <CarouselPrevious
        className="hidden md:flex -left-2 md:-left-3 h-9 w-9 border-0 text-cream disabled:opacity-0"
        style={{
          background: "var(--chrome)",
          backdropFilter: "blur(12px)",
          boxShadow: "var(--chrome-shadow)",
        }}
      />
      <CarouselNext
        className="hidden md:flex -right-2 md:-right-3 h-9 w-9 border-0 text-cream disabled:opacity-0"
        style={{
          background: "var(--chrome)",
          backdropFilter: "blur(12px)",
          boxShadow: "var(--chrome-shadow)",
        }}
      />
    </Carousel>
  );
};

export default TrackRowSlider;
