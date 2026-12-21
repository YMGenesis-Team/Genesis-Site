import { useState } from "react";
import {
  ArrowsClockwise,
  ArrowsOutSimple,
  Books,
  CaretDown,
  CaretLeft,
  CaretRight,
  ChartBar,
  CloudArrowDown,
  Crown,
  Desktop,
  DeviceMobile,
  DotsThree,
  GearSix,
  Heart,
  HeartBreak,
  MagnifyingGlass,
  Minus,
  Pause,
  Play,
  Playlist,
  Queue,
  Repeat,
  Shuffle,
  SidebarSimple,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Sparkle,
  SpeakerHigh,
  Square,
  TextAlignLeft,
  X,
} from "@phosphor-icons/react";
import { AccentPaletteBar } from "../../AccentPaletteBar";
import { applySiteAccent } from "../../../utils/accentEngine";
import { HarmonicRingsCanvas } from "../emulator/HarmonicRingsCanvas";
import { WaveTimelineCanvas } from "../emulator/WaveTimelineCanvas";
import { AppWebGLStage } from "./AppWebGLStage";
import { RealGraphicEqualizer } from "./RealGraphicEqualizer";
import {
  DEMO_ARTISTS,
  DEMO_PLAYLISTS,
  DEMO_STATIONS,
  DEMO_TRACKS,
} from "./demoData";

