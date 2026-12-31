---
title: "Установка и обновление"
description: "Как установить Yandex Music Genesis на Windows, Linux и Android и переключать каналы обновлений."
section: "getting-started"
order: 1
---

## Windows (10 / 11, x64)

1. Перейдите на страницу [Скачать](/download), выберите **Windows** и загрузите `yandex-music-genesis-setup.exe`.
2. Запустите установщик. При необходимости он автоматически доустановит **Microsoft Edge WebView2 Runtime**.
3. Если **Windows SmartScreen** покажет предупреждение «Система Windows защитила ваш компьютер», нажмите **«Подробнее» → «Выполнить в любом случае»**.

## Linux (x86_64)

На странице [Скачать](/download) доступны три формата:

- **`AppImage`** (`yandex-music-genesis-linux-x86_64.AppImage`) — универсальный запускаемый файл. После скачивания выдайте права:
  ```bash
  chmod +x yandex-music-genesis-linux-x86_64.AppImage
  ./yandex-music-genesis-linux-x86_64.AppImage
  ```
- **`.deb`** (`yandex-music-genesis-linux-amd64.deb`) — для Debian, Ubuntu, Mint.
- **`.rpm`** (`yandex-music-genesis-linux-x86_64.rpm`) — для Fedora и совместимых дистрибутивов.

> Все Linux-сборки, включая **AppImage**, используют системную библиотеку `webkit2gtk-4.1`. Для стабильной работы нужен **WebKitGTK 2.52** или новее.
>
> Проверить версию:
> ```bash
> pkg-config --modversion webkit2gtk-4.1
> ```

## Android (8.0+, arm64-v8a)

1. Скачайте подписанный файл `yandex-music-genesis-signed.apk` со страницы [Скачать](/download).
2. Разрешите браузеру или файловому менеджеру установку из неизвестных источников.
3. Установите APK и войдите в свой аккаунт Яндекс Музыки.

## Каналы обновлений

Genesis поддерживает два независимых канала:

- **Стабильная (`main`)** — проверенные релизы для ежедневного использования.
- **Тестовая (`alpha`)** — свежие пре-релизные сборки `a.b.c-alpha.N` с новыми возможностями.

Переключить канал и проверить наличие обновлений можно прямо в приложении: **Настройки → Приложение → Обновления**.

## Проверка целостности (SHA-256)

Для каждого файла рядом с релизом публикуется `.sha256` контрольная сумма.

**PowerShell (Windows):**

```powershell
Get-FileHash .\yandex-music-genesis-setup.exe -Algorithm SHA256
```

**Linux / Android Termux:**

```bash
sha256sum yandex-music-genesis-linux-x86_64.AppImage
```
