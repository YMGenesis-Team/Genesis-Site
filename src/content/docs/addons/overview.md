---
title: "Введение в аддоны"
description: "Архитектура безопасности, песочница iframe, CSP, прокси genesis.net.fetch, лимиты запросов и Safe Mode в Addon System API v1."
section: "addons"
order: 1
badge: "API v1"
---

Система аддонов **YandexMusicGenesis (API v1)** работает на **Windows (Desktop)** и **Android** без шага сборки — достаточно обычного JavaScript, HTML и CSS.

## Архитектура и модель безопасности

Каждый аддон запускается внутри изолированного `<iframe sandbox="allow-scripts">` (непрозрачный `null` origin, **без** `allow-same-origin`):

- **Фоновый скрипт (`main`)** работает в скрытом iframe.
- **UI-представления** (страницы, виджеты «Сейчас играет», модальные окна, настройки, внешние HUD) работают в отдельных изолированных iframe с тем же мостом `window.genesis`.
- **RPC-мост** использует `postMessage`, проверяемый хостом по `event.source === iframe.contentWindow` и криптографическому `sessionToken` сессии.

## Content Security Policy (CSP)

- `default-src 'none'`
- `script-src 'unsafe-inline'` (без внешних скриптов и без `eval()` / `new Function()`)
- `style-src 'unsafe-inline'`
- `img-src data: blob:` + домены аватаров/обложек Яндекса + одобренные `networkDomains` (или `https: http:` при `network.any`)
- `font-src data:`
- `connect-src 'none'`, `frame-src 'none'`, `object-src 'none'`, `base-uri 'none'`, `form-action 'none'`

## CORS-free сетевой прокси (`genesis.net.fetch`)

Прямые вызовы `fetch()`, `XMLHttpRequest` и `WebSocket` внутри аддона заблокированы. Используйте `await genesis.net.fetch(url, init)` — запрос выполняется в Rust (`reqwest`):

- Без токена Яндекса и cookies приложения.
- Строгая проверка разрешений `network` + `networkDomains` (или `network.any`).
- До 5 редиректов (каждый перепроверяется по доменам и блокировке локального прокси потока `127.0.0.1:<stream_proxy_port>`).
- Таймаут 20 секунд, тело запроса до 2 МБ, тело ответа до 5 МБ.

## Жёстко запрещённые возможности (Hard-Denied)

Независимо от разрешений, аддонам **никогда** не доступны:

- OAuth-токен Яндекса и `TokenStore`.
- Команды `auth_*`.
- Прямой вызов Tauri `invoke()`.
- Произвольный доступ к файловой системе (`scan_local_folder`, `remove_local_folder`).
- Управление обновлятором, перезапуском и автозапуском.

## Лимиты RPC (на один аддон)

| Ресурс | Лимит |
| :--- | :--- |
| Общий RPC | `120 req/s` (burst `200`), кроме `audio.setVisualizerSubscribed` |
| `ui.toast` | не более `3` уведомлений за `5` секунд |
| `storage.*` / `settings.set` | не более `20` записей/с |
| `net.fetch` | не более `15 req/s` и `6` одновременных запросов |

## Одобрение и Safe Mode

- Новые аддоны всегда устанавливаются **выключенными**.
- При включении или запросе новых прав открывается модальное окно с уровнем риска (`safe` / `standard` / `elevated` / `dangerous`).
- Экстренное отключение всех аддонов: **`Ctrl + Shift + Alt + A`**, флаг `--safe-mode` или автоматический **Startup Crash Guard**.
