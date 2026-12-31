import { useEffect, useMemo, useState } from "react";
import {
  AndroidLogo,
  ArrowSquareOut,
  Check,
  Copy,
  LinuxLogo,
  ShieldCheck,
  WarningCircle,
  WindowsLogo,
} from "@phosphor-icons/react";
import { SITE } from "../../config/site";

interface GitHubAsset {
  name: string;
  size: number;
  browser_download_url: string;
}

interface GitHubRelease {
  tag_name: string;
  name: string;
  published_at: string;
  prerelease: boolean;
  draft: boolean;
  html_url: string;
  assets: GitHubAsset[];
}

type Channel = "stable" | "alpha";
type Platform = "windows" | "linux" | "android";
type LinuxFormat = "appimage" | "deb" | "rpm";

const CACHE_KEY = "genesis_releases_cache_v1";
const CACHE_TTL_MS = 5 * 60 * 1000;

const LINUX_FORMATS: { id: LinuxFormat; label: string; ext: string; fallback: string }[] = [
  {
    id: "appimage",
    label: "AppImage",
    ext: ".appimage",
    fallback: "yandex-music-genesis-linux-x86_64.AppImage",
  },
  {
    id: "deb",
    label: ".deb",
    ext: ".deb",
    fallback: "yandex-music-genesis-linux-amd64.deb",
  },
  {
    id: "rpm",
    label: ".rpm",
    ext: ".rpm",
    fallback: "yandex-music-genesis-linux-x86_64.rpm",
  },
];

