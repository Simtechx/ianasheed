import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const listPath = path.join(__dirname, "bucket-lsf.txt");
const outPath = path.join(root, "src", "data", "catalog.json");
const needsThumbsPath = path.join(root, "TRACKS_NEEDING_THUMBS.md");

const AUDIO_RE = /\.(mp3|m4a|wav|ogg)$/i;
const IMAGE_RE = /\.(jpe?g|png|webp)$/i;

function slugify(value) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function stripArtistPrefix(name) {
  return name
    .replace(/^\d+\s*-\s*/, "")
    .replace(/^-+/, "")
    .replace(/\s+N$/i, "")
    .trim();
}

function cleanTitle(filename) {
  const base = filename.replace(AUDIO_RE, "");
  return base
    .replace(/^\d+\s*[-_.]?\s+/, "")
    .replace(/_Vocal$/i, "")
    .replace(/\s*[-–—]\s*Abdussalam_737 Official.*$/i, "")
    .replace(
      /\s*[-–—]\s*(Maher Zain|Sami Yusuf|Ahmed Bukhatir|Muhammad Al Muqit|Maulana Imtiyaz Sidat|Mishary Rashid Alafasy|Abdus Salam|Abdussalam).*$/i,
      "",
    )
    .trim();
}

/** Primary title token used for thumb matching (before artist / channel suffixes). */
function primaryTitleToken(title) {
  const cut = title.split(/\s*[-–—]\s*/)[0] || title;
  return cut.replace(/\s*\(.*?\)\s*/g, " ").replace(/\s+/g, " ").trim();
}

function normalizeForMatch(value) {
  return slugify(value).replace(/-/g, "");
}

function languageFromRoot(rootFolder) {
  const lower = rootFolder.toLowerCase();
  if (lower.includes("arabic")) return "Arabic";
  if (lower.includes("english")) return "English";
  if (lower.includes("urdu")) return "Urdu";
  if (lower.startsWith("new nasheeds")) return "Arabic";
  return "Unknown";
}

function categoryFromKey(key, rootFolder) {
  const lower = key.toLowerCase();
  if (lower.includes("children") || lower.includes("kids")) return "kids";
  if (rootFolder.toLowerCase().startsWith("new nasheeds")) return "new";
  return "general";
}

function parseAudioPath(parts, rootFolder) {
  if (parts.length < 2) {
    return {
      artist: "Unknown",
      album: null,
      title: cleanTitle(parts[parts.length - 1] || "Track"),
    };
  }

  const file = parts[parts.length - 1];
  const title = cleanTitle(file);

  if (rootFolder.toLowerCase().startsWith("new nasheeds")) {
    const artist = parts.length >= 3 ? stripArtistPrefix(parts[1]) : "Various";
    return { artist, album: null, title };
  }

  const artist = stripArtistPrefix(parts[1] || "Unknown");
  // language/artist/album/track.mp3  → album present
  // language/artist/track.mp3        → no album
  const album =
    parts.length >= 4 ? stripArtistPrefix(parts[2]) : null;

  return { artist, album, title };
}

const lines = fs
  .readFileSync(listPath, "utf8")
  .split(/\r?\n/)
  .map((l) => l.trim())
  .filter(Boolean);

const thumbs = [];
const audioKeys = [];

for (const key of lines) {
  if (AUDIO_RE.test(key)) audioKeys.push(key);
  else if (IMAGE_RE.test(key) && key.startsWith("Nasheed Thumbnails/")) thumbs.push(key);
}

const thumbIndex = new Map();
for (const key of thumbs) {
  const file = key.split("/").pop() || "";
  const stem = file.replace(IMAGE_RE, "");
  const norm = normalizeForMatch(stem);
  if (!thumbIndex.has(norm)) thumbIndex.set(norm, key);

  const dash = stem.split(/\s[-–—]\s/);
  if (dash.length >= 2) {
    const titleNorm = normalizeForMatch(dash.slice(1).join(" "));
    if (titleNorm && !thumbIndex.has(titleNorm)) thumbIndex.set(titleNorm, key);
  }
}

function isQuranPlateThumb(key) {
  const file = (key.split("/").pop() || "").toLowerCase();
  return /^\d{3}\b/.test(file) || /\bsurah\b|\bquran\b/.test(file);
}

