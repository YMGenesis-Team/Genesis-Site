export interface ChangelogCategory {
  title: string;
  items: string[];
}

export interface ChangelogRelease {
  version: string;
  isAlpha: boolean;
  date: string;
  summary: string;
  categories: ChangelogCategory[];
}

export function parseChangelog(raw: string): ChangelogRelease[] {
  const lines = raw.replace(/\r\n/g, "\n").split("\n");
  const releases: ChangelogRelease[] = [];
  let current: ChangelogRelease | null = null;
  let currentCat: ChangelogCategory | null = null;

  for (const line of lines) {
    const h1 = line.match(/^#\s+v?([^\s]+)\s*$/);
    if (h1) {
      if (current) releases.push(current);
      const version = h1[1].trim();
      current = {
        version,
        isAlpha: version.includes("-alpha.") || version.includes("-beta.") || version.includes("-rc."),
        date: "",
        summary: "",
        categories: [],
      };
      currentCat = null;
      continue;
    }

    if (!current) continue;

    const h2 = line.match(/^##\s+(.+)$/);
    if (h2) {
      const text = h2[1].trim();
      const parts = text.split(/\s+[—–-]\s+/);
      if (parts.length >= 2) {
        current.date = parts[0].trim();
        current.summary = parts.slice(1).join(" — ").trim();
      } else {
        current.summary = text;
      }
      continue;
    }

    const h3 = line.match(/^###\s+(.+)$/);
    if (h3) {
      currentCat = { title: h3[1].trim(), items: [] };
      current.categories.push(currentCat);
      continue;
    }

    const bullet = line.match(/^\s*[-*]\s+(.+)$/);
    if (bullet) {
      if (!currentCat) {
        currentCat = { title: "Изменения", items: [] };
        current.categories.push(currentCat);
      }
      currentCat.items.push(bullet[1].trim());
    }
  }

  if (current) releases.push(current);
  return releases;
}
