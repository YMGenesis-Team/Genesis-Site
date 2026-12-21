---
title: "Справочник window.genesis"
description: "Обзор всех неймспейсов и событий API v1: player, queue, wave, library, catalog, lyrics, ui, net, server, hud и др."
section: "addons"
order: 5
badge: "Reference"
---

Полные TypeScript-сигнатуры доступны в файле [genesis-addon.d.ts](/downloads/genesis-addon.d.ts), а подробное описание — в [ADDONS.md](/downloads/ADDONS.md).

## `genesis.meta` (без разрешений)

Содержит метаданные текущего аддона (`id`, `version`, `platform`, `apiVersion`, список одобренных разрешений).

## События: `genesis.on` / `off` / `once`

```js
var unsub = genesis.on("player:trackChange", function (track) {
  console.log("Track:", track);
});
// Позже: unsub();
```

Основные события: `player:trackChange`, `player:stateChange`, `player:position`, `queue:change`, `wave:change`, `library:likeChange`, `theme:change`, `settings:change`, `audio:visualizer`, `messaging:message`.

## Основные неймспейсы

| Неймспейс | Назначение |
| :--- | :--- |
| `genesis.player` | Состояние, play/pause/next/prev, seek, громкость, repeat/shuffle |
| `genesis.queue` | Чтение и изменение очереди воспроизведения |
| `genesis.wave` | Управление «Моей волной» и фильтрами |
| `genesis.library` | Лайки, дизлайки, плейлисты пользователя |
| `genesis.catalog` | Поиск треков, альбомов, исполнителей и метаданных |
| `genesis.lyrics` | Получение синхронизированных и обычных текстов, регистрация источников |
| `genesis.stats` | Статистика прослушиваний и недавние треки |
| `genesis.account` | Публичная информация профиля (без OAuth-токена) |
| `genesis.devices` | Список устройств Ynison и передача воспроизведения |
| `genesis.eq` | Чтение и настройка 10-полосного эквалайзера |
| `genesis.offline` | Список локально кэшированных треков |
| `genesis.storage` | Изолированное key-value хранилище (`get`, `set`, `remove`, `clear`) |
| `genesis.settings` | Доступ к значениям из `settingsSchema` |
| `genesis.ui` | Регистрация страниц (`registerPage`), виджетов (`registerNowPlayingWidget`), кнопок в плеере, статус-бейджей, `toast`, `openModal`, `registerEntityAction` |
| `genesis.net` | CORS-free `fetch(url, init)` через Rust |
| `genesis.clipboard` | Копирование текста в буфер обмена |
| `genesis.system` | Открытие безопасных URL в системном браузере |
| `genesis.messaging` | Обмен сообщениями между фоновым скриптом и UI-iframe аддона |
| `genesis.audio` | Подписка на 32/64 частотных бина (`setVisualizerSubscribed`) |
| `genesis.server` | Локальный HTTP + SSE сервер (`server.local`) для OBS-оверлеев |
| `genesis.hud` | Прозрачные внешние окна поверх всех приложений на Windows (`hud.window`) |

## Пример `genesis.server` (OBS-оверлей)

```js
genesis.server.start({ port: 0, staticDir: "public" }).then(function (info) {
  genesis.ui.toast("Оверлей запущен: " + info.url, "success");
});
```

## Пример `genesis.hud` (только Windows)

```js
genesis.hud.open({
  id: "mini-hud",
  file: "hud.html",
  width: 320,
  height: 92,
  alwaysOnTop: true,
});
```
