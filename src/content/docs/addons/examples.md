---
title: "Примеры аддонов"
description: "Разбор трёх готовых примеров из Genesis-App: mini-visualizer, now-playing-card и obs-overlay."
section: "addons"
order: 7
---

В директории `docs/addon-examples/` репозитория [YMGenesis-Team/Genesis-App](https://github.com/YMGenesis-Team/Genesis-App/tree/dev/docs/addon-examples) лежат три полностью рабочих эталонных примера.

## 1. `mini-visualizer`

Компактный аудио-визуализатор в экране «Сейчас играет».

- **Файлы:** `manifest.json`, `index.js`, `widget.html`.
- **Ключевые API:** `audio.visualizer` (`genesis.audio.setVisualizerSubscribed`), `ui.widget` (`genesis.ui.registerNowPlayingWidget`).
- **Что показывает:** подписку на частотные данные и лёгкий canvas-рендер внутри виджета, автоматически использующий `--cover-rgb` / `--accent`.

## 2. `now-playing-card`

Полноценный аддон с собственной страницей, панелью в «Сейчас играет» и общими стилями.

- **Файлы:** `manifest.json`, `index.js`, `page.html`, `panel.html`, `style.css`.
- **Ключевые API:** `player.read`, `ui.page`, `ui.widget`, `ui.css`.
- **Что показывает:** как разделять фоновую логику, отдельную страницу в сайдбаре и компактную панель с единой темой Genesis.

## 3. `obs-overlay`

Внешний оверлей для OBS Studio + прозрачное настольное HUD-окно (только Windows).

- **Файлы:** `manifest.json`, `index.js`, `hud.html`, `public/index.html`.
- **Ключевые API:** `server.local` (локальный HTTP + SSE сервер со `staticDir: "public"`), `hud.window` (внешнее прозрачное окно на Windows), `player.read`.
- **Что показывает:** потоковую передачу текущего трека и прогресса в браузерный источник OBS и в отдельное перетаскиваемое окно поверх игр.
