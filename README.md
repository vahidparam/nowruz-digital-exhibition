# Nowruz. From Cosmos to Spring

A photographic cultural exhibition in fourteen horizontally navigable rooms. Each room fits the viewport, with native vertical scrolling for its encounters and longer reading. The repository root is the canonical site. There is no build dependency.

The experience includes a shared interactive Earth, the Nowruz 2027 countdown, an apple-and-table journey, the fire leap, Persian instruments, Cultural Heritage (rug followed by a rising architectural film), a clickable and draggable food circle, a seasonal ritual timeline and a bilingual wish-card studio. Fine chapter-specific drawings follow decoded film progress, food selection or actual reading travel. Header and chapter navigation float above the full-page scenes.

The original exhibition Spotify playlist is restored in Music. A dedicated listening area and links from the film give it prominence. The player loads on request; leaving Music closes it. The optional synthesized string study and Spotify player do not play together. The external Spotify link remains available without JavaScript.

## Preview and delivery

Use the existing Live Server at http://127.0.0.1:5500/, or run:

```powershell
python preview.py --port 5511
```

The preview server binds to localhost and supports MP4 byte ranges. Open `?motion=reduced` for the still-based version. The site also provides ordinary document reading without JavaScript. Google Fonts, external listening links and Spotify need internet access. Audio begins only through a visitor action.

Refresh the static delivery with:

```powershell
python scripts/package-museum.py
```

Output: `scrollcraft/builds/nowruz-museum/site/` and `nowruz-museum.zip`. The package includes current runtime dependencies and works below a hosting subpath. Source videos, test tooling and project history are excluded. Nothing has been deployed.

## Main source files

| File | Purpose |
|---|---|
| `index.html` | Semantic content, scene layers and original SVG drawings |
| `assets/exhibition.js` | Room navigation, route labels and chapter resets |
| `assets/museum.js`, `assets/celestial-story.js`, `assets/arrival-film.js` | Earth, equinox and arrival |
| `assets/story-score.js`, `assets/narrative.js` | Reversible apple/table and fire films |
| `assets/film-chapters.js`, `assets/heritage-story.js` | Instrument film and two-part heritage encounter |
| `assets/chapter-ornaments.js` | Fine drawings tied to local progress |
| `assets/food-orbit.js`, `assets/ritual-timeline.js` | Food input and the seasonal thread |
| `assets/playlist.js`, `assets/carry-wish.js` | Spotify listening and downloadable bilingual wishes |

Original uploads stay locally in `Videos/` and are excluded from Git. Prepared films are versioned under `assets/media/`. Current preparation scripts produce silent films with dense keyframes; they require the source uploads and `--ffmpeg` pointing to a full FFmpeg executable. Image prompts and provenance remain beside current assets. Earth attribution is included in `assets/museum/EARTH-TEXTURE-LICENSE.txt`.

## Verification and cleanup

Run the 28 active in-process Node tests:

```powershell
node -e "for(const f of require('fs').readdirSync('./tests').filter(f=>f.endsWith('.test.cjs')))require('./tests/'+f)"
```

The archived Spline scene, old 3D table controllers, superseded media, duplicate images, obsolete migrations and their archived-only tests have been removed. Unused navigation branches and CSS selectors have also been pruned. Exact removals are recorded in `scrollcraft/builds/nowruz-museum/CLEANUP-INVENTORY.json`.

Current final browser evidence and remaining limits are described in `scrollcraft/builds/nowruz-museum/FINAL-VERIFICATION.md`. Earlier design briefs and reports are historical. Browser emulation does not certify physical iPhone decoding, Low Power Mode or device sharing. Native sharing is never invoked by the automated checks.
