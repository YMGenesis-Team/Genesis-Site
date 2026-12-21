import { useRef, useState } from "react";
import { ArrowCounterClockwise } from "@phosphor-icons/react";

const FREQ_LABELS = ["32", "64", "125", "250", "500", "1k", "2k", "4k", "8k", "16k"];

// Exact presets from Genesis-app/src/features/settings/GraphicEqualizer.tsx
const PRESETS: { id: string; label: string; gains: number[] }[] = [
  { id: "flat", label: "Ровный", gains: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { id: "bass", label: "Усиление баса", gains: [6, 5, 3.5, 1.5, 0, 0, 0, 0.5, 1, 1.5] },
  { id: "vocal", label: "Вокал", gains: [-2, -1, 0, 2, 4, 4, 2.5, 1, 0, -1] },
  { id: "electronic", label: "Электроника", gains: [4.5, 3.5, 1, 0, -1.5, 1, 2.5, 3.5, 4, 4.5] },
  { id: "rock", label: "Рок", gains: [4, 3, 1.5, -1, -1.5, 0.5, 2.5, 3.5, 3.5, 3] },
];

function gainToY(gainDb: number, height: number, padY: number): number {
  const usable = height - padY * 2;
  const norm = (12 - Math.max(-12, Math.min(12, gainDb))) / 24;
  return padY + norm * usable;
}

function buildSmoothCurvePath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

export function RealGraphicEqualizer() {
  const [enabled, setEnabled] = useState(true);
  const [bands, setBands] = useState<number[]>([4.5, 3.5, 1, 0, -1.5, 1, 2.5, 3.5, 4, 4.5]);
  const [draggingIdx, setDraggingIdx] = useState<number | null>(null);
  const faderRefs = useRef<(HTMLDivElement | null)[]>([]);

  const svgW = 600;
  const svgH = 180;
  const padY = 18;
  const colW = svgW / FREQ_LABELS.length;

  const pts = bands.map((gain, i) => ({
    x: colW * i + colW / 2,
    y: gainToY(enabled ? gain : 0, svgH, padY),
  }));
  const curvePath = buildSmoothCurvePath(pts);
  const midY = gainToY(0, svgH, padY);
  const areaPath = `${curvePath} L ${pts[pts.length - 1].x.toFixed(1)} ${midY.toFixed(1)} L ${pts[0].x.toFixed(1)} ${midY.toFixed(1)} Z`;

  const updateBand = (idx: number, clientY: number) => {
    const el = faderRefs.current[idx];
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const usable = rect.height - 32;
    const rel = (clientY - (rect.top + 16)) / Math.max(1, usable);
    const clamped = Math.max(0, Math.min(1, rel));
    const db = Math.round((12 - clamped * 24) * 2) / 2;
    setEnabled(true);
    setBands((prev) => prev.map((v, i) => (i === idx ? db : v)));
  };

  return (
    <div className="flex h-full flex-col justify-center gap-4 p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-extrabold text-fg">Эквалайзер</h2>
          <p className="mt-0.5 text-xs text-muted">
            Потяните любую полосу мышью · двойной клик сбрасывает в 0 дБ
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            role="switch"
            aria-checked={enabled}
            onClick={() => setEnabled((e) => !e)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              enabled ? "bg-accent" : "bg-border-strong"
            }`}
          >
            <span
              className={`h-4 w-4 rounded-full bg-bg shadow transition-transform ${
                enabled ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
          <button
            type="button"
            onClick={() => setBands([0, 0, 0, 0, 0, 0, 0, 0, 0, 0])}
            title="Сбросить все полосы"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-bg/45 px-2.5 text-xs font-medium text-muted hover:bg-hover hover:text-fg"
          >
            <ArrowCounterClockwise className="h-3.5 w-3.5" aria-hidden="true" />
            Сброс
          </button>
        </div>
      </div>

      {/* Presets */}
      <div className="flex flex-wrap gap-1.5">
        {PRESETS.map((p) => {
          const isActive = enabled && p.gains.every((g, i) => g === bands[i]);
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setEnabled(true);
                setBands([...p.gains]);
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                isActive
                  ? "bg-accent text-accent-fg"
                  : "border border-border bg-bg/45 text-muted hover:bg-hover hover:text-fg"
              }`}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      {/* Interactive Spline + Draggable Pointer Faders */}
      <div className="relative rounded-2xl border border-border bg-bg/55 p-4 backdrop-blur-md">
        <div className="pointer-events-none absolute left-3 top-5 bottom-11 flex flex-col justify-between font-mono text-[10px] text-subtle">
          <span>+12</span>
          <span>0</span>
          <span>−12</span>
        </div>

        <div className="relative ml-7 h-[196px]">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="real-eq-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" style={{ stopColor: "var(--accent)", stopOpacity: 0.36 }} />
                <stop offset="100%" style={{ stopColor: "var(--accent)", stopOpacity: 0.02 }} />
              </linearGradient>
            </defs>
            {[12, 6, 0, -6, -12].map((db) => {
              const y = gainToY(db, svgH, padY);
              return (
                <line
                  key={db}
                  x1={0}
                  x2={svgW}
                  y1={y}
                  y2={y}
                  stroke={db === 0 ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.06)"}
                  strokeDasharray={db === 0 ? undefined : "4 4"}
                />
              );
            })}
            <path d={areaPath} fill="url(#real-eq-fill)" />
            <path
              d={curvePath}
              fill="none"
              style={{ stroke: "var(--accent)" }}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>

          {/* 10 draggable vertical faders aligned 1:1 with preserveAspectRatio="none" */}
          <div className="relative z-10 grid h-full grid-cols-10">
            {FREQ_LABELS.map((hz, i) => {
              const db = enabled ? bands[i] : 0;
              const pct = ((12 - db) / 24) * 100;
              const isDrag = draggingIdx === i;
              return (
                <div
                  key={hz}
                  ref={(el) => {
                    faderRefs.current[i] = el;
                  }}
                  role="slider"
                  tabIndex={0}
                  aria-label={`${hz} Гц`}
                  aria-valuemin={-12}
                  aria-valuemax={12}
                  aria-valuenow={db}
                  onDoubleClick={() => setBands((prev) => prev.map((v, idx) => (idx === i ? 0 : v)))}
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    setDraggingIdx(i);
                    updateBand(i, e.clientY);
                  }}
                  onPointerMove={(e) => {
                    if (draggingIdx === i) updateBand(i, e.clientY);
                  }}
                  onPointerUp={() => setDraggingIdx(null)}
                  onPointerCancel={() => setDraggingIdx(null)}
                  className="group relative flex h-full cursor-ns-resize touch-none flex-col items-center justify-center"
                >
                  <span className="h-[calc(100%-32px)] w-px bg-border/60 transition-colors group-hover:bg-border-strong" />
                  <span
                    style={{
                      top: `calc(16px + ${(pct / 100)} * (100% - 32px))`,
                      backgroundColor: "var(--accent)",
                    }}
                    className={`absolute h-3.5 w-3.5 -translate-y-1/2 rounded-full shadow ring-2 ring-bg transition-transform ${
                      isDrag ? "scale-125" : "group-hover:scale-110"
                    }`}
                  />
                  {isDrag && (
                    <span className="pointer-events-none absolute -top-5 rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-fg ring-1 ring-border">
                      {db > 0 ? `+${db}` : db} dB
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="ml-7 mt-2 grid grid-cols-10 text-center font-mono text-[10px] text-subtle">
          {FREQ_LABELS.map((hz) => (
            <span key={hz}>{hz}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
