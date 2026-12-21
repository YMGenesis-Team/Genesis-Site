---
title: "Быстрый старт (2 минуты)"
description: "Создайте свой первый аддон hello-genesis из двух файлов, установите его в Genesis и проверьте уведомление."
section: "addons"
order: 2
---

Создайте папку `hello-genesis` с двумя файлами.

## 1. `manifest.json`

```json
{
  "id": "hello-genesis",
  "name": "Hello Genesis",
  "version": "1.0.0",
  "apiVersion": 1,
  "platform": "both",
  "main": "index.js",
  "description": "Показывает уведомление при смене трека.",
  "permissions": ["player.read", "ui.toast"]
}
```

## 2. `index.js`

```js
genesis.on("player:trackChange", function (track) {
  if (!track) return;
  genesis.ui.toast("Сейчас играет: " + track.title + " — " + track.artist, "info");
});

genesis.player.getState().then(function (state) {
  if (state && state.currentTrack) {
    genesis.ui.toast("Привет! Играет " + state.currentTrack.title, "success");
  }
});
```

## 3. Установка и тестирование

Есть два способа установить аддон:

1. **Архивом** — упакуйте содержимое папки в `hello-genesis.zip` или `hello-genesis.gaddon` и установите через **Настройки → Аддоны → Установить из файла**.
2. **Вручную** — положите папку в `<app_data_dir>/addons/hello-genesis/` и обновите список аддонов.

После установки **включите** аддон и подтвердите запрашиваемые разрешения (`player.read` и `ui.toast`).

## Частые правила разработки

- Не используйте `import` / `export` ES-модулей в `main` или `<script>`, если код не собран в один обычный JS-файл.
- Имя папки должно совпадать с `id` в `manifest.json` (`^[a-z0-9][a-z0-9_-]{1,47}$`).
- Все пути в манифесте должны быть относительными — без `..`, `\` и ведущего `/`.
- Поле `platform` обязательно: `"both"`, `"windows"` или `"android"`.
