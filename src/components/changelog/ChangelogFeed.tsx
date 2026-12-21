import { useMemo, useState } from "react";
import { ArrowSquareOut, MagnifyingGlass } from "@phosphor-icons/react";
import type { ChangelogRelease } from "../../utils/changelog";
import { SITE } from "../../config/site";

type FilterMode = "all" | "stable" | "alpha";

interface ChangelogFeedProps {
  releases: ChangelogRelease[];
}

function renderInlineMarkdown(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-fg">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={i}
          className="rounded border border-border bg-hover px-1 py-0.5 font-mono text-[0.85em] text-fg"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

const CATEGORY_COLORS: Record<string, string> = {
  Добавлено: "text-emerald-300",
  Изменено: "text-sky-300",
  Исправлено: "text-amber-300",
  Удалено: "text-rose-300",
};

export function ChangelogFeed({ releases }: ChangelogFeedProps) {
  const [filter, setFilter] = useState<FilterMode>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return releases.filter((r) => {
      if (filter === "stable" && r.isAlpha) return false;
      if (filter === "alpha" && !r.isAlpha) return false;
      if (!q) return true;
      if (r.version.toLowerCase().includes(q) || r.summary.toLowerCase().includes(q)) return true;
      return r.categories.some((c) => c.items.some((item) => item.toLowerCase().includes(q)));
    });
  }, [releases, filter, query]);

  const stableCount = useMemo(() => releases.filter((r) => !r.isAlpha).length, [releases]);
  const alphaCount = useMemo(() => releases.filter((r) => r.isAlpha).length, [releases]);

  return (
    <div>
      {/* Controls */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex rounded-full border border-border bg-surface/65 p-1 backdrop-blur-md">
          {(
            [
              { id: "all", label: `Все (${releases.length})` },
              { id: "stable", label: `Стабильные (${stableCount})` },
              { id: "alpha", label: `Alpha (${alphaCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                filter === tab.id ? "bg-active text-fg" : "text-muted hover:text-fg"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <label className="relative flex w-full items-center sm:w-72">
          <MagnifyingGlass className="pointer-events-none absolute left-3.5 h-4 w-4 text-subtle" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Фильтр по версии или тексту..."
            className="h-9 w-full rounded-full border border-border bg-bg/50 pl-9 pr-4 text-xs text-fg placeholder:text-subtle focus:border-border-strong"
          />
        </label>
      </div>

      {/* Feed */}
      {filtered.length === 0 ? (
        <div className="glass-panel rounded-2xl p-10 text-center text-sm text-muted">
          Ни одного релиза не найдено по текущему фильтру.
        </div>
      ) : (
        <div className="space-y-6">
          {filtered.map((rel) => (
            <article key={rel.version} className="glass-panel rounded-3xl p-6 sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/60 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="font-display text-xl font-extrabold text-fg">
                      v{rel.version}
                    </h2>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                        rel.isAlpha
                          ? "bg-amber-400/15 text-amber-300"
                          : "bg-emerald-400/15 text-emerald-300"
                      }`}
                    >
                      {rel.isAlpha ? "Alpha" : "Stable"}
                    </span>
                    {rel.date && (
                      <span className="font-mono text-xs text-subtle">{rel.date}</span>
                    )}
                  </div>
                  {rel.summary && (
                    <p className="mt-1.5 text-sm font-medium text-muted">{rel.summary}</p>
                  )}
                </div>

                <a
                  href={`${SITE.github.releasesUrl}/tag/v${rel.version}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-bg/45 px-3 py-1.5 text-[11px] font-semibold text-muted transition-colors hover:border-border-strong hover:text-fg"
                >
                  GitHub Release
                  <ArrowSquareOut className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              <div className="mt-5 space-y-4">
                {rel.categories.map((cat) => (
                  <div key={cat.title}>
                    <h3
                      className={`text-xs font-bold uppercase tracking-[0.12em] ${
                        CATEGORY_COLORS[cat.title] ?? "text-muted"
                      }`}
                    >
                      {cat.title}
                    </h3>
                    <ul className="mt-2 space-y-2 text-xs leading-relaxed text-body-soft sm:text-[13px]">
                      {cat.items.map((item, idx) => (
                        <li key={idx} className="flex gap-2.5">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-border-strong" />
                          <span>{renderInlineMarkdown(item)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
