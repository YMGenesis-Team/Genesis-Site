import { useEffect, useRef } from "react";
import { ACCENT_EVENT_NAME, loadSavedAccent } from "../../../utils/accentEngine";

interface HarmonicRingsCanvasProps {
  isPlaying: boolean;
}

function getCoverRgbPair(): [[number, number, number], [number, number, number]] {
  const saved = loadSavedAccent();
  const rootStyle = getComputedStyle(document.documentElement);
  const rawA = saved?.primaryRgb ?? rootStyle.getPropertyValue("--cover-rgb").trim();
  const rawB = saved?.secondaryRgb ?? rootStyle.getPropertyValue("--cover-rgb-2").trim();
  const parse = (s: string, fb: [number, number, number]): [number, number, number] => {
    const p = s.split(",").map((x) => Math.max(0, Math.min(255, Number(x.trim()))));
    return p.length === 3 && !p.some(Number.isNaN) ? [p[0], p[1], p[2]] : fb;
  };
  return [parse(rawA, [112, 134, 214]), parse(rawB, [76, 94, 168])];
}

// Ported from Genesis-app WaveVisualStage.tsx ("rings" mobile style: 5 expanding 72-point harmonic rings)
export function HarmonicRingsCanvas({ isPlaying }: HarmonicRingsCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playingRef = useRef(isPlaying);
  playingRef.current = isPlaying;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = motionQuery.matches;
    let rafId: number | null = null;
    let t = 1.6;
    let last = performance.now();
    let [rgbA, rgbB] = getCoverRgbPair();

    const size = 250;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const animate = playingRef.current && !reduced && !document.hidden;
      if (animate) t += dt;

      const cx = size / 2;
      const cy = size / 2;
      ctx.clearRect(0, 0, size, size);

      // Soft center glow synced to active cover accent
      const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, 114);
      glow.addColorStop(0, `rgba(${rgbA[0]}, ${rgbA[1]}, ${rgbA[2]}, 0.34)`);
      glow.addColorStop(0.55, `rgba(${rgbB[0]}, ${rgbB[1]}, ${rgbB[2]}, 0.14)`);
      glow.addColorStop(1, `rgba(${rgbB[0]}, ${rgbB[1]}, ${rgbB[2]}, 0)`);
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, size, size);

      const points = 72;
      for (let rIdx = 0; rIdx < 5; rIdx++) {
        const phase = (t * 0.24 + rIdx / 5) % 1;
        const baseR = 30 + phase * 88;
        const alpha = (1 - phase) * 0.52;
        const c = rIdx % 2 === 0 ? rgbA : rgbB;

        ctx.beginPath();
        for (let i = 0; i <= points; i++) {
          const angle = (i / points) * Math.PI * 2;
          const wobble =
            Math.sin(angle * 3 + t * 1.4 + rIdx) * 4.2 +
            Math.cos(angle * 5 - t * 1.1) * 2.1;
          const rad = baseR + wobble;
          const x = cx + Math.cos(angle) * rad;
          const y = cy + Math.sin(angle) * rad;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1.65;
        ctx.stroke();
      }

      if (animate) {
        rafId = requestAnimationFrame(draw);
      } else {
        rafId = null;
      }
    };

    const kick = () => {
      if (rafId === null) {
        last = performance.now();
        rafId = requestAnimationFrame(draw);
      }
    };
    kick();

    const onAccent = () => {
      [rgbA, rgbB] = getCoverRgbPair();
      kick();
    };
    const onMotion = (e: MediaQueryListEvent) => {
      reduced = e.matches;
      kick();
    };
    const onVis = () => {
      if (!document.hidden) kick();
    };
    window.addEventListener(ACCENT_EVENT_NAME, onAccent);
    motionQuery.addEventListener("change", onMotion);
    document.addEventListener("visibilitychange", onVis);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener(ACCENT_EVENT_NAME, onAccent);
      motionQuery.removeEventListener("change", onMotion);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [isPlaying]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: 250, height: 250 }}
      className="pointer-events-none block"
      aria-hidden="true"
    />
  );
}
