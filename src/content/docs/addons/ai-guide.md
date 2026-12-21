---
title: "Создание аддонов через ИИ"
description: "Готовый промпт и файлы контекста (ADDONS.md и genesis-addon.d.ts), чтобы сгенерировать рабочий аддон с помощью любой LLM."
section: "addons"
order: 3
badge: "AI"
---

Файл **`ADDONS.md`** в репозитории `Genesis-App` специально спроектирован как **единый самодостаточный контекст для ИИ-ассистентов** (Cursor, Claude, ChatGPT, Gemini / Antigravity). В начале документа содержится строгий блок правил `For AI Assistants (Read First)`.

Используйте панель выше, чтобы в один клик скопировать весь `ADDONS.md` в буфер обмена или скачать TypeScript-типы `genesis-addon.d.ts`.

## Как правильно ставить задачу ИИ

1. Скопируйте `ADDONS.md` (кнопка **«Скопировать промпт для ИИ»**) или прикрепите скачанный файл в чат.
2. Коротко опишите, что должен делать аддон, для какой платформы он нужен (`windows`, `android` или `both`) и где отображаться (виджет «Сейчас играет», отдельная страница, кнопка в плеере или внешнее HUD-окно).
3. Попросите выдать все файлы целиком (`manifest.json`, `index.js`, HTML/CSS).

### Пример запроса

```text
Используя приложенную спецификацию ADDONS.md, напиши аддон для YandexMusicGenesis (API v1, platform: "both"):
- ID: listening-timer
- Создаёт страницу в сайдбаре с таймером сна (15 / 30 / 45 / 60 мин).
- По истечении таймера ставит воспроизведение на паузу и показывает toast-уведомление.
- Оформление строго через CSS-переменные темы Genesis (--bg, --surface, --fg, --accent, --border).
Выдай готовые файлы manifest.json, index.js и page.html.
```

## Чеклист проверки сгенерированного кода

- `apiVersion: 1` и обязательное поле `platform` (`"both" | "windows" | "android"`).
- Нет вызовов `fetch()`, `XMLHttpRequest`, `WebSocket` — только `genesis.net.fetch(...)`.
- Нет `window.parent`, `localStorage`, `eval()`, `new Function()`, `__TAURI_INTERNALS__`.
- Все разрешения в `permissions` минимально необходимы и точно соответствуют вызовам `genesis.*`.
- В HTML-представлениях используются переменные темы Genesis (`--bg`, `--surface`, `--fg`, `--muted`, `--accent`, `--border`).
