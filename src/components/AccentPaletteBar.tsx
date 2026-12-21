import { useEffect, useState } from "react";
import { ArrowCounterClockwise, DiceFive, Palette } from "@phosphor-icons/react";
import {
  ACCENT_EVENT_NAME,
  ACCENT_PRESETS,
  applySiteAccent,
  generateRandomAccent,
  hexToRgbString,
  loadSavedAccent,
  resetSiteAccent,
  rgbStringToHex,
  type AccentChangeDetail,
} from "../utils/accentEngine";

interface AccentPaletteBarProps {
  compact?: boolean;
}

export function AccentPaletteBar({ compact = false }: AccentPaletteBarProps) {
  const [activeRgb, setActiveRgb] = useState<string | null>(null);

  useEffect(() => {
    const saved = loadSavedAccent();
    if (saved?.primaryRgb) {
      setActiveRgb(saved.primaryRgb);
      applySiteAccent(saved.primaryRgb, saved.secondaryRgb ?? undefined, false);
    }

    const onChange = (e: Event) => {
      const detail = (e as CustomEvent<AccentChangeDetail>).detail;
      setActiveRgb(detail?.mode === "custom" ? detail.primaryRgb : null);
    };
    window.addEventListener(ACCENT_EVENT_NAME, onChange);
    return () => window.removeEventListener(ACCENT_EVENT_NAME, onChange);
  }, []);

  const handlePreset = (rgb: string, secondaryRgb: string) => {
    setActiveRgb(rgb);
    applySiteAccent(rgb, secondaryRgb);
  };

  const handleRandom = () => {
    const { primaryRgb, secondaryRgb } = generateRandomAccent();
    setActiveRgb(primaryRgb);
    applySiteAccent(primaryRgb, secondaryRgb);
  };

  const handleColorInput = (hex: string) => {
    const rgb = hexToRgbString(hex);
    setActiveRgb(rgb);
    applySiteAccent(rgb, rgb);
  };

  const handleReset = () => {
    setActiveRgb(null);
    resetSiteAccent();
  };

  return (
    <div
      className={`glass-panel inline-flex flex-wrap items-center gap-2 rounded-full ${
        compact ? "px-3 py-1.5" : "px-3.5 py-2"
      }`}
      role="group"
      aria-label="Акцент интерфейса"
    >
      {!compact && (
        <span className="hidden pr-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-subtle sm:inline">
          Акцент
        </span>
      )}

      {/* 8 presets from Genesis-app AppearanceSection.tsx */}
      <div className="flex items-center gap-1.5">
        {ACCENT_PRESETS.map((preset) => {
          const isSelected = activeRgb === preset.rgb;
          return (
            <button
              key={preset.rgb}
              type="button"
              title={preset.label}
              aria-label={`Цвет акцента: ${preset.label}`}
              aria-pressed={isSelected}
              onClick={() => handlePreset(preset.rgb, preset.secondaryRgb)}
              style={{ backgroundColor: `rgb(${preset.rgb})` }}
              className={`h-4.5 w-4.5 rounded-full transition-transform hover:scale-115 focus-visible:scale-115 ${
                isSelected ? "scale-115 ring-2 ring-fg ring-offset-2 ring-offset-bg" : "opacity-85 hover:opacity-100"
              }`}
            />
          );
        })}
      </div>

      <span className="mx-0.5 h-4 w-px bg-border" aria-hidden="true" />

      {/* Random color button */}
      <button
        type="button"
        onClick={handleRandom}
        title="Случайный цвет"
        className="inline-flex h-7 items-center gap-1.5 rounded-full bg-hover px-2.5 text-[11px] font-semibold text-fg transition-colors hover:bg-active"
      >
        <DiceFive className="h-3.5 w-3.5 text-accent" weight="duotone" aria-hidden="true" />
        <span className={compact ? "sr-only sm:not-sr-only" : ""}>Случайный</span>
      </button>

      {/* Custom color picker */}
      <label
        title="Выбрать из палитры"
        className="relative inline-flex h-7 cursor-pointer items-center gap-1 rounded-full bg-hover px-2 text-[11px] font-semibold text-muted transition-colors hover:bg-active hover:text-fg"
      >
        <Palette className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="sr-only">Выбрать цвет из палитры</span>
        <input
          type="color"
          value={rgbStringToHex(activeRgb ?? "124, 92, 255")}
          onChange={(e) => handleColorInput(e.target.value)}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
      </label>

      {/* Reset to resting Obsidian */}
      {activeRgb && (
        <button
          type="button"
          onClick={handleReset}
          title="Сбросить к Obsidian"
          aria-label="Сбросить акцент к Obsidian"
          className="inline-flex h-7 w-7 items-center justify-center rounded-full text-muted transition-colors hover:bg-hover hover:text-fg"
        >
          <ArrowCounterClockwise className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