function firstThumbIn(prefix, { skipQuranArt = true } = {}) {
  const hit = thumbs.find((t) => {
    if (!t.startsWith(prefix)) return false;
    if (!t.split("/").pop()) return false;
    if (skipQuranArt && isQuranPlateThumb(t)) return false;
    return true;
  });
  // Never fall back to Quran chapter plates as a language placeholder.
  return hit || null;
}

const languageDefaults = {
  Arabic: firstThumbIn("Nasheed Thumbnails/01 - Arabic Nasheed Thumbnails/"),
  English: firstThumbIn("Nasheed Thumbnails/02 - English Nasheed Thumbnails/"),
  Urdu:
    firstThumbIn("Nasheed Thumbnails/03 - Urdu Nasheed Thumbnails/") ||
    firstThumbIn("Nasheed Thumbnails/01 - Arabic Nasheed Thumbnails/"),
  kids: firstThumbIn("Nasheed Thumbnails/04 - Kids iAnasheed Thumbs/"),
  new: firstThumbIn("Nasheed Thumbnails/05 - New Arabic iAnasheed Thumbs/"),
  default:
    firstThumbIn("Nasheed Thumbnails/01 - Arabic Nasheed Thumbnails/") ||
    thumbs.find((t) => !isQuranPlateThumb(t)) ||
    null,
};

function findThumbByNorm(candidates) {
  for (const c of candidates) {
    if (c && thumbIndex.has(c)) return thumbIndex.get(c);
  }
  return null;
}

/**
 * Correct matching only — never assign unrelated artist art.
 * Order: track → album → artist → language default.
 * @returns {{ coverKey: string|null, coverMatch: 'dedicated'|'album'|'artist'|'language'|'default'|'none' }}
 */
function findCover(title, artist, album, language, category) {
  const primary = primaryTitleToken(title);
  const titleNorm = normalizeForMatch(title);
  const primaryNorm = normalizeForMatch(primary);
  const artistNorm = normalizeForMatch(artist);
  const albumNorm = album ? normalizeForMatch(album) : "";

  // 1) Dedicated track thumb — full title, primary token, and artist+title forms
  const trackHit = findThumbByNorm([
    primaryNorm,
    titleNorm,
    normalizeForMatch(`${artist} ${primary}`),
    normalizeForMatch(`${artist} ${title}`),
    normalizeForMatch(`${artist} - ${primary}`),
    normalizeForMatch(`${artist} - ${title}`),
  ]);
  if (trackHit) return { coverKey: trackHit, coverMatch: "dedicated" };

  const matchCandidates = [primaryNorm, titleNorm].filter((n) => n && n.length >= 4);
  if (matchCandidates.length) {
    let best;
    let bestScore = Infinity;
    for (const [norm, key] of thumbIndex) {
      if (norm.length < 4) continue;
      for (const candidate of matchCandidates) {
        const longer = Math.max(norm.length, candidate.length);
        const shorter = Math.min(norm.length, candidate.length);
        if (longer / shorter > 1.45) continue;
        if (norm.includes(candidate) || candidate.includes(norm)) {
          const score = Math.abs(norm.length - candidate.length);
          if (score < bestScore) {
            bestScore = score;
            best = key;
          }
        }
      }
    }
    if (best) return { coverKey: best, coverMatch: "dedicated" };
  }

  // 2) Album art for THIS artist only (e.g. "Ahmed Bukhatir - Moments with Allah")
  if (albumNorm && artistNorm) {
    const albumHit = findThumbByNorm([
      normalizeForMatch(`${artist} - ${album}`),
      normalizeForMatch(`${artist} ${album}`),
      albumNorm,
    ]);
    if (albumHit) {
      // If matched bare album name, ensure thumb is for this artist when possible
      const file = albumHit.split("/").pop() || "";
      const stem = file.replace(IMAGE_RE, "");
      const stemNorm = normalizeForMatch(stem);
      if (stemNorm.includes(artistNorm) || stemNorm === albumNorm) {
        return { coverKey: albumHit, coverMatch: "album" };
      }
    }
    // Scan artist-prefixed thumbs whose remainder matches album
    for (const [norm, key] of thumbIndex) {
      if (!norm.startsWith(artistNorm)) continue;
      const rest = norm.slice(artistNorm.length);
      if (rest && (rest === albumNorm || rest.includes(albumNorm) || albumNorm.includes(rest))) {
        return { coverKey: key, coverMatch: "album" };
      }
    }
  }

  // 3) Artist / "Best of" art for THIS artist only
  if (artistNorm && artistNorm.length >= 3) {
    const artistHit = findThumbByNorm([artistNorm]);
    if (artistHit) return { coverKey: artistHit, coverMatch: "artist" };

    let bestOf = null;
    let anyArtist = null;
    for (const [norm, key] of thumbIndex) {
      if (!norm.startsWith(artistNorm)) continue;
      anyArtist = anyArtist || key;
      if (norm.includes("bestof") || norm.includes("best")) bestOf = key;
    }
    if (bestOf) return { coverKey: bestOf, coverMatch: "artist" };
    if (anyArtist) return { coverKey: anyArtist, coverMatch: "artist" };
  }

  // 4) Language / category placeholder (correct bucket family, not another artist)
  if (category === "kids" && languageDefaults.kids) {
    return { coverKey: languageDefaults.kids, coverMatch: "language" };
  }
  if (category === "new" && languageDefaults.new) {
    return { coverKey: languageDefaults.new, coverMatch: "language" };
  }
  if (languageDefaults[language]) {
    return { coverKey: languageDefaults[language], coverMatch: "language" };
  }
  if (languageDefaults.default) {
    return { coverKey: languageDefaults.default, coverMatch: "default" };
  }

  return { coverKey: null, coverMatch: "none" };
}

