import { useEffect, useState } from "react";
import { moods } from "@/data/mockData";
import { useNavigate } from "react-router-dom";

interface HeroSectionProps {
  activeMood: string | null;
  onMoodChange: (mood: string | null) => void;
  onStartListening?: () => void;
}

/** Beach / ocean loop from JumEdits intro — light wash behind hero. */
const INTRO_WEBM = "/intro/beach-intro.webm";
const INTRO_MP4 = "/intro/beach-intro.mp4";
const INTRO_POSTER = "/intro/beach-intro.webp";

const HERO_SLOGANS = [
  {
    before: "Listen to what ",
    emphasis: "moves",
    after: " your soul",
  },
  {
    before: "Find peace in every ",
    emphasis: "note",
    after: "",
  },
  {
    before: "Let every ",
    emphasis: "anasheed",
    after: " inspire you",
  },
] as const;

const HERO_SUBCOPY = [
  "A beautiful collection of vocal-only Anasheed to uplift the heart and soothe the soul.",
  "Discover a world of soulful, vocal-only Anasheed filled with meaningful words and uplifting reminders.",
  "A carefully curated selection of Anasheed — heartfelt vocals, beautiful words, and spiritual inspiration.",
] as const;

const HeroSection = ({ activeMood, onMoodChange, onStartListening }: HeroSectionProps) => {
  const navigate = useNavigate();
  const [slogan] = useState(
    () => HERO_SLOGANS[Math.floor(Math.random() * HERO_SLOGANS.length)],
  );
  const [subcopy] = useState(
    () => HERO_SUBCOPY[Math.floor(Math.random() * HERO_SUBCOPY.length)],
  );
  const [videoReady, setVideoReady] = useState(false);
  const [allowVideo, setAllowVideo] = useState(true);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setAllowVideo(!reduce.matches);
    sync();
    reduce.addEventListener("change", sync);
    return () => reduce.removeEventListener("change", sync);
  }, []);

  return (
    <section className="relative w-full overflow-hidden min-h-[420px] md:min-h-[460px]">
      <div className="absolute inset-0">
        <div className="absolute inset-0" style={{ background: "var(--hero-base)" }} />

        <img
          src={INTRO_POSTER}
          alt=""
          aria-hidden
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          fetchPriority="high"
          decoding="async"
        />

        {allowVideo ? (
          <video
            className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-out ${
              videoReady ? "opacity-100" : "opacity-0"
            }`}
            poster={INTRO_POSTER}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden
            onLoadedData={() => setVideoReady(true)}
            onCanPlay={() => setVideoReady(true)}
          >
            <source src={INTRO_WEBM} type="video/webm" />
            <source src={INTRO_MP4} type="video/mp4" />
          </video>
        ) : null}

        {/* Overall tint */}
        <div
          className="absolute inset-0 dark:hidden"
          style={{
            background:
              "linear-gradient(165deg, rgba(235,228,244,0.45) 0%, rgba(235,228,244,0.28) 50%, rgba(235,228,244,0.55) 100%)",
          }}
        />
        <div
          className="absolute inset-0 hidden dark:block"
          style={{
            background:
              "linear-gradient(165deg, rgba(26,16,37,0.55) 0%, rgba(26,16,37,0.48) 40%, rgba(26,16,37,0.72) 100%)",
          }}
        />

        {/* Stronger left scrim so copy stays readable over foam */}
        <div
          className="absolute inset-0 dark:hidden"
          style={{
            background:
              "linear-gradient(90deg, rgba(236,230,245,0.88) 0%, rgba(236,230,245,0.72) 38%, rgba(236,230,245,0.28) 62%, transparent 78%)",
          }}
        />
        <div
          className="absolute inset-0 hidden dark:block"
          style={{
            background:
              "linear-gradient(90deg, rgba(26,16,37,0.78) 0%, rgba(26,16,37,0.55) 40%, rgba(26,16,37,0.2) 65%, transparent 80%)",
          }}
        />

        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 28% 35%, var(--hero-orb-1) 0%, transparent 65%), radial-gradient(ellipse at 85% 70%, var(--hero-orb-3) 0%, transparent 55%)",
          }}
        />

        {/* Arabic calligraphy watermark */}
        <div
          className="pointer-events-none select-none absolute right-[2%] md:right-[5%] top-1/2 -translate-y-[48%] font-arabic leading-none"
          style={{
            fontSize: "clamp(110px, 18vw, 200px)",
            opacity: 0.28,
            color: "hsl(var(--cream))",
            textShadow: "0 2px 28px rgba(255,255,255,0.35), 0 0 40px rgba(0,0,0,0.2)",
          }}
          aria-hidden
        >
          أناشيد
        </div>
      </div>

      {/* Content sits in the padded main column; bg above bleeds under sidebar */}
      <div className="relative z-10 pt-14 pb-8 md:pt-16 md:pb-12 px-4 md:px-10 md:pl-10">
        <div className="max-w-[560px]">
          <div className="hero-eyebrow text-[11px] uppercase tracking-[2px] text-gold font-semibold mb-4">
            Your spiritual sanctuary
          </div>
          <h1 className="hero-headline text-cream text-[28px] md:text-[36px] font-medium leading-[1.2] mb-4">
            {slogan.before}
            <em className="italic font-normal">{slogan.emphasis}</em>
            {slogan.after}
          </h1>
          <p className="hero-subcopy text-sm leading-relaxed mb-8 max-w-[440px] text-muted-foreground">
            {subcopy}
          </p>
          <div className="flex gap-3 flex-wrap">
            <button
              type="button"
              onClick={onStartListening}
              className="bg-cream text-background px-6 py-2.5 rounded-full text-sm font-medium transition-transform active:scale-[0.98] hover:bg-cream-soft shadow-sm"
            >
              Start Listening
            </button>
            <button
              type="button"
              onClick={() => navigate("/collections")}
              className="glass-2 text-cream px-6 py-2.5 rounded-full text-sm font-medium transition-transform active:scale-[0.98] border border-white/50"
            >
              Browse Collections
            </button>
          </div>
        </div>

        <div className="mt-10 flex gap-2 overflow-x-auto pb-2 no-scrollbar">
          {moods.map((mood) => (
            <button
              key={mood}
              onClick={() => onMoodChange(activeMood === mood ? null : mood)}
              className={`mood-pill mood-pill-hero ${activeMood === mood ? "mood-pill-active" : "mood-pill-inactive"}`}
            >
              {mood}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
