import { useEffect, useMemo, useState } from "react";
import {
  AndroidLogo,
  ArrowSquareOut,
  Check,
  Copy,
  DownloadSimple,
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
type Platform = "windows" | "android";

const CACHE_KEY = "genesis_releases_cache_v1";
const CACHE_TTL_MS = 5 * 60 * 1000;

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
  return navigator.userAgent.toLowerCase().includes("android") ? "android" : "windows";
}

function findAsset(release: GitHubRelease | null, ext: string): GitHubAsset | null {
  if (!release) return null;
  return release.assets.find((a) => a.name.toLowerCase().endsWith(ext)) ?? null;
}

export function ReleaseDownloader() {
  const [platform, setPlatform] = useState<Platform>("windows");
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

  const primaryAsset = findAsset(currentRelease, platform === "windows" ? ".exe" : ".apk");
  const primarySha = findAsset(currentRelease, platform === "windows" ? ".exe.sha256" : ".apk.sha256");
  const fallbackName =
    platform === "windows" ? "yandex-music-genesis-setup.exe" : "yandex-music-genesis-signed.apk";
  const otherPlatform: Platform = platform === "windows" ? "android" : "windows";
  const otherAsset = findAsset(currentRelease, otherPlatform === "windows" ? ".exe" : ".apk");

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

  return (
    <div className="mx-auto w-full max-w-xl">
      {/* Compact Raycast / Linear-style Spotlight Card */}
      <div className="glass-panel-elevated relative overflow-hidden rounded-3xl p-6 shadow-[0_36px_110px_rgba(0,0,0,0.68)] sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-48 w-72 -translate-x-1/2 rounded-full bg-cover opacity-45 blur-3xl transition-colors duration-300"
        />

        {/* Top row: Brand + Channel Toggle */}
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

          {/* Animated segmented Stable / Alpha toggle */}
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

        {/* Primary OS-Smart Download Button */}
        <div className="relative mt-6">
          <a
            href={
              primaryAsset?.browser_download_url ??
              (channel === "alpha" ? SITE.github.releasesUrl : SITE.github.latestReleaseUrl)
            }
            target={primaryAsset ? undefined : "_blank"}
            rel={primaryAsset ? undefined : "noopener noreferrer"}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-accent px-4 text-xs font-bold text-accent-fg shadow-lg transition-transform hover:scale-[1.01] active:scale-[0.99] sm:gap-2.5 sm:px-6 sm:text-sm"
          >
            {platform === "windows" ? (
              <WindowsLogo className="h-5 w-5" weight="fill" aria-hidden="true" />
            ) : (
              <AndroidLogo className="h-5 w-5" weight="fill" aria-hidden="true" />
            )}
            <span>
              {primaryAsset
                ? `Скачать для ${platform === "windows" ? "Windows" : "Android"}`
                : `Открыть релиз для ${platform === "windows" ? "Windows" : "Android"}`}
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
        </div>

        {/* Secondary Platform Switcher Bar */}
        <div className="relative mt-6 flex items-center justify-between gap-3 border-t border-border/60 pt-5">
          <button
            type="button"
            onClick={() => setPlatform(otherPlatform)}
            className="inline-flex items-center gap-2 text-xs font-semibold text-muted transition-colors hover:text-fg"
          >
            {otherPlatform === "windows" ? (
              <WindowsLogo className="h-4 w-4" weight="fill" aria-hidden="true" />
            ) : (
              <AndroidLogo className="h-4 w-4" weight="fill" aria-hidden="true" />
            )}
            Нужна версия для {otherPlatform === "windows" ? "Windows (.exe)" : "Android (.apk)"}?
          </button>

          {otherAsset && (
            <a
              href={otherAsset.browser_download_url}
              className="inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-full border border-border bg-bg/50 px-3 py-1 text-[11px] font-semibold text-fg transition-colors hover:bg-hover"
            >
              <DownloadSimple className="h-3.5 w-3.5" aria-hidden="true" />
              {formatBytes(otherAsset.size)}
            </a>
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
