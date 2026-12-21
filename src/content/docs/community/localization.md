---
title: "Локализация (i18n)"
description: "Архитектура многоязычности Yandex Music Genesis, официальные языки, структура файлов и переводы через Crowdin."
section: "community"
order: 1
---

## Поддерживаемые языки

- **Официальные языки:** Русский (`ru`, исходный язык разработки) и Английский (`en`).
- **Языки сообщества:** дополнительные локали поддерживаются через Crowdin (`crowdin.yml`).

Движок локализации построен на **i18next** + **react-i18next** и автоматически обнаруживает файлы локалей через `import.meta.glob("./locales/*.json")`. В интерфейсе зарезервированы названия для 13 дополнительных языков (`uk`, `be`, `kk`, `de`, `fr`, `es`, `it`, `pt`, `pl`, `tr`, `ja`, `ko`, `zh`).

## Структура файлов в `Genesis-App`

- `crowdin.yml` — конфигурация Crowdin (`i18next_json`, исходник `/src/i18n/locales/ru.json`, переводы `/src/i18n/locales/%two_letters_code%.json`).
- `scripts/extract-i18n.mjs` — скрипт извлечения кириллических строк из `src/**/*.{ts,tsx}` и `src-tauri/src/**/*.rs`.
- `src/i18n/locales/ru.json` — исходные строки по неймспейсам (`app`, `catalog`, `settings`, `player`, `backend` и др.).
- `src/i18n/locales/en.json` — официальный английский перевод.

## Извлечение строк

```bash
node scripts/extract-i18n.mjs
```

Скрипт игнорирует комментарии и отладочные вызовы (`console.*`, `tracing::*`), а интерполяции в шаблонных строках преобразует в плейсхолдеры вида `{{arg0}}` в формате `i18next`.
