# Xochi Explora

Offline, bilingual (🇩🇪 Deutsch / 🇲🇽 Español) nature exploration game for young children, guided by Xochi the axolotl.
Full specification: [docs/xochi-explora-spec.md](docs/xochi-explora-spec.md)

**Current state: M1 – MVP, all three regions playable (23 species).**
- World map with three islands.
- Oberbayern scene with 7 species to discover: Bartgeier, Alpensalamander, Auerhuhn, Frauenschuh, Gelbbauchunke, Sonnentau, Eisvogel.
- Cancún scene with 8 species: Ceiba, Kolibri, Pfauentruthuhn, Sac Nicté, Motmot, Flamingo, Walhai, Karettschildkröte.
- Los Cabos scene with 8 species: Cardón, Xantus-Kolibri, Golfina, Teufelsrochen, Buckelwal, Seelöwe, Riesenmanta, Orca.
- Field journal 📖 (stickers; undiscovered species are silhouettes).
- Search game 🔍 "Wo ist …? / ¿Dónde está …?" (appears after 3 discoveries).
- Parent cards for every species (parent area › Elternkarte).
- Puzzle 🧩 (6–25 jigsaw pieces, parent setting) with the species she knows.
- Together Mode (parent setting): after each discovery a small card with a surprising fact and a question slides in; a flag button switches Xochi's language.
- Session timer (default 15 min): Xochi warns a minute before, then says goodbye and falls asleep.

Next parts: habitat sorting, real photos and sounds.

## Develop (Windows)

```bash
npm install
npm run dev        # http://localhost:5173 (and on your LAN, but without offline support there)
npm run check      # type check
npm run build      # production build into dist/
npm run preview    # serve dist/ on http://localhost:4173 (offline/service worker works here)
npm run assets     # regenerate icons + placeholder sounds (outputs are committed)
```

## Deploy to GitHub Pages

1. Create a repository on GitHub (e.g. `xochi-explora`) and push this folder to the `main` branch.
   - A free GitHub account can only publish Pages from a **public** repository. The code contains no personal data, but **never commit family photos or voice recordings** (spec §13.2).
2. In the repository: **Settings › Pages › Build and deployment › Source: GitHub Actions**.
3. Every push to `main` builds and publishes to `https://<your-user>.github.io/xochi-explora/`.

## Install on the iPad (one-time, needs internet)

1. Open the GitHub Pages URL in **Safari**.
2. Share button › **Add to Home Screen** › Add.
3. Open **Xochi** from the home screen once while online and wait ~10 s (everything is cached).
4. Xochi's voice comes from generated audio files (see below), so no iOS voices need to be downloaded and it also plays in silent mode.
5. For trips: **Settings › Accessibility › Guided Access** on → in the app triple-click to lock the child into the game.

## Test on the iPad

Parent area: hold the ⚙ button in the top-right corner for **3 seconds**.

| # | Test | Expected |
|---|---|---|
| 1 | Tap Xochi on the start screen | World map, Xochi greets |
| 3 | Tap Oberbayern | Bubble flies there, Oberbayern scene, Xochi welcomes |
| 4 | Wait ~8 s | Xochi gives a hint, the next hidden species glows |
| 5 | Tap each species | Sound + animation, Xochi praises, says the name and a fact; a star appears |
| 6 | After 3 discoveries | 🔍 appears bottom-right; after all 7 it pulses and Xochi offers the search game |
| 7 | 🔍 search game | 3 cards, "Wo ist …?"; a wrong card says its own name (no buzzer); 5 stars, then 🔁 / 🏞️ |
| 8 | 📖 journal | Found species as stickers, others as silhouettes with "?"; tapping speaks |
| 9 | Parent area › Elternkarte | Chips for all species; card opens on the last one found |
| 9a | 🧩 puzzle | Pieces snap in when dropped near their place; after 15 s without progress one piece wiggles and its slot glows; finished: picture, name + fact, 🧩 next / 🏞️ back |
| 9b | Parent area › Spiel & Zeit › Gemeinsam-Modus an | Fact card top right after each discovery; flag button next to 📖 switches 🇩🇪 / 🇲🇽 / both |
| 9c | Spiel & Zeit › 5 min | After 4 min Xochi says she's getting tired, after 5 min goodbye + night screen; parent area › "Weiterspielen" continues |
| 9d | Tap Cancún | Jungle, pyramid, cenote, lagoon and underwater sea; 8 species; journal shows region tabs 🇩🇪 / 🇲🇽 |
| 9e | Tap Los Cabos | Desert, beach, El Arco and Sea of Cortez with an underwater part; 8 species; third journal tab |
| 9f | In a region after finding 2 animals with a call: 👂 | Xochi plays a sound, 2 cards; wrong card plays its own call, then the riddle again; 🔊 repeats; after 8 s the sound repeats, then the right card glows; 4 stars → 🔁 / 🏞️ |
| 10 | Airplane mode, close and reopen the app | Everything still works, voices included |
| 11 | Technik-Check › "Entdeckungen zurücksetzen" (tap twice) | Journal empty again |