function formatBytes(bytes: number): string {
  if (!bytes) return "—";
  return `${(bytes / (1024 * 1024)).toFixed(1)} МБ`;
}

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("ru-RU", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

function detectPlatform(): Platform {
  if (typeof navigator === "undefined") return "windows";
  const ua = navigator.userAgent.toLowerCase();
  const plat = (navigator.platform ?? "").toLowerCase();
  if (ua.includes("android")) return "android";
  if (ua.includes("linux") || plat.includes("linux")) return "linux";
  return "windows";
}

function findAsset(release: GitHubRelease | null, ext: string): GitHubAsset | null {
  if (!release) return null;
  const target = ext.toLowerCase();
  return release.assets.find((a) => a.name.toLowerCase().endsWith(target)) ?? null;
}

export function ReleaseDownloader() {
  const [platform, setPlatform] = useState<Platform>("windows");
  const [linuxFormat, setLinuxFormat] = useState<LinuxFormat>("appimage");
  const [channel, setChannel] = useState<Channel>("stable");
  const [releases, setReleases] = useState<GitHubRelease[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedSha, setCopiedSha] = useState(false);

  useEffect(() => {
    setPlatform(detectPlatform());

    const load = async () => {
      try {
        const cachedRaw = sessionStorage.getItem(CACHE_KEY);
        if (cachedRaw) {
          const cached = JSON.parse(cachedRaw) as { ts: number; data: GitHubRelease[] };
          if (Date.now() - cached.ts < CACHE_TTL_MS && Array.isArray(cached.data)) {
            setReleases(cached.data);
            setLoading(false);
            return;
          }
        }
      } catch {
        // Ignore storage errors
      }

      try {
        const res = await fetch(SITE.github.releasesApi, {
          headers: { Accept: "application/vnd.github+json" },
        });
        if (!res.ok) throw new Error(`GitHub API ${res.status}`);
        const data = (await res.json()) as GitHubRelease[];
        const clean = data.filter((r) => !r.draft);
        setReleases(clean);
        try {
          sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data: clean }));
        } catch {
          // Ignore quota errors
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Ошибка загрузки релизов");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const currentRelease = useMemo(() => {
    const filtered = releases.filter((r) =>
      channel === "alpha"
        ? r.prerelease || r.tag_name.includes("-alpha.")
        : !r.prerelease && !r.tag_name.includes("-alpha.")
    );
    return filtered[0] ?? null;
  }, [releases, channel]);

  const linuxMeta = LINUX_FORMATS.find((f) => f.id === linuxFormat) ?? LINUX_FORMATS[0];

  const assetExt =
    platform === "windows" ? ".exe" : platform === "linux" ? linuxMeta.ext : ".apk";
  const fallbackName =
    platform === "windows"
      ? "yandex-music-genesis-setup.exe"
      : platform === "linux"
        ? linuxMeta.fallback
        : "yandex-music-genesis-signed.apk";

  const primaryAsset = findAsset(currentRelease, assetExt);
  const primarySha = findAsset(currentRelease, `${assetExt}.sha256`);

  const shaCommand =
    platform === "windows"
      ? `Get-FileHash .\\${primaryAsset?.name ?? fallbackName} -Algorithm SHA256`
      : `sha256sum ${primaryAsset?.name ?? fallbackName}`;

  const handleCopySha = async () => {
    try {
      await navigator.clipboard.writeText(shaCommand);
      setCopiedSha(true);
      setTimeout(() => setCopiedSha(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const platformLabel =
    platform === "windows"
      ? "Windows"
      : platform === "linux"
        ? `Linux (${linuxMeta.label})`
        : "Android";

  return (
    <div className="mx-auto w-full max-w-xl">
      <div className="glass-panel-elevated relative overflow-hidden rounded-3xl p-6 shadow-[0_36px_110px_rgba(0,0,0,0.68)] sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-48 w-72 -translate-x-1/2 rounded-full bg-cover opacity-45 blur-3xl transition-colors duration-300"
        />

        {/* Brand + Channel Toggle */}
        <div className="relative flex flex-col items-center text-center">
          <img
            src="/GenesisWaveIco.svg"
            alt=""
            width="52"
            height="52"
            className="h-13 w-13 drop-shadow-[0_0_24px_rgba(112,134,214,0.45)]"
          />

          <h1 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-fg sm:text-3xl">
            Скачать Genesis
          </h1>
          <p className="mt-1.5 text-xs text-muted">
            {loading
              ? "Получаем актуальную сборку с GitHub…"
              : currentRelease
                ? `Версия ${currentRelease.tag_name} · ${formatDate(currentRelease.published_at)}`
                : "Прямая загрузка с GitHub Releases"}
          </p>

          <div className="mt-5 inline-grid grid-cols-2 rounded-full border border-border bg-bg/60 p-1 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setChannel("stable")}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-[color,background-color,box-shadow] ${
                channel === "stable"
                  ? "bg-active text-fg shadow-sm"
                  : "text-muted hover:text-fg"
              }`}
            >
              Stable
            </button>
            <button
              type="button"
              onClick={() => setChannel("alpha")}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-[color,background-color,box-shadow] ${
                channel === "alpha"
                  ? "bg-active text-fg shadow-sm"
                  : "text-muted hover:text-fg"
              }`}
            >
              Alpha
            </button>
          </div>
        </div>

        {error && (
          <div className="relative mt-5 flex items-center gap-2 rounded-xl border border-border bg-bg/60 px-3.5 py-2.5 text-[11px] text-muted">
            <WarningCircle className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
            <span>
              {error}. Используйте ссылку на{" "}
              <a
                href={SITE.github.releasesUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-fg underline"
              >
                GitHub Releases
              </a>
              .
            </span>
          </div>
        )}

        {/* 3-Platform Selector */}
        <div className="relative mt-6 grid grid-cols-3 gap-1 rounded-2xl border border-border bg-bg/50 p-1">
          <button
            type="button"
            onClick={() => setPlatform("windows")}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-semibold transition-colors ${
              platform === "windows"
                ? "bg-active text-fg shadow-sm"
                : "text-muted hover:text-fg"
            }`}
          >
            <WindowsLogo className="h-4 w-4 shrink-0" weight="fill" aria-hidden="true" />
            <span>Windows</span>
          </button>
          <button
            type="button"
            onClick={() => setPlatform("linux")}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-semibold transition-colors ${
              platform === "linux"
                ? "bg-active text-fg shadow-sm"
                : "text-muted hover:text-fg"
            }`}
          >
            <LinuxLogo className="h-4 w-4 shrink-0" weight="fill" aria-hidden="true" />
            <span>Linux</span>
          </button>
          <button
            type="button"
            onClick={() => setPlatform("android")}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-semibold transition-colors ${
              platform === "android"
                ? "bg-active text-fg shadow-sm"
                : "text-muted hover:text-fg"
            }`}
          >
            <AndroidLogo className="h-4 w-4 shrink-0" weight="fill" aria-hidden="true" />
            <span>Android</span>
          </button>
        </div>

        {/* Linux Format Switcher */}
        {platform === "linux" && (
          <div className="relative mt-3 grid grid-cols-3 gap-1.5">
            {LINUX_FORMATS.map((fmt) => {
              const asset = findAsset(currentRelease, fmt.ext);
              const active = linuxFormat === fmt.id;
              return (
                <button
                  key={fmt.id}
                  type="button"
                  onClick={() => setLinuxFormat(fmt.id)}
                  className={`flex flex-col items-center rounded-xl border px-2 py-2 text-xs transition-colors ${
                    active
                      ? "border-border-strong bg-active/80 text-fg"
                      : "border-border bg-bg/40 text-muted hover:border-border-strong hover:text-fg"
                  }`}
                >
                  <span className="font-semibold">{fmt.label}</span>
                  <span className="mt-0.5 font-mono text-[10px] text-subtle">
                    {asset ? formatBytes(asset.size) : "—"}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Primary Download Button */}
        <div className="relative mt-4">
          <a
            href={
              primaryAsset?.browser_download_url ??
              (channel === "alpha" ? SITE.github.releasesUrl : SITE.github.latestReleaseUrl)
            }
            target={primaryAsset ? undefined : "_blank"}
            rel={primaryAsset ? undefined : "noopener noreferrer"}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-accent px-4 text-xs font-bold text-accent-fg shadow-lg transition-opacity hover:opacity-90 active:opacity-80 sm:gap-2.5 sm:px-6 sm:text-sm"
          >
            {platform === "windows" && (
              <WindowsLogo className="h-5 w-5" weight="fill" aria-hidden="true" />
            )}
            {platform === "linux" && (
              <LinuxLogo className="h-5 w-5" weight="fill" aria-hidden="true" />
            )}
            {platform === "android" && (
              <AndroidLogo className="h-5 w-5" weight="fill" aria-hidden="true" />
            )}
            <span>
              {primaryAsset
                ? `Скачать для ${platformLabel}`
                : `Открыть релиз для ${platformLabel}`}
            </span>
            {primaryAsset && (
              <span className="ml-1 shrink-0 whitespace-nowrap rounded-md bg-accent-fg/12 px-2 py-0.5 font-mono text-[11px] font-semibold">
                {formatBytes(primaryAsset.size)}
              </span>
            )}
          </a>

          {/* Meta & SHA-256 row */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-subtle">
            <span className="truncate font-mono">{primaryAsset?.name ?? fallbackName}</span>
            <div className="flex items-center gap-2">
              {primarySha && (
                <a
                  href={primarySha.browser_download_url}
                  className="inline-flex items-center gap-1 hover:text-fg"
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  .sha256
                </a>
              )}
              <button
                type="button"
                onClick={handleCopySha}
                className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-muted transition-colors hover:bg-hover hover:text-fg"
              >
                {copiedSha ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    Скопировано
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    SHA-256
                  </>
                )}
              </button>
            </div>
          </div>

          {platform === "linux" && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-[11px] leading-relaxed text-fg/90">
              <WarningCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
              <span>
                Для стабильной работы нужен <strong>WebKitGTK 2.52</strong> или новее (AppImage
                тоже использует системную библиотеку). Проверка:{" "}
                <code className="rounded bg-bg/60 px-1 py-0.5 font-mono text-[10px]">
                  pkg-config --modversion webkit2gtk-4.1
                </code>
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Compact inline links below card */}
      <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted">
        <a href="/changelog" className="transition-colors hover:text-fg">
          История изменений
        </a>
        <a href="/docs/getting-started/installation" className="transition-colors hover:text-fg">
          Инструкция по установке
        </a>
        <a
          href={SITE.github.releasesUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 transition-colors hover:text-fg"
        >
          Все релизы GitHub
          <ArrowSquareOut className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
