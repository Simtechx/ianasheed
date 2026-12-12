# iAnasheed — MEGA S4 bucket layout & site mapping

Bucket: `ianasheed`  
Endpoint: `https://s3.eu-amsterdam-2.megas4.com`  
Approx size: ~3.1k objects · ~13 GiB  

> Do **not** rename/move the language trees casually — wire the site to this layout.

---

## Actual structure (canonical)

```
ianasheed/
  01 - Arabic Nasheeds/
    {NN - Artist}/
      {track}.mp3
      {Album}/
        {track}.mp3
      Collections/          # Arabic curated packs
      18 - Children Anasheeds/   # Kids (Arabic)

  02 - English Nasheed/
    {Artist}/
      {track}.mp3
      …

  03 - Urdu Nasheed/
    {Artist}/
      {track}.mp3
      …

  New Nasheeds/
    {Artist N}/
      {track}.mp3

  Nasheed Thumbnails/
    01 - Arabic Nasheed Thumbnails/
    02 - English Nasheed Thumbnails/
    03 - Urdu Nasheed Thumbnails/
    04 - Kids iAnasheed Thumbs/
    05 - New Arabic iAnasheed Thumbs/
      {Title}.jpg

  meta/                    # app-owned (catalog, manifests)
    catalog.json           # (to generate)
    .keep
```

### Conventions already in the bucket
| Layer | Pattern | Site meaning |
|---|---|---|
| Language root | `01 - Arabic…`, `02 - English…`, `03 - Urdu…` | `language` filter / Languages browse |
| Artist folder | `05 - Ahmed Bukhatir` or `Maher Zain` | `artist` / Artists page |
| Optional album | nested folder under artist | album grouping |
| Track file | `*.mp3` / `*.MP3` | playback source |
| New releases | `New Nasheeds/` | Home “New” row |
| Kids audio | `…/18 - Children Anasheeds/` (+ kids thumbs) | Kids Mode |
| Covers | `Nasheed Thumbnails/…/{title}.jpg` | `coverUrl` (match by title, fuzzy) |

---

## How the site should map

### URL builder (path-style)

```text
{VITE_MEGA_S4_PUBLIC_URL}/{objectKey}

Example:
https://s3.eu-amsterdam-2.megas4.com/ianasheed/02 - English Nasheed/Maher Zain/Insha Allah.mp3
```

Set when objects are publicly readable (or use a presign API instead):

```env
VITE_MEGA_S4_PUBLIC_URL=https://s3.eu-amsterdam-2.megas4.com/ianasheed
```

Encode spaces/special chars when using in `<audio src>` / `<img src>` (`encodeURI` per path segment).

### Catalog record (replace mock tracks)

```ts
type Track = {
  id: string;              // stable slug, e.g. hash or "en-maher-zain-insha-allah"
  title: string;           // from filename (strip extension / track numbers)
  artist: string;          // from parent folder (strip leading "NN - ")
  language: "Arabic" | "English" | "Urdu";
  category: "general" | "kids" | "new";
  audioKey: string;        // full key inside bucket
  coverKey?: string;       // best-effort from Nasheed Thumbnails
  duration?: number;       // fill later (ffprobe / client metadata)
  mood?: string[];         // editorial, not in folder tree
};
```

### Derive fields from keys

| Field | Rule |
|---|---|
| `language` | Prefix of top folder: `01`→Arabic, `02`→English, `03`→Urdu; `New Nasheeds`→treat as Arabic/new or detect |
| `artist` | First folder under language (strip `^\d+\s*-\s*`) |
| `title` | Filename without extension; strip leading `^\d+\s+` and `_Vocal` |
| `category` | `kids` if path contains `Children` or thumbs under `04 - Kids…`; `new` if under `New Nasheeds/`; else `general` |
| `audioKey` | Exact object key from listing |
| `coverKey` | Look up in matching thumbs folder by normalized title |

### UI wiring

| UI | Data source |
|---|---|
| Languages | Distinct `language` from catalog |
| Artists | Group by `artist` |
| Kids Mode | `category === "kids"` |
| New | `category === "new"` or `New Nasheeds/` |
| Popular / Recommended | Editorial lists or play counts later |
| Moods | Not in bucket — tag in `meta/catalog.json` |
| `AudioPlayer` | `<audio src={mediaUrl(track.audioKey)}>` |
| `TrackCard` | `coverKey` → image, else gradient fallback |

---

## Recommended build pipeline

1. **Indexer script** (local/CI, uses MEGA keys — never in browser)  
   - `rclone lsf -R` / S3 ListObjects  
   - Parse keys → `meta/catalog.json`  
   - Upload catalog to `ianasheed/meta/catalog.json`

2. **Site**  
   - Fetch `catalog.json` via `VITE_MEGA_S4_PUBLIC_URL` (or bundle a snapshot)  
   - Resolve play/cover URLs  
   - Real `<audio>` in `AudioPlayer`

3. **Do not** flatten to `audio/general/t1.mp3` unless doing a full migration later.

---

## What we deliberately did / did not do

- **Did not** move existing language/artist trees (would break ~13 GiB library).  
- **Removed** empty `audio/` + `covers/` placeholders that didn’t match this library.  
- **Kept** `meta/` for generated catalog.  
- Site mock data (`t1`, Maher Zain samples) is a **UI stub** — production catalog comes from this bucket index.

---

## Site wiring (implemented)

1. `scripts/build-catalog.mjs` + `scripts/bucket-lsf.txt` → `src/data/catalog.json` (~2715 tracks).  
2. `src/lib/media.ts` → `/api/media?key=…`  
3. `vite-plugin-mega-presign.ts` signs private objects with MEGA keys from `.env` (dev/preview).  
4. `AudioPlayer` / `TrackCard` use `audioKey` + `coverKey` from the catalog.

Regenerate catalog after bucket changes:

```bash
# refresh listing with rclone into scripts/bucket-lsf.txt, then:
npm run catalog
```