type AppView = "wave" | "foryou" | "collection" | "eq";
type Platform = "desktop" | "android";
type BarStyle = "classic" | "fill";
type DrawerMode = null | "lyrics" | "queue";

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function WaveMaskIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 bg-current ${className}`}
      style={{
        WebkitMaskImage: "url('/GenesisWaveWhite.svg')",
        maskImage: "url('/GenesisWaveWhite.svg')",
        WebkitMaskSize: "contain",
        maskSize: "contain",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
      }}
    />
  );
}

export function RealGenesisApp() {
  const [platform, setPlatform] = useState<Platform>("desktop");
  const [barStyle, setBarStyle] = useState<BarStyle>("classic");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [history, setHistory] = useState<AppView[]>(["wave"]);
  const [historyIdx, setHistoryIdx] = useState(0);
  const [drawer, setDrawer] = useState<DrawerMode>("lyrics");
  const [nowPlayingOpen, setNowPlayingOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [trackIdx, setTrackIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0.36);
  const [liked, setLiked] = useState<Set<string>>(() => new Set(["t1", "t3"]));
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [autoAccentByTrack, setAutoAccentByTrack] = useState(true);

  const view = history[historyIdx] ?? "wave";
  const track = DEMO_TRACKS[trackIdx] ?? DEMO_TRACKS[0];
  const positionSec = Math.round(track.durationSec * progress);

  const navigate = (next: AppView) => {
    if (next === view) return;
    const trimmed = history.slice(0, historyIdx + 1);
    trimmed.push(next);
    setHistory(trimmed);
    setHistoryIdx(trimmed.length - 1);
  };

  const goBack = () => {
    if (historyIdx > 0) setHistoryIdx(historyIdx - 1);
  };

  const goForward = () => {
    if (historyIdx < history.length - 1) setHistoryIdx(historyIdx + 1);
  };

  const playTrackAt = (idx: number) => {
    const safeIdx = ((idx % DEMO_TRACKS.length) + DEMO_TRACKS.length) % DEMO_TRACKS.length;
    setTrackIdx(safeIdx);
    setIsPlaying(true);
    setProgress(0.08);
    if (autoAccentByTrack) {
      const target = DEMO_TRACKS[safeIdx];
      applySiteAccent(target.coverRgb, target.secondaryRgb);
    }
  };

  const toggleLike = (id: string) => {
    setLiked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const filteredTracks = searchQuery.trim()
    ? DEMO_TRACKS.filter(
        (t) =>
          t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.artist.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : DEMO_TRACKS;

  return (
    <div className="mx-auto w-full max-w-7xl">
      {/* Top interactive controls: Platform + PlayerBar mode + Live Site Accent Palette */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="glass-panel inline-flex rounded-full p-1">
            <button
              type="button"
              onClick={() => setPlatform("desktop")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                platform === "desktop" ? "bg-active text-fg" : "text-muted hover:text-fg"
              }`}
            >
              <Desktop className="h-3.5 w-3.5" aria-hidden="true" />
              Windows
            </button>
            <button
              type="button"
              onClick={() => setPlatform("android")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                platform === "android" ? "bg-active text-fg" : "text-muted hover:text-fg"
              }`}
            >
              <DeviceMobile className="h-3.5 w-3.5" aria-hidden="true" />
              Android
            </button>
          </div>

          {platform === "desktop" && (
            <div className="glass-panel hidden items-center rounded-full p-1 sm:inline-flex">
              <button
                type="button"
                onClick={() => setBarStyle("classic")}
                className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                  barStyle === "classic" ? "bg-active text-fg" : "text-muted hover:text-fg"
                }`}
              >
                Wave Bar
              </button>
              <button
                type="button"
                onClick={() => setBarStyle("fill")}
                className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                  barStyle === "fill" ? "bg-active text-fg" : "text-muted hover:text-fg"
                }`}
              >
                Fill Bar
              </button>
            </div>
          )}

          <label className="glass-panel inline-flex cursor-pointer items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-medium text-muted">
            <input
              type="checkbox"
              checked={autoAccentByTrack}
              onChange={(e) => setAutoAccentByTrack(e.target.checked)}
              className="accent-accent"
            />
            Цвет от обложки
          </label>
        </div>

        <AccentPaletteBar />
      </div>

      {/* ================= DESKTOP SHELL ================= */}
      {platform === "desktop" ? (
        <div className="relative overflow-hidden rounded-2xl border border-border-strong bg-bg shadow-[0_44px_130px_rgba(0,0,0,0.78)]">
          {/* Real WebGL AudioBackdrop3D + WaveStage3D orb inside the window */}
          <AppWebGLStage isPlaying={isPlaying} showOrb={view === "wave" && !nowPlayingOpen} />

          {/* Exact TitleBar (h-12 bg-bg/30 backdrop-blur-md) */}
          <header className="relative z-20 flex h-12 items-center justify-between gap-2 bg-bg/30 px-3 backdrop-blur-md">
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Свернуть или развернуть меню"
                onClick={() => setSidebarCollapsed((c) => !c)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-fg/75 transition-colors hover:bg-hover hover:text-fg"
              >
                <SidebarSimple className="h-[18px] w-[18px]" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Назад"
                disabled={historyIdx === 0}
                onClick={goBack}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-fg/75 transition-colors hover:bg-hover hover:text-fg disabled:opacity-25"
              >
                <CaretLeft className="h-4 w-4" weight="bold" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Вперёд"
                disabled={historyIdx >= history.length - 1}
                onClick={goForward}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-fg/75 transition-colors hover:bg-hover hover:text-fg disabled:opacity-25"
              >
                <CaretRight className="h-4 w-4" weight="bold" aria-hidden="true" />
              </button>
            </div>

            <div className="hidden w-full max-w-md items-center gap-2 rounded-full bg-bg/45 px-3.5 py-1.5 ring-1 ring-border/50 focus-within:ring-accent/60 sm:flex">
              <MagnifyingGlass className="h-4 w-4 shrink-0 text-subtle" aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (e.target.value.trim() && view === "wave") navigate("foryou");
                }}
                placeholder="Поиск треков, исполнителей или ссылка..."
                aria-label="Поиск внутри демо-плеера"
                className="w-full bg-transparent text-xs text-fg placeholder:text-subtle"
              />
            </div>

            <div className="flex items-center gap-0.5 text-muted">
              <span className="inline-flex h-8 w-9 items-center justify-center rounded hover:bg-hover">
                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span className="inline-flex h-8 w-9 items-center justify-center rounded hover:bg-hover">
                <Square className="h-3 w-3" aria-hidden="true" />
              </span>
              <span className="inline-flex h-8 w-9 items-center justify-center rounded hover:bg-danger/80 hover:text-fg">
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </div>
          </header>

          {/* Middle row: Real collapsible Sidebar + Main + Right Drawer */}
          <div className="relative z-10 flex h-[480px] sm:h-[520px]">
            {/* Real Sidebar */}
            <aside
              className={`hidden shrink-0 flex-col justify-between bg-bg/40 backdrop-blur-md transition-[width] duration-200 md:flex ${
                sidebarCollapsed ? "w-[72px]" : "w-60"
              }`}
            >
              <div>
                <div className={`flex h-12 items-center px-4 ${sidebarCollapsed ? "justify-center" : "gap-2.5"}`}>
                  <img src="/GenesisWaveIco.png" alt="Genesis" className="h-7 w-7 shrink-0 object-contain" />
                  {!sidebarCollapsed && (
                    <span className="font-display text-xs font-bold tracking-wider text-fg">GENESIS</span>
                  )}
                </div>

                <nav className="space-y-0.5 px-2.5 py-2" aria-label="Навигация внутри Genesis">
                  {(
                    [
                      { id: "wave", label: "Моя волна" },
                      { id: "foryou", label: "Для вас" },
                      { id: "collection", label: "Коллекция" },
                    ] as const
                  ).map((item) => {
                    const active = view === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        title={sidebarCollapsed ? item.label : undefined}
                        onClick={() => navigate(item.id)}
                        className={`flex w-full items-center rounded-xl px-2.5 py-2 text-sm font-medium transition-colors ${
                          sidebarCollapsed ? "justify-center" : "gap-3"
                        } ${active ? "bg-fg/10 text-fg" : "text-fg/65 hover:bg-fg/6 hover:text-fg"}`}
                      >
                        {item.id === "wave" && (
                          <WaveMaskIcon className={`h-[18px] w-[18px] ${active ? "text-accent" : ""}`} />
                        )}
                        {item.id === "foryou" && (
                          <Sparkle className={`h-[18px] w-[18px] shrink-0 ${active ? "text-accent" : ""}`} weight={active ? "fill" : "regular"} aria-hidden="true" />
                        )}
                        {item.id === "collection" && (
                          <Books className={`h-[18px] w-[18px] shrink-0 ${active ? "text-accent" : ""}`} weight={active ? "fill" : "regular"} aria-hidden="true" />
                        )}
                        {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                      </button>
                    );
                  })}

                  <div className="mx-2 my-2 border-t border-border/35" />

                  <div className="space-y-0.5">
                    {[
                      { icon: Heart, label: "Мне нравится" },
                      { icon: Playlist, label: "Плейлисты" },
                      { icon: CloudArrowDown, label: "Оффлайн" },
                      { icon: ChartBar, label: "Статистика" },
                    ].map(({ icon: Icon, label }) => (
                      <button
                        key={label}
                        type="button"
                        onClick={() => navigate("collection")}
                        title={sidebarCollapsed ? label : undefined}
                        className={`flex w-full items-center rounded-xl px-2.5 py-1.5 text-sm font-medium text-fg/60 transition-colors hover:bg-fg/6 hover:text-fg ${
                          sidebarCollapsed ? "justify-center" : "gap-3"
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        {!sidebarCollapsed && <span className="truncate">{label}</span>}
                      </button>
                    ))}
                  </div>
                </nav>
              </div>

              <div className="p-2.5">
                <button
                  type="button"
                  onClick={() => navigate("eq")}
                  title={sidebarCollapsed ? "Эквалайзер и настройки" : undefined}
                  className={`flex w-full items-center rounded-xl px-2.5 py-2 text-sm font-medium transition-colors ${
                    sidebarCollapsed ? "justify-center" : "gap-3"
                  } ${view === "eq" ? "bg-fg/10 text-fg" : "text-fg/65 hover:bg-fg/6 hover:text-fg"}`}
                >
                  <GearSix className={`h-[18px] w-[18px] shrink-0 ${view === "eq" ? "text-accent" : ""}`} weight={view === "eq" ? "fill" : "regular"} aria-hidden="true" />
                  {!sidebarCollapsed && <span className="truncate">Эквалайзер</span>}
                </button>
              </div>
            </aside>

            {/* Main Content */}
            <main className="relative min-w-0 flex-1 overflow-y-auto rounded-tl-2xl bg-bg/25">
              {/* Mobile view switcher inside desktop frame when viewport is narrow */}
              <div className="flex gap-1 border-b border-border/40 bg-bg/35 p-2 md:hidden">
                {(["wave", "foryou", "collection", "eq"] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => navigate(v)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                      view === v ? "bg-active text-fg" : "text-muted"
                    }`}
                  >
                    {v === "wave" ? "Волна" : v === "foryou" ? "Для вас" : v === "collection" ? "Коллекция" : "EQ"}
                  </button>
                ))}
              </div>

              {/* VIEW 1: HomeView (Моя волна) */}
              {view === "wave" && (
                <div className="flex h-full min-h-[460px] flex-col justify-between p-5 sm:p-8">
                  <div className="flex flex-1 flex-col items-center justify-center text-center">
                    <button
                      type="button"
                      onClick={() => setIsPlaying((p) => !p)}
                      className="transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98]"
                    >
                      <h2 className="font-display text-4xl font-extrabold tracking-tight text-fg sm:text-5xl">
                        Моя волна
                      </h2>
                    </button>

                    <p className="mt-3 text-sm text-muted">
                      <span className="font-semibold text-fg">{track.title}</span>
                      <span className="text-subtle"> · </span>
                      <span>{track.artist}</span>
                    </p>

                    <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-bg/45 px-3 py-1 text-xs font-medium text-fg/85 ring-1 ring-border/50 backdrop-blur-md">
                      <WaveMaskIcon className="h-3.5 w-3.5 text-accent" />
                      <span>Персональный поток</span>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => navigate("eq")}
                        className="inline-flex h-10 items-center gap-2 rounded-full bg-bg/45 px-5 text-xs font-semibold text-fg ring-1 ring-border/50 backdrop-blur-md transition-colors hover:bg-bg/65"
                      >
                        <SlidersHorizontal className="h-4 w-4" weight="bold" aria-hidden="true" />
                        Настроить
                      </button>
                      <button
                        type="button"
                        onClick={() => playTrackAt(trackIdx + 1)}
                        className="inline-flex h-10 items-center gap-2 rounded-full bg-bg/45 px-5 text-xs font-semibold text-fg ring-1 ring-border/50 backdrop-blur-md transition-colors hover:bg-bg/65"
                      >
                        <ArrowsClockwise className="h-4 w-4" weight="bold" aria-hidden="true" />
                        Обновить волну
                      </button>
                    </div>
                  </div>

                  {/* Quick Access Dock */}
                  <div className="mt-4">
                    <div className="mb-2 flex items-center justify-between">
                      <h3 className="text-xs font-semibold tracking-wide text-subtle">Быстрый доступ</h3>
                      <span className="text-[11px] text-subtle">Нажмите на плитку, чтобы сменить трек и цвет</span>
                    </div>
                    <div className="no-scrollbar flex gap-4 overflow-x-auto pb-1">
                      {DEMO_PLAYLISTS.map((pl) => (
                        <button
                          key={pl.id}
                          type="button"
                          onClick={() => playTrackAt(pl.trackIdx)}
                          className="group flex w-20 shrink-0 flex-col items-center gap-2 text-center"
                        >
                          <span
                            style={{ background: pl.gradient }}
                            className={`block h-[70px] w-[70px] rounded-2xl shadow-lg ring-1 transition-transform duration-200 group-hover:scale-105 ${
                              trackIdx === pl.trackIdx ? "ring-2 ring-accent" : "ring-fg/10"
                            }`}
                          />
                          <span className="w-full truncate text-xs font-medium text-fg/75 group-hover:text-fg">
                            {pl.title}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* VIEW 2: ForYouView (Для вас) */}
              {view === "foryou" && (
                <div className="space-y-6 p-6">
                  <div>
                    <h2 className="font-display text-2xl font-extrabold text-fg">Для вас</h2>
                    <p className="mt-1 text-xs text-muted">
                      Нажмите на любой плейлист, станцию или трек — акцент всего сайта сменится под обложку
                    </p>
                  </div>

                  {/* Mood Stations */}
                  <div className="flex flex-wrap gap-2">
                    {DEMO_STATIONS.map((st) => (
                      <button
                        key={st.label}
                        type="button"
                        onClick={() => playTrackAt(st.trackIdx)}
                        className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                          trackIdx === st.trackIdx
                            ? "bg-accent text-accent-fg"
                            : "bg-surface/75 text-muted ring-1 ring-border hover:bg-hover hover:text-fg"
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>

                  {/* Shelves */}
                  <div>
                    <h3 className="mb-3 font-display text-base font-bold text-fg">Подборки</h3>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                      {DEMO_PLAYLISTS.map((pl) => (
                        <button
                          key={pl.id}
                          type="button"
                          onClick={() => playTrackAt(pl.trackIdx)}
                          className="group text-left"
                        >
                          <div
                            style={{ background: pl.gradient }}
                            className={`relative aspect-square w-full overflow-hidden rounded-xl shadow-md ring-1 transition-transform group-hover:scale-[1.03] ${
                              trackIdx === pl.trackIdx ? "ring-2 ring-accent" : "ring-border"
                            }`}
                          >
                            <span className="absolute bottom-2 right-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-accent text-accent-fg opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
                              <Play className="ml-0.5 h-3.5 w-3.5" weight="fill" />
                            </span>
                          </div>
                          <p className="mt-2 truncate text-xs font-bold text-fg">{pl.title}</p>
                          <p className="truncate text-[11px] text-muted">{pl.sub}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Chart rows */}
                  <div>
                    <h3 className="mb-3 font-display text-base font-bold text-fg">
                      {searchQuery.trim() ? `Результаты: «${searchQuery}»` : "Чарт"}
                    </h3>
                    <div className="space-y-1">
                      {filteredTracks.map((item, idx) => {
                        const globalIdx = DEMO_TRACKS.findIndex((t) => t.id === item.id);
                        const active = globalIdx === trackIdx;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => playTrackAt(globalIdx)}
                            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors ${
                              active ? "bg-active text-fg" : "hover:bg-hover text-muted"
                            }`}
                          >
                            <span className="w-5 text-center font-mono text-xs text-subtle">
                              {idx + 1}
                            </span>
                            <span
                              style={{ background: item.gradient }}
                              className="h-10 w-10 shrink-0 rounded-lg"
                            />
                            <span className="min-w-0 flex-1">
                              <span className={`block truncate text-sm font-semibold ${active ? "text-accent" : "text-fg"}`}>
                                {item.title}
                              </span>
                              <span className="block truncate text-xs text-muted">
                                {item.artist} · {item.album}
                              </span>
                            </span>
                            <span className="font-mono text-xs tabular-nums text-subtle">
                              {formatTime(item.durationSec)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* VIEW 3: DesktopCollectionView (Коллекция) */}
              {view === "collection" && (
                <div className="space-y-6 p-6">
                  {/* Wave by Collection Banner */}
                  <button
                    type="button"
                    onClick={() => playTrackAt(0)}
                    className="flex w-full items-center justify-between gap-4 rounded-2xl border border-border bg-surface/65 p-5 text-left backdrop-blur-md transition-colors hover:border-border-strong"
                  >
                    <div>
                      <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                        <WaveMaskIcon className="h-3.5 w-3.5" />
                        Персональный микс
                      </span>
                      <h2 className="mt-1 font-display text-xl font-extrabold text-fg">
                        Моя волна по коллекции
                      </h2>
                      <p className="mt-1 text-xs text-muted">
                        Треки из лайков, избранных плейлистов и похожие релизы
                      </p>
                    </div>
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent text-accent-fg shadow-lg">
                      <Play className="ml-0.5 h-5 w-5" weight="fill" />
                    </span>
                  </button>

                  {/* Favorite Artists with #1 Gold Crown (text-hifi) */}
                  <div>
                    <h3 className="mb-3 font-display text-base font-bold text-fg">Любимые исполнители</h3>
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                      {DEMO_ARTISTS.map((art, i) => (
                        <button
                          key={art.name}
                          type="button"
                          onClick={() => playTrackAt(i)}
                          className="group flex flex-col items-center text-center"
                        >
                          <div className="relative">
                            <span
                              style={{ background: art.gradient }}
                              className="block h-20 w-20 rounded-full shadow-lg ring-1 ring-border transition-transform group-hover:scale-105"
                            />
                            {i === 0 && (
                              <Crown
                                weight="fill"
                                className="absolute -right-1 -top-1 h-5 w-5 text-hifi drop-shadow"
                                aria-label="Топ исполнитель"
                              />
                            )}
                          </div>
                          <p className="mt-2 w-full truncate text-xs font-bold text-fg">{art.name}</p>
                          <p className="font-mono text-[10px] text-subtle">{art.plays} просл.</p>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* VIEW 4: Real Draggable GraphicEqualizer */}
              {view === "eq" && <RealGraphicEqualizer />}
            </main>

            {/* Right Sliding Drawer (w-72 bg-bg/65 backdrop-blur-md) */}
            {drawer && (
              <aside className="hidden w-72 shrink-0 flex-col border-l border-border/50 bg-bg/65 p-4 backdrop-blur-md lg:flex">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex flex-1 gap-1 rounded-xl bg-bg/55 p-1 ring-1 ring-border/50">
                    <button
                      type="button"
                      onClick={() => setDrawer("lyrics")}
                      className={`flex-1 rounded-lg py-1 text-xs font-semibold transition-colors ${
                        drawer === "lyrics" ? "bg-active text-fg" : "text-muted hover:text-fg"
                      }`}
                    >
                      Текст
                    </button>
                    <button
                      type="button"
                      onClick={() => setDrawer("queue")}
                      className={`flex-1 rounded-lg py-1 text-xs font-semibold transition-colors ${
                        drawer === "queue" ? "bg-active text-fg" : "text-muted hover:text-fg"
                      }`}
                    >
                      Очередь
                    </button>
                  </div>
                  <button
                    type="button"
                    aria-label="Закрыть панель"
                    onClick={() => setDrawer(null)}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-subtle hover:bg-hover hover:text-fg"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                {drawer === "lyrics" ? (
                  <div className="space-y-3 overflow-y-auto pr-1">
                    {track.lyrics.map((line, i) => {
                      const active = i === 2 || (track.lyrics.length <= 4 && i === 1);
                      return (
                        <div
                          key={line.time}
                          className={`rounded-xl px-3 py-2 transition-colors ${
                            active ? "bg-active/80 ring-1 ring-border/60" : "opacity-60"
                          }`}
                        >
                          <p className={`text-sm font-bold leading-snug ${active ? "text-accent" : "text-fg"}`}>
                            {line.text}
                          </p>
                          <p className="mt-0.5 text-[11px] leading-snug text-muted">{line.sub}</p>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-1.5 overflow-y-auto pr-1">
                    {DEMO_TRACKS.map((item, idx) => {
                      const active = idx === trackIdx;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => playTrackAt(idx)}
                          className={`flex w-full items-center gap-2.5 rounded-xl p-2 text-left transition-colors ${
                            active ? "bg-active text-fg" : "text-muted hover:bg-hover"
                          }`}
                        >
                          <span
                            style={{ background: item.gradient }}
                            className="h-10 w-10 shrink-0 rounded-lg"
                          />
                          <span className="min-w-0 flex-1">
                            <span className={`block truncate text-xs font-semibold ${active ? "text-accent" : "text-fg"}`}>
                              {item.title}
                            </span>
                            <span className="block truncate text-[11px] text-muted">{item.artist}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </aside>
            )}
          </div>

          {/* Exact PlayerBar (h-20, classic WaveTimeline OR fill backdrop mode) */}
          <footer
            className={`relative z-20 flex h-20 items-center justify-between gap-4 border-t border-border/50 px-4 backdrop-blur-xl ${
              barStyle === "fill" ? "bg-bg/25" : "bg-bg/45"
            }`}
          >
            {/* Fill progress backdrop */}
            {barStyle === "fill" && (
              <>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 bg-cover-soft"
                  style={{ width: `${Math.round(progress * 100)}%` }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-border"
                >
                  <div
                    className="h-full bg-accent"
                    style={{ width: `${Math.round(progress * 100)}%` }}
                  />
                </div>
              </>
            )}

            {/* Left: 56×56 Artwork (opens NowPlayingOverlay) + Title + Artist */}
            <div className="relative z-10 flex w-48 min-w-0 items-center gap-3.5 sm:w-72">
              <button
                type="button"
                aria-label="Развернуть экран Сейчас играет"
                onClick={() => setNowPlayingOpen(true)}
                style={{ background: track.gradient }}
                className="group relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg shadow-lg ring-1 ring-border/50"
              >
                <div className="flex h-4 items-end gap-0.5">
                  <span className="eq-bar h-3 w-0.5 rounded-full bg-fg" />
                  <span className="eq-bar h-4 w-0.5 rounded-full bg-fg" style={{ animationDelay: "0.2s" }} />
                  <span className="eq-bar h-2.5 w-0.5 rounded-full bg-fg" style={{ animationDelay: "0.4s" }} />
                </div>
                <span className="absolute inset-0 flex items-center justify-center bg-bg/60 opacity-0 transition-opacity group-hover:opacity-100">
                  <ArrowsOutSimple className="h-4 w-4 text-fg" weight="bold" aria-hidden="true" />
                </span>
              </button>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-fg">{track.title}</p>
                <p className="truncate text-xs text-muted">{track.artist}</p>
              </div>
            </div>

            {/* Center: 7 transport controls + WaveTimeline */}
            <div className="relative z-10 flex max-w-xl flex-1 flex-col items-center gap-1">
              <div className="flex items-center gap-2 sm:gap-3.5">
                <button
                  type="button"
                  aria-label="Перемешать"
                  onClick={() => setShuffle((s) => !s)}
                  className={`hidden rounded-full p-1.5 transition-colors hover:text-fg sm:inline-flex ${
                    shuffle ? "text-accent" : "text-fg/75"
                  }`}
                >
                  <Shuffle className="h-4 w-4" weight={shuffle ? "bold" : "regular"} aria-hidden="true" />
                </button>
                <span className="hidden rounded-full p-1.5 text-fg/70 sm:inline-flex">
                  <HeartBreak className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <button
                  type="button"
                  aria-label="Предыдущий трек"
                  onClick={() => playTrackAt(trackIdx - 1)}
                  className="rounded-full p-1 text-fg/80 transition-colors hover:text-fg"
                >
                  <SkipBack className="h-[18px] w-[18px]" weight="fill" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={isPlaying ? "Пауза" : "Воспроизвести"}
                  onClick={() => setIsPlaying((p) => !p)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-accent-fg shadow-md transition-transform hover:scale-105 active:scale-95"
                >
                  {isPlaying ? <Pause className="h-[18px] w-[18px]" weight="fill" /> : <Play className="ml-0.5 h-[18px] w-[18px]" weight="fill" />}
                </button>
                <button
                  type="button"
                  aria-label="Следующий трек"
                  onClick={() => playTrackAt(trackIdx + 1)}
                  className="rounded-full p-1 text-fg/80 transition-colors hover:text-fg"
                >
                  <SkipForward className="h-[18px] w-[18px]" weight="fill" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Нравится"
                  onClick={() => toggleLike(track.id)}
                  className={`hidden rounded-full p-1.5 transition-colors hover:bg-hover sm:inline-flex ${
                    liked.has(track.id) ? "text-accent" : "text-fg/75 hover:text-fg"
                  }`}
                >
                  <Heart className="h-[18px] w-[18px]" weight={liked.has(track.id) ? "fill" : "regular"} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Повтор"
                  onClick={() => setRepeat((r) => !r)}
                  className={`hidden rounded-full p-1.5 transition-colors hover:text-fg sm:inline-flex ${
                    repeat ? "text-accent" : "text-fg/75"
                  }`}
                >
                  <Repeat className="h-4 w-4" weight={repeat ? "bold" : "regular"} aria-hidden="true" />
                </button>
              </div>

              {barStyle === "classic" && (
                <div className="hidden w-full items-center gap-2 font-mono text-xs tabular-nums text-subtle sm:flex">
                  <span className="w-9 text-right">{formatTime(positionSec)}</span>
                  <WaveTimelineCanvas progress={progress} isPlaying={isPlaying} onSeek={setProgress} />
                  <span className="w-9">{formatTime(track.durationSec)}</span>
                </div>
              )}
            </div>

            {/* Right controls */}
            <div className="relative z-10 hidden items-center justify-end gap-1.5 lg:flex lg:min-w-64">
              {barStyle === "fill" && (
                <span className="mr-2 font-mono text-xs tabular-nums text-subtle">
                  {formatTime(positionSec)} / {formatTime(track.durationSec)}
                </span>
              )}
              <button
                type="button"
                aria-label="Эквалайзер"
                onClick={() => navigate("eq")}
                className={`flex h-8 w-8 items-center justify-center rounded-lg hover:bg-hover ${
                  view === "eq" ? "text-accent" : "text-fg/75"
                }`}
              >
                <SlidersHorizontal className="h-[17px] w-[17px]" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Тексты"
                onClick={() => setDrawer(drawer === "lyrics" ? null : "lyrics")}
                className={`flex h-8 w-8 items-center justify-center rounded-lg hover:bg-hover ${
                  drawer === "lyrics" ? "text-accent" : "text-fg/75"
                }`}
              >
                <TextAlignLeft className="h-[17px] w-[17px]" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Очередь"
                onClick={() => setDrawer(drawer === "queue" ? null : "queue")}
                className={`flex h-8 w-8 items-center justify-center rounded-lg hover:bg-hover ${
                  drawer === "queue" ? "text-accent" : "text-fg/75"
                }`}
              >
                <Queue className="h-[17px] w-[17px]" aria-hidden="true" />
              </button>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg text-fg/75">
                <SpeakerHigh className="h-[17px] w-[17px]" aria-hidden="true" />
              </span>
              <div className="mx-1 h-1 w-16 rounded-full bg-border-strong">
                <div className="h-full w-2/3 rounded-full bg-accent" />
              </div>
              <button
                type="button"
                aria-label="Полноэкранный плеер"
                onClick={() => setNowPlayingOpen(true)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-fg/75 hover:bg-hover hover:text-fg"
              >
                <ArrowsOutSimple className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg text-fg/75">
                <DotsThree className="h-4 w-4" weight="bold" aria-hidden="true" />
              </span>
            </div>
          </footer>

          {/* Fullscreen NowPlayingOverlay inside the app window */}
          {nowPlayingOpen && (
            <div className="absolute inset-0 z-30 flex flex-col justify-between bg-bg/92 p-6 backdrop-blur-2xl sm:p-10">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-45"
                style={{
                  background: `radial-gradient(ellipse 60% 55% at 32% 45%, rgba(var(--cover-rgb), 0.55), transparent 72%)`,
                }}
              />
              <div className="relative flex items-center justify-between">
                <span className="inline-flex items-center gap-2 rounded-full bg-surface/80 px-3 py-1 text-xs font-medium text-fg ring-1 ring-border">
                  <WaveMaskIcon className="h-3.5 w-3.5 text-accent" />
                  Сейчас играет · {track.album}
                </span>
                <button
                  type="button"
                  onClick={() => setNowPlayingOpen(false)}
                  aria-label="Закрыть экран Сейчас играет"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface/80 text-fg ring-1 ring-border hover:bg-active"
                >
                  <CaretDown className="h-5 w-5" weight="bold" aria-hidden="true" />
                </button>
              </div>

              <div className="relative grid flex-1 items-center gap-8 py-6 md:grid-cols-2">
                <div className="flex flex-col items-center">
                  <div
                    style={{
                      background: track.gradient,
                      boxShadow: "0 28px 80px rgba(var(--cover-rgb), 0.42)",
                    }}
                    className="h-56 w-56 rounded-2xl ring-1 ring-border-strong sm:h-72 sm:w-72"
                  />
                  <h2 className="mt-6 font-display text-2xl font-extrabold text-fg">
                    {track.title}
                  </h2>
                  <p className="mt-1 text-sm text-muted">{track.artist}</p>
                </div>

                <div className="hidden space-y-4 md:block">
                  {track.lyrics.map((line, i) => (
                    <div key={line.time} className={i === 2 ? "opacity-100" : "opacity-45"}>
                      <p className={`font-display text-lg font-bold ${i === 2 ? "text-accent" : "text-fg"}`}>
                        {line.text}
                      </p>
                      <p className="text-xs text-muted">{line.sub}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="relative mx-auto flex w-full max-w-xl flex-col gap-3">
                <div className="flex items-center gap-3 font-mono text-xs tabular-nums text-muted">
                  <span>{formatTime(positionSec)}</span>
                  <WaveTimelineCanvas progress={progress} isPlaying={isPlaying} onSeek={setProgress} />
                  <span>{formatTime(track.durationSec)}</span>
                </div>
                <div className="flex items-center justify-center gap-5">
                  <button type="button" onClick={() => playTrackAt(trackIdx - 1)} className="text-fg/80 hover:text-fg">
                    <SkipBack className="h-6 w-6" weight="fill" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsPlaying((p) => !p)}
                    className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-accent-fg shadow-xl"
                  >
                    {isPlaying ? <Pause className="h-5 w-5" weight="fill" /> : <Play className="ml-0.5 h-5 w-5" weight="fill" />}
                  </button>
                  <button type="button" onClick={() => playTrackAt(trackIdx + 1)} className="text-fg/80 hover:text-fg">
                    <SkipForward className="h-6 w-6" weight="fill" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* ================= ANDROID MOBILE SHELL ================= */
        <div className="flex flex-col items-center justify-center gap-8 py-4 lg:flex-row lg:gap-14">
          <div className="w-[310px] shrink-0 rounded-[2.8rem] border border-border-strong bg-bezel p-2.5 shadow-[0_40px_120px_rgba(0,0,0,0.82)]">
            <div className="relative flex h-[600px] flex-col overflow-hidden rounded-[2.2rem] border border-border bg-bg">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background: "radial-gradient(circle at 50% 42%, rgba(var(--cover-rgb), 0.24), transparent 60%)",
                }}
              />

              {/* MobileShell Header */}
              <div className="relative flex items-center justify-between gap-2 bg-bg/25 px-4 pb-2 pt-5 backdrop-blur-md">
                <span className="font-display text-sm font-bold text-fg">
                  {view === "foryou" ? "Для вас" : view === "collection" ? "Коллекция" : "Волна"}
                </span>
                <div className="flex items-center gap-1.5">
                  <div className="flex h-8 items-center gap-1.5 rounded-full bg-bg/55 px-3 text-[11px] text-subtle ring-1 ring-border/50">
                    <MagnifyingGlass className="h-3.5 w-3.5" aria-hidden="true" />
                    Поиск
                  </div>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted">
                    <GearSix className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
              </div>

              {/* Mobile Content */}
              <div className="relative flex flex-1 flex-col overflow-y-auto">
                {view === "foryou" ? (
                  <div className="space-y-3 p-4">
                    {DEMO_PLAYLISTS.slice(0, 4).map((pl) => (
                      <button
                        key={pl.id}
                        type="button"
                        onClick={() => playTrackAt(pl.trackIdx)}
                        className="flex w-full items-center gap-3 rounded-2xl bg-surface/65 p-2.5 text-left ring-1 ring-border/50"
                      >
                        <span style={{ background: pl.gradient }} className="h-12 w-12 shrink-0 rounded-xl" />
                        <span className="min-w-0">
                          <span className="block truncate text-xs font-bold text-fg">{pl.title}</span>
                          <span className="block truncate text-[10px] text-muted">{pl.sub}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                ) : view === "collection" ? (
                  <div className="space-y-3 p-4">
                    <div className="rounded-2xl bg-surface/70 p-4 ring-1 ring-border/50">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-accent">Коллекция</p>
                      <p className="mt-1 font-display text-base font-extrabold text-fg">Мне нравится</p>
                      <p className="text-[11px] text-muted">{liked.size} треков</p>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      {DEMO_ARTISTS.slice(0, 2).map((a, idx) => (
                        <button
                          key={a.name}
                          type="button"
                          onClick={() => playTrackAt(idx)}
                          className="flex flex-col items-center rounded-2xl bg-surface/55 p-3 ring-1 ring-border/40"
                        >
                          <span style={{ background: a.gradient }} className="h-14 w-14 rounded-full" />
                          <span className="mt-2 w-full truncate text-[11px] font-bold text-fg">{a.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-1 flex-col items-center justify-center text-center">
                    <div className="relative flex items-center justify-center">
                      <HarmonicRingsCanvas isPlaying={isPlaying} />
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <button
                          type="button"
                          onClick={() => setIsPlaying((p) => !p)}
                          className="font-display text-2xl font-extrabold tracking-tight text-fg"
                        >
                          Моя волна
                        </button>
                        <p className="mt-1 max-w-[180px] truncate text-[11px] text-muted">
                          {track.title}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Floating Gesture Mini-Player */}
              <div className="relative mx-2.5 mb-2 overflow-hidden rounded-2xl bg-bg/75 p-2 shadow-xl ring-1 ring-border/60 backdrop-blur-xl">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 bg-cover-soft"
                  style={{ width: `${Math.round(progress * 100)}%` }}
                />
                <div className="relative flex items-center gap-2.5">
                  <div style={{ background: track.gradient }} className="h-10 w-10 shrink-0 rounded-xl" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-fg">{track.title}</p>
                    <p className="truncate text-[10px] text-muted">{track.artist}</p>
                  </div>
                  <SpeakerHigh className="h-4 w-4 text-muted" aria-hidden="true" />
                  <button
                    type="button"
                    aria-label={isPlaying ? "Пауза" : "Воспроизвести"}
                    onClick={() => setIsPlaying((p) => !p)}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-accent-fg"
                  >
                    {isPlaying ? <Pause className="h-4 w-4" weight="fill" /> : <Play className="ml-0.5 h-4 w-4" weight="fill" />}
                  </button>
                  <button
                    type="button"
                    aria-label="Следующий трек"
                    onClick={() => playTrackAt(trackIdx + 1)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-fg/80"
                  >
                    <SkipForward className="h-4 w-4" weight="fill" />
                  </button>
                </div>
              </div>

              {/* Bottom Navigation */}
              <div className="relative grid grid-cols-3 border-t border-border/50 bg-bg/65 pb-3 pt-2 text-[10px] font-semibold backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => navigate("foryou")}
                  className={`flex flex-col items-center gap-1 ${view === "foryou" ? "text-accent" : "text-subtle"}`}
                >
                  <Sparkle className="h-4 w-4" weight={view === "foryou" ? "fill" : "regular"} aria-hidden="true" />
                  Для вас
                </button>
                <button
                  type="button"
                  onClick={() => navigate("wave")}
                  className={`flex flex-col items-center gap-1 ${view === "wave" || view === "eq" ? "text-accent" : "text-subtle"}`}
                >
                  <WaveMaskIcon className="h-4 w-4" />
                  Волна
                </button>
                <button
                  type="button"
                  onClick={() => navigate("collection")}
                  className={`flex flex-col items-center gap-1 ${view === "collection" ? "text-accent" : "text-subtle"}`}
                >
                  <Books className="h-4 w-4" weight={view === "collection" ? "fill" : "regular"} aria-hidden="true" />
                  Коллекция
                </button>
              </div>
            </div>
          </div>

          <div className="max-w-sm space-y-3">
            <div className="glass-panel rounded-2xl p-4">
              <h3 className="font-display text-sm font-bold text-fg">Полноценная мобильная оболочка</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Переключайте вкладки прямо внутри телефона: «Для вас», «Волна» с 5 гармоническими кольцами и «Коллекция».
              </p>
            </div>
            <div className="glass-panel rounded-2xl p-4">
              <h3 className="font-display text-sm font-bold text-fg">Android Auto и «Режим авто»</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Нативная очередь через <code className="font-mono text-fg">MediaPlaybackService</code>, управление с экрана автомобиля и автозапуск по Bluetooth.
              </p>
            </div>
            <div className="glass-panel rounded-2xl p-4">
              <h3 className="font-display text-sm font-bold text-fg">Живой акцент</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Переключите трек в списке или нажмите «Случайный» сверху — кольца, кнопки и весь сайт плавно сменят оттенок.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