const MOOD_RULES = [
  { mood: "Dua", re: /\b(dua|du'?a+|prayer|munajat|istighfar|tawbah|tawba)\b/i },
  { mood: "Night", re: /\b(night|layl|ramadan|qiyam|tahajjud|moon|sahur)\b/i },
  { mood: "Ishq", re: /\b(ishq|hubb|love|habib|ya rasul|ya nabi|madinah|madina)\b/i },
  { mood: "Meditative", re: /\b(dhikr|zikr|meditat|tasbih|subhan|allah hu)\b/i },
  { mood: "Joyful", re: /\b(joy|happy|smile|eid|celebrate|children|kids|laugh)\b/i },
  { mood: "Uplifting", re: /\b(hope|strength|rise|victory|uplift|inspire|courage)\b/i },
  { mood: "Reflective", re: /\b(reflect|remember|think|repent|qalb|heart)\b/i },
  { mood: "Peaceful", re: /\b(peace|sakina|calm|serene|tranquil|salam|sakinah)\b/i },
];
const MOOD_FALLBACKS = [
  "Peaceful",
  "Uplifting",
  "Reflective",
  "Joyful",
  "Meditative",
  "Dua",
  "Night",
  "Ishq",
];

function inferMoods(title, album, category, id) {
  const hay = `${title} ${album || ""} ${category}`;
  const found = MOOD_RULES.filter((rule) => rule.re.test(hay)).map((rule) => rule.mood);
  if (category === "kids" && !found.includes("Joyful")) found.unshift("Joyful");
  if (found.length) return [...new Set(found)].slice(0, 3);
  const idx = Number.parseInt(String(id).replace(/\D/g, "").slice(0, 8) || "0", 16) % MOOD_FALLBACKS.length;
  return [MOOD_FALLBACKS[idx]];
}

const tracks = audioKeys.map((audioKey) => {
  const parts = audioKey.split("/");
  const rootFolder = parts[0] || "";
  const { artist, album, title } = parseAudioPath(parts, rootFolder);
  const language = languageFromRoot(rootFolder);
  const category = categoryFromKey(audioKey, rootFolder);
  const id = createHash("sha1").update(audioKey).digest("hex").slice(0, 12);
  const { coverKey, coverMatch } = findCover(title, artist, album, language, category);
  const safeTitle = title || "Untitled";

  return {
    id,
    title: safeTitle,
    artist: artist || "Unknown",
    album: album || null,
    language,
    category,
    audioKey,
    coverKey,
    coverMatch,
    mood: inferMoods(safeTitle, album, category, id),
  };
});

tracks.sort((a, b) => {
  return (
    a.language.localeCompare(b.language) ||
    a.artist.localeCompare(b.artist) ||
    a.title.localeCompare(b.title)
  );
});

const artistsMap = new Map();
for (const t of tracks) {
  const key = `${t.language}::${t.artist}`;
  if (!artistsMap.has(key)) {
    artistsMap.set(key, {
      id: createHash("sha1").update(key).digest("hex").slice(0, 10),
      name: t.artist,
      language: t.language,
      trackCount: 0,
      initial: (t.artist.replace(/^[^a-zA-Z\u0600-\u06FF]+/, "").charAt(0) || "?").toUpperCase(),
    });
  }
  artistsMap.get(key).trackCount += 1;
}

const catalog = {
  generatedAt: new Date().toISOString(),
  bucket: "ianasheed",
  trackCount: tracks.length,
  tracks,
  artists: [...artistsMap.values()].sort((a, b) => a.name.localeCompare(b.name)),
  languages: [
    { name: "Arabic", trackCount: tracks.filter((t) => t.language === "Arabic").length },
    { name: "English", trackCount: tracks.filter((t) => t.language === "English").length },
    { name: "Urdu", trackCount: tracks.filter((t) => t.language === "Urdu").length },
  ],
};

// Runtime catalog omits coverMatch (build-time only); keeps the JSON lean for the client bundle.
const runtimeCatalog = {
  ...catalog,
  tracks: tracks.map(({ coverMatch: _coverMatch, ...track }) => track),
};

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(runtimeCatalog));

const needsOwnThumb = tracks.filter((t) => t.coverMatch !== "dedicated");
const byArtist = new Map();
for (const t of needsOwnThumb) {
  const k = `${t.language} / ${t.artist}`;
  if (!byArtist.has(k)) byArtist.set(k, []);
  byArtist.get(k).push(t);
}

const dedicatedCount = tracks.filter((t) => t.coverMatch === "dedicated").length;
const albumCount = tracks.filter((t) => t.coverMatch === "album").length;
const artistCount = tracks.filter((t) => t.coverMatch === "artist").length;
const languageCount = tracks.filter((t) => t.coverMatch === "language").length;
const defaultCount = tracks.filter((t) => t.coverMatch === "default").length;
const noneCount = tracks.filter((t) => t.coverMatch === "none").length;

let md = `# Tracks needing their own thumb

Generated: ${catalog.generatedAt}

Every track on the site **already has an image** (dedicated match, artist/album art, or language fallback).  
This list is the backlog of tracks that still need a **dedicated per-track thumb** in MEGA.

## Suggested upload path

\`Nasheed Thumbnails/{language folder}/{Artist} - {Title}.jpg\`

Example: \`Nasheed Thumbnails/01 - Arabic Nasheed Thumbnails/Abu Ali - Bi Jihadina.jpg\`

Then refresh:

\`\`\`bash
# update scripts/bucket-lsf.txt via rclone, then:
npm run catalog
\`\`\`

## Summary

| Cover quality | Count |
|---|---|
| Dedicated (own/near-exact thumb) | ${dedicatedCount} |
| Album art (correct album) | ${albumCount} |
| Artist / Best-of art | ${artistCount} |
| Language placeholder | ${languageCount} |
| Global default | ${defaultCount} |
| None (should be 0) | ${noneCount} |
| **Still need own thumb** | **${needsOwnThumb.length}** |

## Backlog by artist

`;

for (const [group, list] of [...byArtist.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
  md += `### ${group} (${list.length})\n\n`;
  md += `| Title | Current cover | Audio key |\n|---|---|---|\n`;
  for (const t of list) {
    const cover = (t.coverKey || "—").replace(/\|/g, "\\|");
    const audio = t.audioKey.replace(/\|/g, "\\|");
    const title = t.title.replace(/\|/g, "\\|");
    md += `| ${title} | \`${cover}\` (${t.coverMatch}) | \`${audio}\` |\n`;
  }
  md += `\n`;
}

fs.writeFileSync(needsThumbsPath, md);

console.log(`Wrote ${tracks.length} tracks → ${path.relative(root, outPath)}`);
console.log(
  `Covers: dedicated=${dedicatedCount} album=${albumCount} artist=${artistCount} language=${languageCount} default=${defaultCount} none=${noneCount}`,
);
console.log(`Backlog → ${path.relative(root, needsThumbsPath)} (${needsOwnThumb.length} need own thumb)`);