## Troubleshooting: no voice

1. **Silent mode** (bell in Control Center) is the usual cause: iOS mutes speech synthesis in silent mode. Confirmed on the iPad, 2026-12-02.
2. Parent area › Technik-Check › **Sprach-Diagnose**: the log shows whether speech starts (`▶ start`), is blocked (`not-allowed`), or fails.
3. **RAW** buttons test speech without any voice selection.
4. "Audio-Modus" switch: *Automatisch* (default) or *Wiedergabe* (sound files ignore silent mode, speech does not).

## Project structure

```
content/species/     one JSON per species (bilingual kid lines, facts, parent card)
content/regions/     one JSON per region (spoken lines, species positions in the scene)
content/lines/       Xochi's general lines
content/voice-manifest.json  generated / recorded voice files per line ("<lang>/<key>")
src/core/            audio + speech service, settings, i18n, PWA registration
src/scenes/          Splash, WorldMap, RegionScene (+ bg/ backgrounds), Journal, ParentPanel
src/games/           FindIt ("Wo ist …?"), Puzzle (+ puzzle.ts jigsaw geometry)
src/species/art/     species artwork (SVG) + bounding boxes; SpeciesActor = tap/animation/glow
src/ui/              Xochi, parental gate, Sticker
scripts/             asset generator (icons, placeholder sounds)
```

## Voice lines (Azure AI Speech)

All spoken lines are generated once on the PC as MP3 files and shipped with the app (they play offline and even in silent mode). Without a file, the app falls back to the iPad's built-in voice.

**One-time setup**
1. In the Azure portal create a **Speech service** resource, pricing tier **Free F0**, region e.g. *Germany West Central* or *Sweden Central* (West Europe refused new customers in 2026).
2. Under *Keys and Endpoint* copy **Key 1** and the **Location/Region**.
3. Create the file `.env.local` in the project folder (it is git-ignored, never commit it):
   ```
   AZURE_SPEECH_KEY=<key 1>
   AZURE_SPEECH_REGION=<region, e.g. germanywestcentral>
   ```

**Workflow**
```bash
npm run voice:list      # available de-DE / es-MX voices and styles
npm run voice:samples   # comparison page -> public/voice-samples/ (published at <site>/voice-samples/)
# pick a voice per language in content/voice/config.json
npm run voice           # generate all lines (only changed lines are regenerated)
```

- Spoken texts: `content/lines/*.json` (Xochi), `content/species/*.json` (`kid.*`, `facts`) and `content/regions/*.json` (`lines`).
- Pronunciation fixes (Xochi, Axolotl, later Nahuatl names): `content/voice/lexicon.json` (IPA or respelling).
- The app reads `content/voice-manifest.json` (`"<lang>/<key>" → file`).

**Family recordings later:** save e.g. `public/audio/voice/es/eisvogel.intro.m4a` and add `"es/eisvogel.intro": "audio/voice/es/eisvogel.intro.m4a"` to `content/voice-manifest.json`. The generator never overwrites entries it didn't create. Keep personal recordings out of public repositories.

## Real photos and animal sounds (Wikimedia Commons)

The real photo (scene Polaroid, field journal, parent card) and real animal calls come from Wikimedia Commons, **CC0 / CC BY / public domain only** (the script refuses share-alike, non-commercial and no-derivatives licenses).

```
npm run media    # needs Python 3 with: pip install soundfile numpy
```

- Choose files in `content/media-sources.json` (`photo.file`, optional `crop` / `author`; `call.file` with `start` / `end` in seconds).
- `scripts/fetch-media.mjs` downloads them, makes 800 px WebP photos in `public/photos/`, keeps the original recordings in `.media-cache/` (git-ignored) and writes the credits to `content/media.json`.
- `scripts/cut-calls.py` cuts each recording into a short clip with fades → `public/audio/calls/<id>.mp3`.
- The credits are shown in the parent area (tab „Bild- & Tonnachweise“ and on each parent card). Outputs are committed.

## Adding a species

1. `content/species/<id>.json` (copy an existing one; `media.sound` = a sound name from `src/core/audio.svelte.ts`, `anim` = tap animations).
2. Artwork `src/species/art/<Name>.svelte` (an SVG `<g>`, origin = where it stands) and register it with its bounding box in `src/species/art/index.ts`.
3. Place it in the region: `content/regions/<region>.json` → `species: [{ id, x, y, scale }]` (scene is 1600 × 1000; on a 4:3 iPad only x ≈ 140–1460 is visible).
4. `npm run voice` to generate its spoken lines.
5. Add its photo (and call) to `content/media-sources.json` and run `npm run media`.
