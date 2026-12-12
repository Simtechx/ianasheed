# iAnasheed — Concepts & Unique Features

> Living notes from product/design reviews (Dec 2026).  
> Keep this file if the repo is deleted or rebuilt — it holds the *ideas*, not the code.

**Related previews reviewed**
- Current app (this repo): dark “spiritual sanctuary” listening UI
- Alternate catalog: https://nashid-zen-studio.lovable.app/ (“iANASHEED Collection”)

---

## Product positioning

| Direction | One-liner |
|---|---|
| **Sanctuary Library** (recommended hybrid) | Dark listening room + clear Albums / Artists / Themes browse |
| **Mood Radio** | Home is a few spiritual stations you can start instantly |
| **Occasion Shelf** | Browse by Ramadan / Night / Kids / Vault — not by generic algorithm |

**Brand note:** Hero should lead with **iAnasheed**, not a generic line like “Discover Divine Melodies.” If you remove the nav and the page could belong to another brand, branding is too weak.

---

## Unique features worth keeping (this app)

Things that already differentiate iAnasheed from a generic music clone:

1. **Spiritual sanctuary framing** — dark purple/cream/gold glass UI, grain, Arabic watermark atmosphere (not a white SaaS catalog).
2. **Mood-based listening** — Peaceful, Uplifting, Reflective, Joyful, Meditative, Dua, Night, Ishq.
3. **Daily Spiritual Pick** — one curated spotlight track for the day.
4. **Kids Mode** — separate safe path for children (should feel like its own world, not just a filtered row).
5. **Language browse** — Arabic, English, Urdu, Turkish, Malay (and similar).
6. **Personal shelf** — Favourites + Recent (need real heart/recent wiring).
7. **Mobile Discover tab bar** — Discover / Search / Library / Kids / Profile pattern.

---

## Concepts worth stealing (from nashid-zen-studio)

Borrow the *ideas*, not the purple light-mode card look.

### Browse & structure
- **Album-first library** — albums as first-class (title, year, track count), not only loose tracks.
- **Primary nav:** Home · Albums · Artists · Themes (cleaner than Popular / New / Collections / Languages all equal).
- **Theme hubs with nested collections** — e.g. Kids → Prophets Stories, Learning Duʿas; Curated → Ramadan Special, Hajj Journey, Daily Dhikr.
- **Artist directory** — A–Z index + country + type filters.
- **Grid / List toggle** on Albums.
- **Dual search** — global search + page-scoped search (“Search albums…”).

### Listening UX
- **Featured Track as hero object** — art, title, artist, album, play / like / share; “Start Listening” must actually play this (or Daily Pick).
- **Mood = radio station** — play button on a mood starts the whole mood queue, not one track.
- **Inline mood tracklists** — 2–3 songs visible inside each mood card + “View All”.
- **Favourites + Share on the track surface** — heart/share next to play before building a full Profile.

### Content model (rename to fit brand)
- **Kids as a world** — sub-packs: Prophets Stories, Islamic Values, Learning Duʿas, Fun Songs.
- **Occasion packs** — Ramadan, Hajj, Night / Tahajjud, Daily Dhikr, Peaceful Morning.
- **Vault / archival** — rare qasidas, historical recordings, “From the Vault”.
- **Studio / acoustic / live sessions** — later-tier content story (optional premium later).
- **Scholar / editor curation** — “scholar-approved” or “editor’s pick” trust signal unique to this niche.
- **Artist facets** — genre + region + role (vocalist, etc.) as filters — skip emoji chrome.

### Optional later
- Free vs Premium lanes (free core library + exclusive high-quality later).
- Follow artists → “New from artists you follow”.
- Verified artists (only with real rights/licensing clarity).
- Soft daylight mode; default stays night sanctuary.

---

## Recommended Home composition (hybrid)

Keep dark sanctuary UI. Structure Home like this:

1. Brand + one short supporting line  
2. Featured / Daily track (plays into global player)  
3. Listen by Mood (3 playlist cards, not a long pill row in the hero)  
4. Themes (Kids · Occasions · Vault) — 3–4 real ones only  
5. Featured Artists  
6. New Albums  

Fold Popular / New / Languages into filters or secondary pages — not equal-weight home carousels.

---

## Slim theme taxonomy (avoid overlap)

**Keep**
- Kids  
- Occasions / Curated (Ramadan, Hajj, Night, Dhikr)  
- Albums  
- Vault (rare / archival)

**Drop or merge**
- Signature / Unique / Premium as separate peer themes (they blur together)  
- “Albums” listed again as a theme if Albums is already primary nav  

---

## Must-fix product gaps (any rebuild)

Record these so they are not lost as “nice-to-haves”:

1. **Real audio** — player must play; progress/skip/volume must work.  
2. **Global player state** — playback survives route changes (one player above the router).  
3. **Wire dead CTAs** — Start Listening, Browse Collections, Search, Collections/Artists/Languages cards.  
4. **Detail pages** — track, artist, album/collection, language, mood.  
5. **Real artwork** — not letter placeholders or `/placeholder.svg`.  
6. **Favourites that exist** — heart on cards; Favourites page populated.  
7. **Mobile IA honesty** — Search tab ≠ Popular; Profile ≠ Favourites unless renamed.  
8. **SEO/meta** — real title/description; remove Lovable author/twitter leftovers.

---

## Explicitly skip (from catalog preview)

- Hero stats strip (`500+` / `50+` / `25+`)  
- Marketing headline that replaces the brand name  
- White card farm + badge overload (Verified / Follow / Premium everywhere before playback works)  
- Switching wholesale to light purple SaaS aesthetic  

---

## Three concept picks (if rebuilding from scratch)

1. **Sanctuary Library** — dark UI + Albums/Artists/Themes IA + global player.  
2. **Mood Radio** — Home centered on 3–5 spiritual stations with instant play.  
3. **Occasion Shelf** — time/context packs (Ramadan, Night, Kids, Vault) as the main browse metaphor.

---

## Changelog

| Date | Note |
|---|---|
| 2026-12-12 | Initial capture from reviews of this repo + https://nashid-zen-studio.lovable.app/ |
