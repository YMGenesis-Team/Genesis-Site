export interface DemoTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  durationSec: number;
  coverRgb: string;
  secondaryRgb: string;
  gradient: string;
  lyrics: { time: string; text: string; sub: string }[];
}

export const DEMO_TRACKS: DemoTrack[] = [
  {
    id: "t1",
    title: "Obsidian Horizon",
    artist: "Genesis Synthwave",
    album: "Nocturne Architecture",
    durationSec: 228,
    coverRgb: "124, 92, 255",
    secondaryRgb: "76, 94, 168",
    gradient: "linear-gradient(135deg, rgb(124,92,255), rgb(24,20,56))",
    lyrics: [
      { time: "0:48", text: "Тихий импульс сквозь ночной эфир", sub: "A quiet pulse across the night air" },
      { time: "1:12", text: "Обсидиановый свет на стекле", sub: "Obsidian light across the glass" },
      { time: "1:24", text: "Волна уносит всё лишнее прочь", sub: "The wave carries everything else away" },
      { time: "1:36", text: "Только чистый звук в тишине", sub: "Only pure sound in the silence" },
      { time: "1:49", text: "Мы слышим ритм на частоте дождя", sub: "We hear the rhythm on the rain's frequency" },
    ],
  },
  {
    id: "t2",
    title: "Crimson Velvet",
    artist: "Night Telemetry",
    album: "Analog Echoes",
    durationSec: 204,
    coverRgb: "244, 63, 94",
    secondaryRgb: "190, 24, 93",
    gradient: "linear-gradient(135deg, rgb(244,63,94), rgb(52,14,28))",
    lyrics: [
      { time: "0:32", text: "Красный неон на мокром шоссе", sub: "Crimson neon on the wet highway" },
      { time: "0:58", text: "Секунды тают в зеркалах заднего вида", sub: "Seconds melt inside the rearview mirrors" },
      { time: "1:18", text: "Бас отдаётся прямо в груди", sub: "The bass resonates right in the chest" },
      { time: "1:42", text: "Город спит, но музыка звучит", sub: "The city sleeps, yet the music plays" },
    ],
  },
  {
    id: "t3",
    title: "Emerald Pulse",
    artist: "Tauri Drift",
    album: "Deep Session",
    durationSec: 251,
    coverRgb: "16, 185, 129",
    secondaryRgb: "6, 95, 70",
    gradient: "linear-gradient(135deg, rgb(16,185,129), rgb(10,42,36))",
    lyrics: [
      { time: "0:41", text: "Дыхание леса в цифровом тумане", sub: "Breath of the forest in digital mist" },
      { time: "1:06", text: "Каждая нота на своём месте", sub: "Every single note falls into place" },
      { time: "1:28", text: "Синтезатор рисует горизонт", sub: "The synth draws a brand new horizon" },
      { time: "1:54", text: "Глубина, в которой легко думать", sub: "A depth where it is effortless to think" },
    ],
  },
  {
    id: "t4",
    title: "Amber Static",
    artist: "Modular Sun",
    album: "Warm Tape",
    durationSec: 196,
    coverRgb: "245, 158, 11",
    secondaryRgb: "180, 83, 9",
    gradient: "linear-gradient(135deg, rgb(245,158,11), rgb(56,30,10))",
    lyrics: [
      { time: "0:29", text: "Тёплый винил на исходе дня", sub: "Warm vinyl at the fading of the day" },
      { time: "0:55", text: "Янтарный луч касается стены", sub: "An amber beam touches the wall" },
      { time: "1:20", text: "Мягкий перегруз старых ламп", sub: "Soft saturation of vintage tubes" },
      { time: "1:45", text: "Оставь этот трек на повторе", sub: "Leave this track on repeat" },
    ],
  },
  {
    id: "t5",
    title: "Skyline Reverb",
    artist: "Frost Layer",
    album: "Upper Atmosphere",
    durationSec: 237,
    coverRgb: "56, 189, 248",
    secondaryRgb: "37, 99, 235",
    gradient: "linear-gradient(135deg, rgb(56,189,248), rgb(14,34,68))",
    lyrics: [
      { time: "0:36", text: "Высоко над огнями кварталов", sub: "High above the lights of the districts" },
      { time: "1:04", text: "Холодный воздух и чистый реверб", sub: "Cold air and crystal reverb" },
      { time: "1:30", text: "Эхо отражается от облаков", sub: "The echo bounces off the clouds" },
      { time: "1:52", text: "Просто слушай, не спеша", sub: "Just listen without rushing" },
    ],
  },
];

export const DEMO_PLAYLISTS = [
  { id: "p1", title: "Плейлист дня", sub: "Обновляется ежедневно", trackIdx: 0, gradient: "linear-gradient(135deg, rgb(124,92,255), rgb(44,32,96))" },
  { id: "p2", title: "Ночной драйв", sub: "Синтвейв и электроника", trackIdx: 1, gradient: "linear-gradient(135deg, rgb(244,63,94), rgb(64,18,40))" },
  { id: "p3", title: "Фокус и код", sub: "Эмбиент без вокала", trackIdx: 2, gradient: "linear-gradient(135deg, rgb(16,185,129), rgb(12,52,44))" },
  { id: "p4", title: "Тёплый винил", sub: "Инди и лоу-фай", trackIdx: 3, gradient: "linear-gradient(135deg, rgb(245,158,11), rgb(70,36,12))" },
  { id: "p5", title: "На высоте", sub: "Атмосферный чилл", trackIdx: 4, gradient: "linear-gradient(135deg, rgb(56,189,248), rgb(18,48,92))" },
];

export const DEMO_STATIONS = [
  { label: "Бодрое", trackIdx: 1 },
  { label: "Спокойное", trackIdx: 2 },
  { label: "Ночной город", trackIdx: 0 },
  { label: "Для работы", trackIdx: 4 },
  { label: "Ретро-лента", trackIdx: 3 },
];

export const DEMO_ARTISTS = [
  { name: "Genesis Synthwave", plays: 142, gradient: "linear-gradient(135deg, rgb(124,92,255), rgb(24,20,56))" },
  { name: "Night Telemetry", plays: 98, gradient: "linear-gradient(135deg, rgb(244,63,94), rgb(52,14,28))" },
  { name: "Tauri Drift", plays: 84, gradient: "linear-gradient(135deg, rgb(16,185,129), rgb(10,42,36))" },
  { name: "Modular Sun", plays: 63, gradient: "linear-gradient(135deg, rgb(245,158,11), rgb(56,30,10))" },
];
