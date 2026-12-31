---
title: "FAQ и решение проблем"
description: "Ответы на частые вопросы о Linux (WebKitGTK, Wayland/DMA-BUF, GStreamer), безопасности аккаунта, Safe Mode и энергосбережении Android."
section: "getting-started"
order: 4
---

## Linux: проблемы с интерфейсом или воспроизведением (WebKitGTK)

Все Linux-пакеты Genesis (включая AppImage) используют системную библиотеку `webkit2gtk-4.1`. Для стабильной работы нужен **WebKitGTK 2.52** или новее.

Проверить версию:
```bash
pkg-config --modversion webkit2gtk-4.1
```
Если версия ниже 2.52, обновите пакет `webkit2gtk-4.1` (или `libwebkit2gtk-4.1-0`) средствами вашего дистрибутива.

## Linux: лаги на Wayland или проблемы на NVIDIA (DMA-BUF)

Откройте **Настройки → Система → Отключить DMA-BUF рендер (совместимость)**.

- На **AMD/Intel** параметр по умолчанию выключен.
- На **NVIDIA** и в виртуальных машинах отключение DMA-BUF может убрать артефакты и чёрный экран.

Также можно передать переменную при запуске:
```bash
WEBKIT_DISABLE_DMABUF_RENDERER=0 ./yandex-music-genesis-linux-x86_64.AppImage
# или 1 для режима совместимости
```

## Linux: нет звука или не воспроизводятся треки

Проверьте, что в системе установлены кодеки GStreamer:
- **Debian / Ubuntu:** `gstreamer1.0-plugins-good gstreamer1.0-plugins-bad gstreamer1.0-libav`
- **Fedora:** `gstreamer1-plugins-good gstreamer1-plugins-bad-free gstreamer1-libav`
- **Arch / CachyOS:** `gst-plugins-good gst-plugins-bad gst-libav`

## Безопасно ли входить в аккаунт Яндекс Музыки?

Да. Авторизация проходит через OAuth, Device Code или ручной ввод токена. Токен аккаунта хранится локально в Rust-бэкенде и никогда не передаётся аддонам или сторонним серверам.

Для Genesis Pro проверка аккаунта выполняется разовым запросом — токен Яндекса на сервере **не сохраняется**.

## Приложение падает или зависает после установки аддона

1. Нажмите **`Ctrl + Shift + Alt + A`** при запуске — это включит безопасный режим и отключит все аддоны.
2. Можно также запустить с флагом `--safe-mode` (или `--addons-safe-mode`).

## Куда сообщить об ошибке?

Создайте Issue в репозитории [YMGenesis-Team/Genesis-App](https://github.com/YMGenesis-Team/Genesis-App/issues). Приложите версию приложения, платформу (**Windows / Linux / Android**) и шаги для воспроизведения.
