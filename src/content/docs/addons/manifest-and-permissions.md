---
title: "manifest.json и разрешения"
description: "Полная схема манифеста, поле platform, типы settingsSchema, лимиты упаковки и уровни риска разрешений."
section: "addons"
order: 4
---

## Пример полного `manifest.json`

```json
{
  "id": "my-addon",
  "name": "My Addon",
  "version": "1.0.0",
  "apiVersion": 1,
  "platform": "both",
  "author": "Your Name",
  "description": "Краткое описание.",
  "main": "index.js",
  "icon": "icon.svg",
  "styles": ["style.css"],
  "settingsPage": "settings.html",
  "permissions": ["player.read", "storage", "ui.page"],
  "networkDomains": ["api.example.com"],
  "staticDir": "public",
  "settingsSchema": [
    { "key": "enabled", "type": "boolean", "label": "Включено", "default": true },
    { "key": "accent", "type": "color", "label": "Цвет", "default": "#7c5cff" }
  ]
}
```

## Основные поля

| Поле | Обязательно | Описание |
| :--- | :--- | :--- |
| `id` | Да | Совпадает с именем папки, формат `^[a-z0-9][a-z0-9_-]{1,47}$` |
| `name` | Да | Отображаемое имя аддона |
| `version` | Да | SemVer строка (например, `"1.0.0"`) |
| `apiVersion` | Да | Должно быть `1` |
| `platform` | Да | `"both"`, `"windows"` или `"android"` |
| `main` | Нет | Относительный путь к фоновому скрипту (`"index.js"`) |
| `icon` | Нет | Имя встроенной иконки Phosphor или относительный путь к `.svg` |
| `styles` | Нет | Массив относительных путей к CSS (проходят санитизацию) |
| `settingsPage` | Нет | Кастомная HTML-страница настроек |
| `permissions` | Нет | Массив запрашиваемых разрешений |
| `networkDomains` | Нет | Список разрешённых доменов для `genesis.net.fetch` |
| `staticDir` | Нет | Папка статических файлов для `genesis.server` |

## Типы полей `settingsSchema`

Поддерживаются: `boolean`, `string`, `number` (с `min`/`max`/`step`), `select` (`options`), `color` и `textarea`.

## Уровни риска разрешений

### `safe` (минимальный риск)
Базовое чтение метаданных, UI-уведомления и изолированное хранилище:
`player.read`, `queue.read`, `wave.read`, `lyrics.read`, `stats.read`, `storage`, `ui.toast`, `ui.page`, `ui.widget`, `ui.modal`, `ui.playerBarButton`, `ui.statusBadge`, `ui.entityAction`.

### `standard` (стандартный риск)
Управление воспроизведением и библиотекой:
`player.control`, `queue.write`, `wave.control`, `library.read`, `catalog.read`, `devices.read`, `eq.read`, `offline.read`, `audio.visualizer`, `clipboard.write`, `ui.css`.

### `elevated` (повышенный риск)
Изменение коллекции, сети по списку доменов и локальные серверы:
`library.write`, `devices.control`, `eq.write`, `account.read`, `network` (с `networkDomains`), `server.local`, `hud.window` (только Windows), `system.openUrl`.

### `dangerous` (высокий риск)
Требуют особого внимания пользователя:
`network.any` (запросы к любым внешним хостам).

## Упаковка и лимиты

- Поддерживаемые архивы: `.zip` и `.gaddon`.
- Внутри HTML-представлений локальные `<link>`, `<script>`, `<img>`, `<source>` и CSS `url(...)` автоматически инлайнятся рантаймом в код или `data:` URL.
- Все относительные пути должны оставаться внутри папки аддона.
