export const SITE = {
  name: "Yandex Music Genesis",
  shortName: "GENESIS",
  tagline: "Яндекс Музыка в новом измерении",
  description:
    "Независимый клиент Яндекс Музыки для Windows и Android с 3D-визуализацией «Моей волны», 10-полосным эквалайзером, Ynison, Jam-комнатами, Android Auto и системой аддонов API v1.",
  url: "https://genesis-music.vercel.app",
  github: {
    owner: "YMGenesis-Team",
    repo: "Genesis-App",
    url: "https://github.com/YMGenesis-Team/Genesis-App",
    releasesUrl: "https://github.com/YMGenesis-Team/Genesis-App/releases",
    latestReleaseUrl: "https://github.com/YMGenesis-Team/Genesis-App/releases/latest",
    issuesUrl: "https://github.com/YMGenesis-Team/Genesis-App/issues",
    releasesApi: "https://api.github.com/repos/YMGenesis-Team/Genesis-App/releases?per_page=15",
  },
  nav: [
    { label: "Обзор", href: "/" },
    { label: "Скачать", href: "/download" },
    { label: "Документация", href: "/docs" },
    { label: "Изменения", href: "/changelog" },
  ],
  docsSections: [
    { id: "getting-started", label: "Пользователям" },
    { id: "addons", label: "Разработка аддонов" },
    { id: "community", label: "Сообщество" },
  ] as const,
} as const;

export type DocsSectionId = (typeof SITE.docsSections)[number]["id"];
