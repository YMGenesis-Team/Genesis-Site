export interface AccentPreset {
  label: string;
  rgb: string;
  secondaryRgb: string;
}

export const ACCENT_STORAGE_KEY = "genesis_site_accent_v1";
export const ACCENT_EVENT_NAME = "genesis:accent-change";

// Exact 8 presets from Genesis-app/src/features/settings/sections/AppearanceSection.tsx
export const ACCENT_PRESETS: AccentPreset[] = [
  { label: "Фиолетовый", rgb: "124, 92, 255", secondaryRgb: "76, 94, 168" },
  { label: "Малиновый", rgb: "244, 63, 94", secondaryRgb: "190, 24, 93" },
  { label: "Янтарный", rgb: "245, 158, 11", secondaryRgb: "217, 119, 6" },
  { label: "Изумрудный", rgb: "16, 185, 129", secondaryRgb: "6, 95, 70" },
  { label: "Небесный", rgb: "56, 189, 248", secondaryRgb: "37, 99, 235" },
  { label: "Коралловый", rgb: "251, 113, 133", secondaryRgb: "249, 115, 22" },
  { label: "Лайм", rgb: "163, 230, 53", secondaryRgb: "34, 197, 94" },
  { label: "Индиго", rgb: "99, 102, 241", secondaryRgb: "139, 92, 246" },
];

export interface AccentChangeDetail {
  primaryRgb: string | null;
  secondaryRgb: string | null;
  mode: "obsidian" | "custom";
}

function parseRgb(rgb: string): [number, number, number] {
  const parts = rgb.split(",").map((n) => Math.max(0, Math.min(255, Number(n.trim()) || 0)));
  if (parts.length !== 3 || parts.some(Number.isNaN)) return [112, 134, 214];
  return [parts[0], parts[1], parts[2]];
}

// Exact formula from Genesis-app/src/store/appStore.ts
export function boostForDarkUi([r, g, b]: [number, number, number]): [number, number, number] {
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  if (lum >= 115) return [r, g, b];
  const factor = Math.min(2.2, 130 / Math.max(25, lum));
  return [
    Math.min(245, Math.round(r * factor)),
    Math.min(245, Math.round(g * factor)),
    Math.min(245, Math.round(b * factor)),
  ];
}

export function rgbStringToHex(rgb: string): string {
  const [r, g, b] = parseRgb(rgb);
  return `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;
}

export function hexToRgbString(hex: string): string {
  const clean = hex.replace("#", "").trim();
  if (clean.length !== 6) return "124, 92, 255";
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if ([r, g, b].some(Number.isNaN)) return "124, 92, 255";
  return `${r}, ${g}, ${b}`;
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0, g = 0, b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [
    Math.round((r + m) * 255),
    Math.round((g + m) * 255),
    Math.round((b + m) * 255),
  ];
}

export function generateRandomAccent(): { primaryRgb: string; secondaryRgb: string } {
  const hue = Math.floor(Math.random() * 360);
  const sat = 0.68 + Math.random() * 0.24;
  const light = 0.52 + Math.random() * 0.14;
  const primary = hslToRgb(hue, sat, light);
  const secondary = hslToRgb((hue + 34) % 360, Math.max(0.55, sat - 0.1), Math.max(0.42, light - 0.08));
  return {
    primaryRgb: `${primary[0]}, ${primary[1]}, ${primary[2]}`,
    secondaryRgb: `${secondary[0]}, ${secondary[1]}, ${secondary[2]}`,
  };
}

export function applySiteAccent(
  primaryRgb: string,
  secondaryRgb?: string,
  persist = true
): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement.style;
  const [br, bg, bb] = boostForDarkUi(parseRgb(primaryRgb));
  const boosted = `${br}, ${bg}, ${bb}`;
  const sec = secondaryRgb ?? boosted;
  const lum = 0.299 * br + 0.587 * bg + 0.114 * bb;

  root.setProperty("--cover-rgb", primaryRgb);
  root.setProperty("--cover-rgb-2", sec);
  root.setProperty("--accent", `rgb(${br}, ${bg}, ${bb})`);
  root.setProperty("--accent-rgb", boosted);
  root.setProperty(
    "--accent-fg",
    lum > 150 ? "oklch(11.5% 0.006 265)" : "oklch(96% 0.004 265)"
  );
  root.setProperty(
    "--surface",
    `color-mix(in srgb, oklch(12.5% 0.008 265 / 0.74) 86%, rgb(${primaryRgb} / 0.74) 14%)`
  );
  root.setProperty(
    "--surface-2",
    `color-mix(in srgb, oklch(16.5% 0.01 265 / 0.90) 84%, rgb(${primaryRgb} / 0.90) 16%)`
  );

  if (persist) {
    try {
      sessionStorage.setItem(
        ACCENT_STORAGE_KEY,
        JSON.stringify({ primaryRgb, secondaryRgb: sec, mode: "custom" })
      );
    } catch {
      // Ignore storage errors
    }
  }

  window.dispatchEvent(
    new CustomEvent<AccentChangeDetail>(ACCENT_EVENT_NAME, {
      detail: { primaryRgb, secondaryRgb: sec, mode: "custom" },
    })
  );
}

export function resetSiteAccent(persist = true): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement.style;
  [
    "--cover-rgb",
    "--cover-rgb-2",
    "--accent",
    "--accent-rgb",
    "--accent-fg",
    "--surface",
    "--surface-2",
  ].forEach((prop) => root.removeProperty(prop));

  if (persist) {
    try {
      sessionStorage.removeItem(ACCENT_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }

  window.dispatchEvent(
    new CustomEvent<AccentChangeDetail>(ACCENT_EVENT_NAME, {
      detail: { primaryRgb: null, secondaryRgb: null, mode: "obsidian" },
    })
  );
}

export function loadSavedAccent(): AccentChangeDetail | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(ACCENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AccentChangeDetail>;
    if (parsed.mode === "custom" && typeof parsed.primaryRgb === "string") {
      return {
        primaryRgb: parsed.primaryRgb,
        secondaryRgb: typeof parsed.secondaryRgb === "string" ? parsed.secondaryRgb : parsed.primaryRgb,
        mode: "custom",
      };
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}
