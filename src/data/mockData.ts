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
  /** Local cover under /collections — keeps tiles sharp without MEGA round-trips. */
  image?: string;
}

export const moods = [
  "Peaceful", "Uplifting", "Reflective", "Joyful",
  "Meditative", "Dua", "Night", "Ishq",
] as const;

const MOOD_RULES: { mood: (typeof moods)[number]; re: RegExp }[] = [
  { mood: "Dua", re: /\b(dua|du'?a+|prayer|munajat|istighfar|tawbah|tawba)\b/i },
  { mood: "Night", re: /\b(night|layl|ramadan|qiyam|tahajjud|moon|sahur)\b/i },
  { mood: "Ishq", re: /\b(ishq|hubb|love|habib|ya rasul|ya nabi|madinah|madina)\b/i },
  { mood: "Meditative", re: /\b(dhikr|zikr|meditat|tasbih|subhan|allah hu)\b/i },
  { mood: "Joyful", re: /\b(joy|happy|smile|eid|celebrate|children|kids|laugh)\b/i },
  { mood: "Uplifting", re: /\b(hope|strength|rise|victory|uplift|inspire|courage)\b/i },
  { mood: "Reflective", re: /\b(reflect|remember|think|repent|qalb|heart)\b/i },
  { mood: "Peaceful", re: /\b(peace|sakina|calm|serene|tranquil|salam|sakinah)\b/i },
];

/** Infer moods when catalog entries ship empty (current build leaves mood: []). */
export function inferMoods(
  title: string,
  album: string | null | undefined,
  category: Track["category"],
  id: string,
): string[] {
  const hay = `${title} ${album || ""} ${category}`;
  const found = MOOD_RULES.filter((rule) => rule.re.test(hay)).map((rule) => rule.mood);
  if (category === "kids" && !found.includes("Joyful")) found.unshift("Joyful");
  if (found.length) return [...new Set(found)].slice(0, 3);
  const idx = Number.parseInt(id.replace(/\D/g, "").slice(0, 8) || "0", 16) % moods.length;
  return [moods[idx]];
}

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
  mood: string[];
}[]).map((t) => {
  const catalogMood = (t.mood || []).filter(Boolean);
  return {
    id: t.id,
    title: t.title,
    artist: t.artist,
    artistId: artistIdByName.get(t.artist) || t.artist,
    album: t.album || null,
    language: t.language,
    mood:
      catalogMood.length > 0
        ? catalogMood
        : inferMoods(t.title, t.album, t.category, t.id),
    duration: 0,
    category: t.category,
    audioKey: t.audioKey,
    coverKey: t.coverKey,
  };
});

/** One representative track per album (or per artist if no album folder). Home rows only. */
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

export function tracksForArtist(artistId: string): Track[] {
  const artist = artists.find((a) => a.id === artistId);
  if (!artist) return [];
  return tracks.filter((t) => t.artist === artist.name && t.language === artist.languages[0]);
}

export function tracksForCollection(collection: Collection): Track[] {
  if (collection.id === "c5") return tracks.filter((t) => t.category === "kids");
  const moods = collection.mood.map((m) => m.toLowerCase());
  return tracks.filter((t) => t.mood.some((m) => moods.includes(m.toLowerCase())));
}

export function searchTracks(query: string): Track[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return tracks;
  return tracks.filter(
    (t) =>
      t.title.toLowerCase().includes(needle) ||
      t.artist.toLowerCase().includes(needle) ||
      (t.album || "").toLowerCase().includes(needle) ||
      t.language.toLowerCase().includes(needle) ||
      t.mood.some((m) => m.toLowerCase().includes(needle)),
  );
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
  {
    id: "c1",
    type: "curated",
    name: "Nasheed Classics",
    description: "The timeless Anasheed every collection should have.",
    mood: ["peaceful", "reflective"],
    trackCount: 0,
    gradient: "linear-gradient(135deg, #2D1F45, #4B3366)",
    image: "/collections/nasheed-classics.webp",
  },
  {
    id: "c2",
    type: "curated",
    name: "Ramadan Nights",
    description: "Night prayers and reflections for the holy month.",
    mood: ["night", "meditative"],
    trackCount: 0,
    gradient: "linear-gradient(135deg, #1A1025, #3D2A5C)",
    image: "/collections/ramadan-nights.webp",
  },
  {
    id: "c3",
    type: "curated",
    name: "Peaceful Morning",
    description: "Start your day with spiritual calm.",
    mood: ["peaceful", "uplifting"],
    trackCount: 0,
    gradient: "linear-gradient(135deg, #3D2A5C, #5A4578)",
    image: "/collections/peaceful-morning.webp",
  },
  {
    id: "c4",
    type: "curated",
    name: "Voices of Devotion",
    description: "The most beautiful voices in nasheed.",
    mood: ["ishq", "spiritual"],
    trackCount: 0,
    gradient: "linear-gradient(135deg, #4B3366, #2D1F45)",
    image: "/collections/voices-of-devotion.webp",
  },
  {
    id: "c5",
    type: "curated",
    name: "Children of Light",
    description: "Safe, joyful nasheeds for young hearts.",
    mood: ["joyful", "peaceful"],
    trackCount: tracks.filter((t) => t.category === "kids").length,
    gradient: "linear-gradient(135deg, #5A4578, #3D2A5C)",
    image: "/collections/children-of-light.webp",
  },
  {
    id: "c6",
    type: "curated",
    name: "Heartfelt Dua",
    description: "Quiet prayers and soft reminders for the heart.",
    mood: ["dua", "reflective"],
    trackCount: 0,
    gradient: "linear-gradient(135deg, #3D2A5C, #1A1025)",
    image: "/collections/heartfelt-dua.webp",
  },
];

for (const collection of collections) {
  collection.trackCount = tracksForCollection(collection).length;
}

const arabicNames: Record<string, string> = {
  Arabic: "العربية",
  English: "الإنجليزية",
  Urdu: "اردو",
};

const languageImages: Record<string, string> = {
  Arabic: "/languages/arabic.webp",
  English: "/languages/english.webp",
  Urdu: "/languages/urdu.webp",
};

export const languages = (catalog.languages as { name: string; trackCount: number }[]).map((l) => ({
  name: l.name,
  arabicName: arabicNames[l.name] || l.name,
  trackCount: l.trackCount,
  image: languageImages[l.name] || null,
}));

export function formatDuration(seconds: number): string {
  if (!seconds || seconds <= 0) return "—:—";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}
