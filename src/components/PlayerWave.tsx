import { useEffect, useRef } from "react";

interface PlayerWaveProps {
  isPlaying: boolean;
  progress: number;
  onSeek: (clientX: number, target: HTMLElement) => void;
  currentTime: number;
  duration: number;
}

/**
 * Modern layered sine-wave visualizer (tablet / desktop).
 * Smooth flowing paths + progress tint; click to seek.
 */
const PlayerWave = ({ isPlaying, progress, onSeek, currentTime, duration }: PlayerWaveProps) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef(0);
  const rafRef = useRef(0);
  const playingRef = useRef(isPlaying);
  const progressRef = useRef(progress);

  playingRef.current = isPlaying;
  progressRef.current = progress;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const layers = [
      { amp: 0.38, freq: 2.1, speed: 1.15, alpha: 0.55, width: 1.6 },
      { amp: 0.26, freq: 3.4, speed: 1.7, alpha: 0.35, width: 1.2 },
      { amp: 0.18, freq: 5.2, speed: 2.3, alpha: 0.22, width: 1.0 },
    ];

    const draw = () => {
      const cream =
        getComputedStyle(document.documentElement).getPropertyValue("--cream").trim() || "38 33% 90%";
      const accent =
        getComputedStyle(document.documentElement).getPropertyValue("--accent-purple").trim() ||
        "260 100% 74%";

      if (!playingRef.current) {
        phaseRef.current += 0.008;
      } else {
        phaseRef.current += 0.045;
      }

      ctx.clearRect(0, 0, width, height);
      const mid = height / 2;
      const progX = (Math.min(100, Math.max(0, progressRef.current)) / 100) * width;
      const energy = playingRef.current ? 1 : 0.35;

      const glow = ctx.createLinearGradient(0, 0, width, 0);
      glow.addColorStop(0, `hsl(${accent} / 0)`);
      glow.addColorStop(0.5, `hsl(${accent} / ${0.12 * energy})`);
      glow.addColorStop(1, `hsl(${accent} / 0)`);
      ctx.fillStyle = glow;
      ctx.fillRect(0, mid - height * 0.35, width, height * 0.7);

      for (const layer of layers) {
        ctx.beginPath();
        for (let x = 0; x <= width; x += 2) {
          const nx = x / width;
          const y =
            mid +
            Math.sin(nx * Math.PI * 2 * layer.freq + phaseRef.current * layer.speed) *
              height *
              layer.amp *
              energy *
              (0.55 + 0.45 * Math.sin(nx * Math.PI));
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `hsl(${accent} / ${layer.alpha * 0.7})`;
        ctx.lineWidth = layer.width;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.stroke();

        if (progX > 1) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(0, 0, progX, height);
          ctx.clip();
          ctx.beginPath();
          for (let x = 0; x <= width; x += 2) {
            const nx = x / width;
            const y =
              mid +
              Math.sin(nx * Math.PI * 2 * layer.freq + phaseRef.current * layer.speed) *
                height *
                layer.amp *
                energy *
                (0.55 + 0.45 * Math.sin(nx * Math.PI));
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = `hsl(${cream} / ${0.55 + layer.alpha * 0.45})`;
          ctx.lineWidth = layer.width + 0.4;
          ctx.stroke();
          ctx.restore();
        }
      }

      if (progX > 0) {
        ctx.beginPath();
        ctx.moveTo(progX, mid - height * 0.32);
        ctx.lineTo(progX, mid + height * 0.32);
        ctx.strokeStyle = `hsl(${cream} / 0.55)`;
        ctx.lineWidth = 1.25;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(progX, mid, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = `hsl(${cream})`;
        ctx.fill();
      }

      rafRef.current = requestAnimationFrame(draw);
    };

    rafRef.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafRef.current);
      ro.disconnect();
    };
  }, []);

  return (
    <div
      className="player-wave-modern block flex-1 min-w-0 max-w-none md:max-w-[240px] lg:max-w-[340px] xl:max-w-[440px] h-7 md:h-9 relative cursor-pointer"
      role="slider"
      aria-label="Seek"
      aria-valuemin={0}
      aria-valuemax={Math.floor(duration || 0)}
      aria-valuenow={Math.floor(currentTime)}
      onClick={(e) => onSeek(e.clientX, e.currentTarget)}
    >
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" aria-hidden />
    </div>
  );
};

export default PlayerWave;
