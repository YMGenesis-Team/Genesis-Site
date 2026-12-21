---
name: genesis-site
profile: showcase
archetype: product-showcase
motion: L3+L4
theme: obsidian
stage: redesign
---

# PROJECT.md — Yandex Music Genesis Website

## Brief
Official showcase, download hub, changelog, and documentation website for **Yandex Music Genesis** (Windows & Android client for Yandex Music).

- **Goal**: Introduce the app with faithful 1:1 UI emulation and L3/L4 motion, drive downloads via a compact OS-smart Download page, and host Addon API v1 docs + AI prompt assets.
- **Stack**: Astro 5 + React 19 + TypeScript + Tailwind CSS v4 (`@tailwindcss/vite`) + Three.js + GSAP (ScrollTrigger, dynamically imported on desktop) + `@phosphor-icons/react`.
- **Deployment**: Vercel static output at `/` (`cleanUrls: true`).

## Decisions
- **2026-12-21 — Canonical Obsidian only**: Strictly `data-theme="obsidian"` from `Genesis-app/DESIGN.md`; no live theme or accent switcher.
- **2026-12-21 — Motion level L3 + L4**: Hero uses Three.js gyroid FBM orb + shader backdrop (L4); main showcase uses dynamically imported GSAP ScrollTrigger pinned story on `>= 1024px` + `prefers-reduced-motion: no-preference` (L3), falling back to interactive tabs on mobile/reduced motion.
- **2026-12-21 — 1:1 UI Emulation (focused screens)**: Faithful Desktop `TitleBar`, `Sidebar`, `Main`, `PlayerBar` (`WaveTimeline` canvas), `Right Drawer` (`Текст` / `Очередь`), SVG Catmull-Rom `GraphicEqualizer` with 5 presets, and Android `MobileShell` with 5 harmonic rings canvas and floating mini-player.
- **2026-12-21 — Compact Download page**: Single Raycast/Linear-style above-the-fold spotlight card with one OS-smart primary button, animated Stable/Alpha toggle, secondary platform switch, SHA-256 copy, and collapsible `<details>` hints.
- **2026-12-21 — Icons**: Strictly `@phosphor-icons/react` / inline Phosphor SVGs (no `lucide-react`).

## Now
1. Build 1:1 emulator sub-components (`WaveTimelineCanvas`, `EqualizerSpline`, `HarmonicRingsCanvas`, `GenesisAppEmulator`).
2. Build `ScrollStoryShowcase` with dynamic GSAP ScrollTrigger pinning.
3. Update `index.astro`, `BaseLayout.astro`, and `download.astro` / `ReleaseDownloader.tsx`.
4. Verify with `tsc --noEmit`, `astro build`, and `design-critic` screenshots across `1440`, `1280×680`, `768`, `375`.
