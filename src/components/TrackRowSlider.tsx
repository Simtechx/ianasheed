import { Track } from "@/data/mockData";
import TrackCard from "./TrackCard";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";

interface TrackRowSliderProps {
  tracks: Track[];
  currentTrack: Track | null;
  onPlayTrack: (track: Track) => void;
}

const TrackRowSlider = ({ tracks: rowTracks, currentTrack, onPlayTrack }: TrackRowSliderProps) => {
  if (!rowTracks.length) return null;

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
        {rowTracks.map((track) => (
          <CarouselItem key={track.id} className="pl-4 basis-auto">
            <TrackCard
              track={track}
              isPlaying={currentTrack?.id === track.id}
              onPlay={onPlayTrack}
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
