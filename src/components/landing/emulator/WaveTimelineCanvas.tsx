import { useEffect, useRef } from "react";
import { ACCENT_EVENT_NAME } from "../../../utils/accentEngine";

interface WaveTimelineCanvasProps {
  progress: number; // 0..1
  isPlaying: boolean;
  onSeek?: (ratio: number) => void;
}

export function WaveTimelineCanvas({ progress, isPlaying, onSeek }: WaveTimelineCanvasProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef({ progress, isPlaying });
  stateRef.current = { progress, isPlaying };

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = motionQuery.matches;
    let rafId: number | null = null;
    let phase = 0;
    let last = performance.now();
    let accentColor = "rgb(238, 240, 248)";

    const readAccent = () => {
      const val = getComputedStyle(document.documentElement).getPropertyValue("--accent-rgb").trim();
      accentColor = val ? `rgb(${val})` : "rgb(238, 240, 248)";
    };
    readAccent();

    const resize = () => {
      const w = wrap.clientWidth || 240;
      const h = 18;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const { progress: p, isPlaying: playing } = stateRef.current;
      const animate = playing && !reduced && !document.hidden;
      if (animate) phase += dt * 4.2;

      const w = wrap.clientWidth || 240;
      const h = 18;
      const midY = h / 2;
      const splitX = Math.max(4, Math.min(w - 4, w * p));

      ctx.clearRect(0, 0, w, h);

      // Unplayed track
      ctx.beginPath();
      ctx.moveTo(splitX, midY);
      ctx.lineTo(w - 2, midY);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
      ctx.lineWidth = 2.5;
      ctx.lineCap = "round";
      ctx.stroke();

      // Played segment — animated sine wave (freq = 0.14) matching Genesis WaveTimeline.tsx
      ctx.beginPath();
      const amp = animate ? 2.8 : 0;
      const freq = 0.14;
      for (let x = 2; x <= splitX; x += 2) {
        const edgeFade = Math.min(1, (splitX - x) / 14);
        const y = midY + Math.sin(x * freq - phase) * amp * edgeFade;
        if (x === 2) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 2.8;
      ctx.lineCap = "round";
      ctx.stroke();

      // Playhead knob
      ctx.beginPath();
      ctx.arc(splitX, midY, 4.4, 0, Math.PI * 2);
      ctx.fillStyle = accentColor;
      ctx.fill();

      if (animate) {
        rafId = requestAnimationFrame(draw);
      } else {
        rafId = null;
      }
    };

    const startIfNeeded = () => {
      if (rafId === null) {
        last = performance.now();
        rafId = requestAnimationFrame(draw);
      }
    };

    startIfNeeded();

    const ro = new ResizeObserver(() => {
      resize();
      startIfNeeded();
    });
    ro.observe(wrap);

    const onAccent = () => {
      readAccent();
      startIfNeeded();
    };
    const onMotion = (e: MediaQueryListEvent) => {
      reduced = e.matches;
      startIfNeeded();
    };
    const onVis = () => {
      if (!document.hidden) startIfNeeded();
    };
    window.addEventListener(ACCENT_EVENT_NAME, onAccent);
    motionQuery.addEventListener("change", onMotion);
    document.addEventListener("visibilitychange", onVis);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener(ACCENT_EVENT_NAME, onAccent);
      motionQuery.removeEventListener("change", onMotion);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [isPlaying, progress]);

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!onSeek || !wrapRef.current) return;
    const rect = wrapRef.current.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
    onSeek(ratio);
  };

  return (
    <div
      ref={wrapRef}
      onClick={handleClick}
      role="slider"
      tabIndex={0}
      aria-label="Позиция воспроизведения"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress * 100)}
      onKeyDown={(e) => {
        if (!onSeek) return;
        if (e.key === "ArrowRight") onSeek(Math.min(1, progress + 0.05));
        if (e.key === "ArrowLeft") onSeek(Math.max(0, progress - 0.05));
      }}
      className="relative flex h-[18px] w-full flex-1 cursor-pointer items-center"
    >
      <canvas ref={canvasRef} className="block w-full" aria-hidden="true" />
    </div>
  );
}
