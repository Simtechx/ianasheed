import { useState } from "react";
import { moods } from "@/data/mockData";

interface HeroSectionProps {
  activeMood: string | null;
  onMoodChange: (mood: string | null) => void;
}

const HeroSection = ({ activeMood, onMoodChange }: HeroSectionProps) => {
  return (
    <section className="relative overflow-hidden">
      {/* Background layers */}
      <div className="absolute inset-0" style={{ background: "#1A1025" }}>
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 30% 40%, rgba(75,51,102,0.7) 0%, transparent 70%)" }} />
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 80% 60%, rgba(45,31,69,0.5) 0%, transparent 60%)" }} />
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 60% 10%, rgba(155,125,255,0.15) 0%, transparent 50%)" }} />
        {/* Arabic watermark */}
        <div className="absolute right-10 top-1/2 -translate-y-1/2 text-[180px] font-serif pointer-events-none select-none" style={{ opacity: 0.025, color: "hsl(var(--cream))" }}>
          أناشيد
        </div>
        {/* Floating orbs */}
        <div className="orb w-64 h-64 absolute -top-20 left-1/4" style={{ background: "radial-gradient(circle, rgba(155,125,255,0.2) 0%, transparent 70%)" }} />
        <div className="orb w-48 h-48 absolute bottom-10 right-1/4" style={{ background: "radial-gradient(circle, rgba(75,51,102,0.3) 0%, transparent 70%)", animationDelay: "4s" }} />
      </div>

      {/* Hero Content */}
      <div className="relative z-10 pt-14 pb-8 md:pt-14 md:pb-12 px-4 md:px-10">
        <div className="max-w-[560px]">
          <div className="text-[11px] uppercase tracking-[2px] text-gold font-medium mb-4">
            Your spiritual sanctuary
          </div>
          <h1 className="text-cream text-[28px] md:text-[36px] font-light leading-[1.2] mb-4">
            Listen to what <em className="italic">moves</em> your soul
          </h1>
          <p className="text-muted-foreground text-sm leading-relaxed mb-8 max-w-[400px]">
            A curated world of Anasheed — peaceful, uplifting, and spiritually grounding.
          </p>
          <div className="flex gap-3 flex-wrap">
            <button className="bg-cream text-background px-6 py-2.5 rounded-full text-sm font-medium transition-transform active:scale-[0.98] hover:bg-cream-soft">
              Start Listening
            </button>
            <button className="glass-2 text-cream px-6 py-2.5 rounded-full text-sm font-medium transition-transform active:scale-[0.98]">
              Browse Collections
            </button>
          </div>
        </div>

        {/* Mood Pills */}
        <div className="mt-10 flex gap-2 overflow-x-auto pb-2 no-scrollbar">
          {moods.map((mood) => (
            <button
              key={mood}
              onClick={() => onMoodChange(activeMood === mood ? null : mood)}
              className={`mood-pill ${activeMood === mood ? "mood-pill-active" : "mood-pill-inactive"}`}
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
