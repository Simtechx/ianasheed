import catalog from "./catalog.json";

export interface Track {
  id: string;
  title: string;
  artist: string;
  artistId: string;
  album: string | null;
  language: string;
  mood: string[];
  duration: number;
  category: "general" | "kids" | "new";
  audioKey: string;
  coverKey: string | null;
}

export interface Artist {
  id: string;
  name: string;
  arabicName: string;
  languages: string[];
  moods: string[];
  trackCount: number;
  initial: string;
}

export interface Collection {
  id: string;
  type: "curated" | "user";
  name: string;
  description: string;
  mood: string[];
  trackCount: number;
  gradient: string;
}

export const moods = [
  "Peaceful", "Uplifting", "Reflective", "Joyful",
  "Meditative", "Dua", "Night", "Ishq",
];

const artistIdByName = new Map(
  (catalog.artists as { id: string; name: string }[]).map((a) => [a.name, a.id]),
);

export const tracks: Track[] = (catalog.tracks as {
  id: string;
  title: string;
  artist: string;
  album?: string | null;
  language: string;
  category: "general" | "kids" | "new";
  audioKey: string;
  coverKey: string | null;
  coverMatch?: string;
  mood: string[];
}[]).map((t) => ({
  id: t.id,
  title: t.title,
  artist: t.artist,
  artistId: artistIdByName.get(t.artist) || t.artist,
  album: t.album || null,
  language: t.language,
  mood: t.mood || [],
  duration: 0,
  category: t.category,
  audioKey: t.audioKey,
  coverKey: t.coverKey,
}));

/** One representative track per album (or per artist if no album folder). */
export function onePerAlbum(list: Track[]): Track[] {
  const seen = new Set<string>();
  const out: Track[] = [];
  for (const t of list) {
    const key = t.album ? `${t.artist}::${t.album}` : `${t.artist}::__singles__`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(t);
  }
  return out;
}

export const artists: Artist[] = (catalog.artists as {
  id: string;
  name: string;
  language: string;
  trackCount: number;
  initial: string;
}[]).map((a) => ({
  id: a.id,
  name: a.name,
  arabicName: a.name,
  languages: [a.language],
  moods: [],
  trackCount: a.trackCount,
  initial: a.initial,
}));

export const collections: Collection[] = [
  { id: "c1", type: "curated", name: "Nasheed Classics", description: "The timeless Anasheed every collection should have.", mood: ["peaceful", "reflective"], trackCount: 24, gradient: "linear-gradient(135deg, #2D1F45, #4B3366)" },
  { id: "c2", type: "curated", name: "Ramadan Nights", description: "Night prayers and reflections for the holy month.", mood: ["night", "meditative"], trackCount: 18, gradient: "linear-gradient(135deg, #1A1025, #3D2A5C)" },
  { id: "c3", type: "curated", name: "Peaceful Morning", description: "Start your day with spiritual calm.", mood: ["peaceful", "uplifting"], trackCount: 15, gradient: "linear-gradient(135deg, #3D2A5C, #5A4578)" },
  { id: "c4", type: "curated", name: "Voices of Devotion", description: "The most beautiful voices in nasheed.", mood: ["ishq", "spiritual"], trackCount: 20, gradient: "linear-gradient(135deg, #4B3366, #2D1F45)" },
  { id: "c5", type: "curated", name: "Children of Light", description: "Safe, joyful nasheeds for young hearts.", mood: ["joyful", "peaceful"], trackCount: tracks.filter((t) => t.category === "kids").length, gradient: "linear-gradient(135deg, #5A4578, #3D2A5C)" },
];

const arabicNames: Record<string, string> = {
  Arabic: "العربية",
  English: "الإنجليزية",
  Urdu: "اردو",
};

export const languages = (catalog.languages as { name: string; trackCount: number }[]).map((l) => ({
  name: l.name,
  arabicName: arabicNames[l.name] || l.name,
  trackCount: l.trackCount,
}));

export function formatDuration(seconds: number): string {
  if (!seconds || seconds <= 0) return "—:—";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}
