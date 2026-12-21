import { useEffect, useMemo, useRef, useState } from "react";
import { MagnifyingGlass, FileText, ArrowRight, X } from "@phosphor-icons/react";

export interface SearchDocItem {
  slug: string;
  title: string;
  description: string;
  section: string;
  sectionLabel: string;
  headings: string[];
}

interface DocsSearchDialogProps {
  items: SearchDocItem[];
}

export function DocsSearchDialog({ items }: DocsSearchDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 8);
    return items
      .map((item) => {
        const titleMatch = item.title.toLowerCase().includes(q) ? 6 : 0;
        const descMatch = item.description.toLowerCase().includes(q) ? 3 : 0;
        const sectionMatch = item.sectionLabel.toLowerCase().includes(q) ? 2 : 0;
        const headingMatch = item.headings.some((h) => h.toLowerCase().includes(q)) ? 2 : 0;
        const score = titleMatch + descMatch + sectionMatch + headingMatch;
        return { item, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((x) => x.item);
  }, [items, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const openDialog = () => {
      if (!dialog.open) {
        dialog.showModal();
        requestAnimationFrame(() => inputRef.current?.focus());
      }
    };

    const handleGlobalKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (dialog.open) {
          dialog.close();
        } else {
          openDialog();
        }
      }
    };

    const handleCustomOpen = () => openDialog();

    const handleClose = () => {
      setQuery("");
      dialog.returnValue = "";
    };

    // Fallback for browsers without <dialog closedby="any">
    let cleanupOutside: (() => void) | undefined;
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      const outside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      const onDown = (e: PointerEvent) => {
        pressedOutside = outside(e);
      };
      const onUp = (e: PointerEvent) => {
        if (pressedOutside && outside(e)) dialog.close();
      };
      dialog.addEventListener("pointerdown", onDown);
      dialog.addEventListener("pointerup", onUp);
      cleanupOutside = () => {
        dialog.removeEventListener("pointerdown", onDown);
        dialog.removeEventListener("pointerup", onUp);
      };
    }

    document.addEventListener("keydown", handleGlobalKey);
    window.addEventListener("genesis:open-search", handleCustomOpen);
    dialog.addEventListener("close", handleClose);

    return () => {
      document.removeEventListener("keydown", handleGlobalKey);
      window.removeEventListener("genesis:open-search", handleCustomOpen);
      dialog.removeEventListener("close", handleClose);
      cleanupOutside?.();
    };
  }, []);

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (results.length ? (prev + 1) % results.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (results.length ? (prev - 1 + results.length) % results.length : 0));
    } else if (e.key === "Enter" && results[activeIndex]) {
      e.preventDefault();
      window.location.href = `/docs/${results[activeIndex].slug}`;
      dialogRef.current?.close();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      id="docs-search-dialog"
      aria-labelledby="docs-search-title"
      {...({ closedby: "any" } as Record<string, string>)}
      className="m-auto w-[min(640px,calc(100vw-2rem))] rounded-2xl border border-border-strong bg-surface-2 p-0 text-fg shadow-[0_32px_90px_rgba(0,0,0,0.65)] backdrop-blur-2xl"
    >
      <div className="flex items-center gap-3 border-b border-border px-4 py-3.5">
        <h1 id="docs-search-title" className="sr-only">
          Поиск по документации Genesis
        </h1>
        <MagnifyingGlass className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
        <input
          ref={inputRef}
          type="search"
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleInputKeyDown}
          placeholder="Поиск по документации и API аддонов..."
          className="w-full bg-transparent text-sm text-fg placeholder:text-subtle"
        />
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Закрыть поиск"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-hover hover:text-fg"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="max-h-[min(60vh,420px)] overflow-y-auto p-2">
        {results.length === 0 ? (
          <div className="px-4 py-10 text-center text-sm text-muted">
            По запросу «<span className="text-fg">{query}</span>» ничего не найдено.
          </div>
        ) : (
          <ul className="space-y-1">
            {results.map((item, idx) => (
              <li key={item.slug}>
                <a
                  href={`/docs/${item.slug}`}
                  onClick={() => dialogRef.current?.close()}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={`flex items-start justify-between gap-3 rounded-xl px-3.5 py-2.5 transition-colors ${
                    idx === activeIndex ? "bg-active text-fg" : "hover:bg-hover text-muted"
                  }`}
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <FileText
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        idx === activeIndex ? "text-fg" : "text-subtle"
                      }`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-fg">{item.title}</span>
                        <span className="rounded-md bg-hover px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted">
                          {item.sectionLabel}
                        </span>
                      </div>
                      <p className="mt-0.5 line-clamp-1 text-xs text-muted">{item.description}</p>
                    </div>
                  </div>
                  <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-subtle" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-border px-4 py-2.5 text-[11px] text-subtle">
        <span>↑↓ навигация · Enter открыть · Esc закрыть</span>
        <span className="font-mono">Ctrl + K</span>
      </div>
    </dialog>
  );
}
