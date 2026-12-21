import { useState } from "react";
import { Copy, Check, DownloadSimple, Sparkle, FileTs } from "@phosphor-icons/react";

export function AiPromptBar() {
  const [status, setStatus] = useState<"idle" | "loading" | "copied" | "error">("idle");

  const handleCopyPrompt = async () => {
    setStatus("loading");
    try {
      const res = await fetch("/downloads/ADDONS.md");
      if (!res.ok) throw new Error("fetch failed");
      const text = await res.text();
      await navigator.clipboard.writeText(text);
      setStatus("copied");
      setTimeout(() => setStatus("idle"), 2400);
    } catch {
      setStatus("error");
      setTimeout(() => setStatus("idle"), 2400);
    }
  };

  return (
    <div className="glass-panel-elevated my-6 rounded-2xl p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cover-soft text-fg">
            <Sparkle className="h-5 w-5" weight="fill" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-sm font-bold text-fg">
              Контекст для ИИ-ассистентов (API v1)
            </h2>
            <p className="mt-1 text-xs text-muted">
              Скопируйте полный <code className="font-mono text-fg">ADDONS.md</code> (EN) в буфер обмена или скачайте файлы для Cursor / ChatGPT / Claude / Antigravity.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopyPrompt}
          disabled={status === "loading"}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-accent px-5 text-xs font-bold text-accent-fg transition-opacity hover:opacity-90 active:opacity-80 disabled:opacity-60"
        >
          {status === "copied" ? (
            <>
              <Check className="h-4 w-4" weight="bold" aria-hidden="true" />
              Скопировано!
            </>
          ) : status === "error" ? (
            "Ошибка копирования"
          ) : (
            <>
              <Copy className="h-4 w-4" aria-hidden="true" />
              {status === "loading" ? "Загрузка…" : "Скопировать промпт для ИИ"}
            </>
          )}
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-2 border-t border-border/60 pt-4">
        <a
          href="/downloads/ADDONS.md"
          download="ADDONS.md"
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-bg/50 px-3 py-1.5 text-xs font-semibold text-muted transition-colors hover:border-border-strong hover:text-fg"
        >
          <DownloadSimple className="h-3.5 w-3.5" aria-hidden="true" />
          Скачать ADDONS.md
        </a>
        <a
          href="/downloads/genesis-addon.d.ts"
          download="genesis-addon.d.ts"
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-bg/50 px-3 py-1.5 text-xs font-semibold text-muted transition-colors hover:border-border-strong hover:text-fg"
        >
          <FileTs className="h-3.5 w-3.5" aria-hidden="true" />
          Скачать genesis-addon.d.ts
        </a>
        <a
          href="/downloads/addons-registry.json"
          download="addons-registry.json"
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-bg/50 px-3 py-1.5 text-xs font-semibold text-muted transition-colors hover:border-border-strong hover:text-fg"
        >
          <DownloadSimple className="h-3.5 w-3.5" aria-hidden="true" />
          addons-registry.json
        </a>
      </div>
    </div>
  );
}
